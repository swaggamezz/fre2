"use server";

import { headers } from "next/headers";

import { sendInquiryEmail } from "@/lib/email";
import { featureFlags } from "@/lib/flags";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { getSiteContent } from "@/lib/settings";
import { uploadImageFile } from "@/lib/storage";
import { inquirySchema } from "@/lib/validations";

export type ContactState = {
  status: "success" | "error";
  message: string;
};

const fail = (message: string): ContactState => ({ status: "error", message });

export async function sendContact(
  _: ContactState | null,
  formData: FormData
): Promise<ContactState> {
  const ip = headers().get("x-forwarded-for") ?? "unknown";
  const limiter = rateLimit(`inquiry:${ip}`, 6, 10 * 60 * 1000);
  const siteContent = await getSiteContent();
  const feedback = siteContent.contactFeedback;

  if (!limiter.allowed) {
    return fail(feedback.rateLimitMessage);
  }

  const parsed = inquirySchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    serviceType: formData.get("serviceType"),
    message: formData.get("message"),
    preferredDate: formData.get("preferredDate"),
    honeypot: formData.get("website"),
    captchaAnswer: formData.get("captchaAnswer")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? feedback.invalidInputMessage);
  }

  if (parsed.data.honeypot && parsed.data.honeypot.trim().length > 0) {
    return { status: "success", message: feedback.honeypotSuccessMessage };
  }

  if (featureFlags.captchaEnabled) {
    const expected = process.env.CAPTCHA_EXPECTED_VALUE ?? "";
    if (!expected || parsed.data.captchaAnswer?.trim() !== expected) {
      return fail(feedback.captchaErrorMessage);
    }
  }

  let photoUrl: string | null = null;
  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    try {
      photoUrl = await uploadImageFile(photo, "inquiries");
    } catch (error) {
      return fail(error instanceof Error ? error.message : feedback.photoUploadErrorMessage);
    }
  }

  const preferredDate = parsed.data.preferredDate ? new Date(parsed.data.preferredDate) : null;

  const inquiry = await prisma.inquiry.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      serviceType: parsed.data.serviceType,
      message: parsed.data.message,
      photoUrl,
      preferredDate
    }
  });

  const mailResult = await sendInquiryEmail({
    inquiryId: inquiry.id,
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone || null,
    serviceType: parsed.data.serviceType,
    message: parsed.data.message,
    photoUrl,
    preferredDate
  });

  if (!mailResult.ok) {
    await prisma.inquiry.update({
      where: { id: inquiry.id },
      data: {
        internalNotes: `Mail delivery failed: ${mailResult.error}`
      }
    });

    return fail(feedback.mailFailureMessage);
  }

  return {
    status: "success",
    message: feedback.successMessage
  };
}
