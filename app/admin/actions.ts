"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppointmentStatus, InquiryMessageType, InquiryStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

import {
  clearAdminSessionCookie,
  createAdminSessionToken,
  requireAdmin,
  setAdminPinHash,
  setAdminSessionCookie,
  verifyAdminPin
} from "@/lib/auth";
import { sendCustomerUpdateEmail } from "@/lib/email";
import { createGoogleCalendarEvent } from "@/lib/google-calendar";
import { featureFlags } from "@/lib/flags";
import { saveMailSettings } from "@/lib/mail-settings";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { getSiteContent, setSiteSetting } from "@/lib/settings";
import { slugify } from "@/lib/slugify";
import { deleteStoredFileByUrl, uploadImageFile } from "@/lib/storage";
import {
  appointmentDraftSchema,
  appointmentUpdateSchema,
  inquiryCustomerEmailSchema,
  inquiryNoteSchema,
  inquiryToPlanningSchema,
  inquiryUpdateSchema,
  mailSettingsSchema,
  parseCommaList,
  parseLineList,
  parseServiceStepsJson,
  parseTimelineJson,
  pinLoginSchema,
  portfolioSchema,
  priceGroupSchema,
  priceItemSchema,
  serviceSchema,
  siteContentSchema
} from "@/lib/validations";

export type AdminActionState = {
  status: "success" | "error";
  message: string;
};

const ok = (message: string): AdminActionState => ({ status: "success", message });
const fail = (message: string): AdminActionState => ({ status: "error", message });

function appendInternalNote(existing: string | null | undefined, note: string) {
  const trimmedExisting = existing?.trim();
  if (!trimmedExisting) {
    return note;
  }

  return `${trimmedExisting}\n\n${note}`;
}

async function upsertAppointmentForInquiry(input: {
  inquiryId: number;
  proposedDate?: string;
  location: string;
  notes?: string;
  title?: string;
  status: AppointmentStatus;
}) {
  const existing = await prisma.appointmentDraft.findFirst({
    where: { inquiryId: input.inquiryId },
    orderBy: { createdAt: "desc" }
  });

  const proposedDate = input.proposedDate ? new Date(input.proposedDate) : null;
  const notes = input.notes?.trim() ? input.notes.trim() : null;

  if (existing) {
    const updated = await prisma.appointmentDraft.update({
      where: { id: existing.id },
      data: {
        title: input.title?.trim() || null,
        proposedDate,
        location: input.location,
        notes,
        status: input.status
      }
    });

    return { appointment: updated, created: false as const };
  }

  const created = await prisma.appointmentDraft.create({
    data: {
      inquiryId: input.inquiryId,
      title: input.title?.trim() || null,
      proposedDate,
      location: input.location,
      notes,
      status: input.status
    }
  });

  return { appointment: created, created: true as const };
}

export async function loginAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  const ip = headers().get("x-forwarded-for") ?? "unknown";
  const limiter = rateLimit(`admin-login:${ip}`, 8, 10 * 60 * 1000);

  if (!limiter.allowed) {
    return fail("Te veel pogingen. Wacht even en probeer opnieuw.");
  }

  const parsed = pinLoginSchema.safeParse({
    pin: formData.get("pin")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Ongeldige pincode.");
  }

  const valid = await verifyAdminPin(parsed.data.pin);
  if (!valid) {
    return fail("Pincode onjuist.");
  }

  const token = await createAdminSessionToken();
  setAdminSessionCookie(token);
  redirect("/admin");
}

export async function logoutAction() {
  clearAdminSessionCookie();
  redirect("/admin/login");
}

export async function changeAdminPinAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const currentPin = String(formData.get("currentPin") ?? "").trim();
  const newPin = String(formData.get("newPin") ?? "").trim();
  const confirmPin = String(formData.get("confirmPin") ?? "").trim();

  if (!/^\d{4,6}$/.test(currentPin) || !/^\d{4,6}$/.test(newPin)) {
    return fail("Gebruik een pincode van 4 of 6 cijfers.");
  }

  if (newPin !== confirmPin) {
    return fail("Nieuwe pincode en herhaling komen niet overeen.");
  }

  const isCurrentValid = await verifyAdminPin(currentPin);
  if (!isCurrentValid) {
    return fail("Huidige pincode is onjuist.");
  }

  const hash = await bcrypt.hash(newPin, 10);
  await setAdminPinHash(hash);

  revalidatePath("/admin/content");
  return ok("Pincode bijgewerkt.");
}

export async function saveSiteContentAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = siteContentSchema.safeParse({
    brandName: formData.get("brandName"),
    brandHandle: formData.get("brandHandle"),
    brandRole: formData.get("brandRole"),
    headerCtaLabel: formData.get("headerCtaLabel"),
    headerCtaHref: formData.get("headerCtaHref"),
    navHomeLabel: formData.get("navHomeLabel"),
    navAboutLabel: formData.get("navAboutLabel"),
    navServicesLabel: formData.get("navServicesLabel"),
    navPortfolioLabel: formData.get("navPortfolioLabel"),
    navContactLabel: formData.get("navContactLabel"),
    footerNavigationTitle: formData.get("footerNavigationTitle"),
    footerContactTitle: formData.get("footerContactTitle"),
    copyrightPrefix: formData.get("copyrightPrefix"),
    heroTitle: formData.get("heroTitle"),
    heroSubtitle: formData.get("heroSubtitle"),
    heroPrimaryCtaLabel: formData.get("heroPrimaryCtaLabel"),
    heroPrimaryCtaHref: formData.get("heroPrimaryCtaHref"),
    heroSecondaryCtaLabel: formData.get("heroSecondaryCtaLabel"),
    heroSecondaryCtaHref: formData.get("heroSecondaryCtaHref"),
    extraTagline: formData.get("extraTagline"),
    extraTaglineAlt: formData.get("extraTaglineAlt"),
    homeServicesKicker: formData.get("homeServicesKicker"),
    homeServicesTitle: formData.get("homeServicesTitle"),
    homeServicesDescription: formData.get("homeServicesDescription"),
    homeCtaKicker: formData.get("homeCtaKicker"),
    homeCtaTitle: formData.get("homeCtaTitle"),
    homeCtaDescription: formData.get("homeCtaDescription"),
    homeCtaPrimaryLabel: formData.get("homeCtaPrimaryLabel"),
    homeCtaPrimaryHref: formData.get("homeCtaPrimaryHref"),
    homeCtaSecondaryLabel: formData.get("homeCtaSecondaryLabel"),
    homeCtaSecondaryHref: formData.get("homeCtaSecondaryHref"),
    atelierFocusLabel: formData.get("atelierFocusLabel"),
    atelierFocusTitle: formData.get("atelierFocusTitle"),
    atelierFocusBody: formData.get("atelierFocusBody"),
    aboutPageKicker: formData.get("aboutPageKicker"),
    aboutPageTitle: formData.get("aboutPageTitle"),
    aboutPageDescription: formData.get("aboutPageDescription"),
    aboutAwardsTitle: formData.get("aboutAwardsTitle"),
    aboutSkillsTitle: formData.get("aboutSkillsTitle"),
    aboutBioMd: formData.get("aboutBioMd"),
    timelineJson: formData.get("timelineJson"),
    awardsText: formData.get("awardsText"),
    aboutTimelineKicker: formData.get("aboutTimelineKicker"),
    aboutTimelineTitle: formData.get("aboutTimelineTitle"),
    aboutTimelineDescription: formData.get("aboutTimelineDescription"),
    servicesPageKicker: formData.get("servicesPageKicker"),
    servicesPageTitle: formData.get("servicesPageTitle"),
    servicesPageDescription: formData.get("servicesPageDescription"),
    servicesCardButtonLabel: formData.get("servicesCardButtonLabel"),
    serviceDetailKicker: formData.get("serviceDetailKicker"),
    processKicker: formData.get("processKicker"),
    processTitle: formData.get("processTitle"),
    processDescription: formData.get("processDescription"),
    processStepPrefix: formData.get("processStepPrefix"),
    pricingKicker: formData.get("pricingKicker"),
    pricingTitle: formData.get("pricingTitle"),
    pricingDescription: formData.get("pricingDescription"),
    pricingDescriptionLabel: formData.get("pricingDescriptionLabel"),
    pricingNotesLabel: formData.get("pricingNotesLabel"),
    pricingPriceLabel: formData.get("pricingPriceLabel"),
    requestButtonLabel: formData.get("requestButtonLabel"),
    backButtonLabel: formData.get("backButtonLabel"),
    portfolioPageKicker: formData.get("portfolioPageKicker"),
    portfolioPageTitle: formData.get("portfolioPageTitle"),
    portfolioPageDescription: formData.get("portfolioPageDescription"),
    portfolioAllFilterLabel: formData.get("portfolioAllFilterLabel"),
    portfolioDetailRequestLabel: formData.get("portfolioDetailRequestLabel"),
    portfolioDetailMoreTitle: formData.get("portfolioDetailMoreTitle"),
    contactPageKicker: formData.get("contactPageKicker"),
    contactPageTitle: formData.get("contactPageTitle"),
    contactPageDescription: formData.get("contactPageDescription"),
    contactOptionsTitle: formData.get("contactOptionsTitle"),
    contactLocationTitle: formData.get("contactLocationTitle"),
    contactSubmitLabel: formData.get("contactSubmitLabel"),
    contactSubmittingLabel: formData.get("contactSubmittingLabel"),
    contactNameLabel: formData.get("contactNameLabel"),
    contactNamePlaceholder: formData.get("contactNamePlaceholder"),
    contactEmailLabel: formData.get("contactEmailLabel"),
    contactEmailPlaceholder: formData.get("contactEmailPlaceholder"),
    contactPhoneLabel: formData.get("contactPhoneLabel"),
    contactPhonePlaceholder: formData.get("contactPhonePlaceholder"),
    contactPreferredDateLabel: formData.get("contactPreferredDateLabel"),
    contactServiceTypeLabel: formData.get("contactServiceTypeLabel"),
    contactMessageLabel: formData.get("contactMessageLabel"),
    contactMessagePlaceholder: formData.get("contactMessagePlaceholder"),
    contactPhotoLabel: formData.get("contactPhotoLabel"),
    contactCaptchaLabel: formData.get("contactCaptchaLabel"),
    contactCaptchaPlaceholder: formData.get("contactCaptchaPlaceholder"),
    contactRateLimitMessage: formData.get("contactRateLimitMessage"),
    contactInvalidInputMessage: formData.get("contactInvalidInputMessage"),
    contactHoneypotSuccessMessage: formData.get("contactHoneypotSuccessMessage"),
    contactCaptchaErrorMessage: formData.get("contactCaptchaErrorMessage"),
    contactPhotoUploadErrorMessage: formData.get("contactPhotoUploadErrorMessage"),
    contactMailFailureMessage: formData.get("contactMailFailureMessage"),
    contactSuccessMessage: formData.get("contactSuccessMessage"),
    portfolioEmptyStateText: formData.get("portfolioEmptyStateText"),
    portfolioNoImageLabel: formData.get("portfolioNoImageLabel"),
    portfolioPhotoCountSuffix: formData.get("portfolioPhotoCountSuffix"),
    testimonialQuote: formData.get("testimonialQuote"),
    testimonialAuthor: formData.get("testimonialAuthor"),
    footerSummaryText: formData.get("footerSummaryText"),
    footerTagline: formData.get("footerTagline"),
    footerDmText: formData.get("footerDmText"),
    footerLocationLine: formData.get("footerLocationLine"),
    footerAppointmentLine: formData.get("footerAppointmentLine"),
    location: formData.get("location"),
    appointmentNote: formData.get("appointmentNote"),
    instagramUrl: formData.get("instagramUrl"),
    instagramHandle: formData.get("instagramHandle"),
    whatsapp: formData.get("whatsapp"),
    publicEmail: formData.get("publicEmail"),
    emailTo: formData.get("emailTo"),
    quickActionsText: formData.get("quickActionsText")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Controleer de invoer.");
  }

  let timeline;
  try {
    timeline = parseTimelineJson(parsed.data.timelineJson);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Timeline JSON is ongeldig.");
  }

  await Promise.all([
    setSiteSetting("site.brand", {
      name: parsed.data.brandName,
      handle: parsed.data.brandHandle,
      role: parsed.data.brandRole,
      headerCtaLabel: parsed.data.headerCtaLabel,
      headerCtaHref: parsed.data.headerCtaHref,
      footerNavigationTitle: parsed.data.footerNavigationTitle,
      footerContactTitle: parsed.data.footerContactTitle,
      copyrightPrefix: parsed.data.copyrightPrefix
    }),
    setSiteSetting("site.navigation", {
      homeLabel: parsed.data.navHomeLabel,
      aboutLabel: parsed.data.navAboutLabel,
      servicesLabel: parsed.data.navServicesLabel,
      portfolioLabel: parsed.data.navPortfolioLabel,
      contactLabel: parsed.data.navContactLabel
    }),
    setSiteSetting("home.hero", {
      title: parsed.data.heroTitle,
      subtitle: parsed.data.heroSubtitle,
      ctaPrimaryLabel: parsed.data.heroPrimaryCtaLabel,
      ctaPrimaryHref: parsed.data.heroPrimaryCtaHref,
      ctaSecondaryLabel: parsed.data.heroSecondaryCtaLabel,
      ctaSecondaryHref: parsed.data.heroSecondaryCtaHref,
      extraTagline: parsed.data.extraTagline,
      extraTaglineAlt: parsed.data.extraTaglineAlt
    }),
    setSiteSetting("home.servicesSection", {
      kicker: parsed.data.homeServicesKicker,
      title: parsed.data.homeServicesTitle,
      description: parsed.data.homeServicesDescription
    }),
    setSiteSetting("home.ctaStrip", {
      kicker: parsed.data.homeCtaKicker,
      title: parsed.data.homeCtaTitle,
      description: parsed.data.homeCtaDescription,
      primaryLabel: parsed.data.homeCtaPrimaryLabel,
      primaryHref: parsed.data.homeCtaPrimaryHref,
      secondaryLabel: parsed.data.homeCtaSecondaryLabel,
      secondaryHref: parsed.data.homeCtaSecondaryHref
    }),
    setSiteSetting("home.atelierFocus", {
      label: parsed.data.atelierFocusLabel,
      title: parsed.data.atelierFocusTitle,
      body: parsed.data.atelierFocusBody
    }),
    setSiteSetting("about.content", {
      bioMd: parsed.data.aboutBioMd,
      timeline,
      awards: parseLineList(parsed.data.awardsText)
    }),
    setSiteSetting("about.page", {
      kicker: parsed.data.aboutPageKicker,
      title: parsed.data.aboutPageTitle,
      description: parsed.data.aboutPageDescription,
      awardsTitle: parsed.data.aboutAwardsTitle,
      skillsTitle: parsed.data.aboutSkillsTitle,
      timelineKicker: parsed.data.aboutTimelineKicker,
      timelineTitle: parsed.data.aboutTimelineTitle,
      timelineDescription: parsed.data.aboutTimelineDescription
    }),
    setSiteSetting("services.page", {
      kicker: parsed.data.servicesPageKicker,
      title: parsed.data.servicesPageTitle,
      description: parsed.data.servicesPageDescription,
      cardButtonLabel: parsed.data.servicesCardButtonLabel
    }),
    setSiteSetting("services.detail", {
      kicker: parsed.data.serviceDetailKicker,
      processKicker: parsed.data.processKicker,
      processTitle: parsed.data.processTitle,
      processDescription: parsed.data.processDescription,
      processStepPrefix: parsed.data.processStepPrefix,
      pricingKicker: parsed.data.pricingKicker,
      pricingTitle: parsed.data.pricingTitle,
      pricingDescription: parsed.data.pricingDescription,
      pricingDescriptionLabel: parsed.data.pricingDescriptionLabel,
      pricingNotesLabel: parsed.data.pricingNotesLabel,
      pricingPriceLabel: parsed.data.pricingPriceLabel,
      requestButtonLabel: parsed.data.requestButtonLabel,
      backButtonLabel: parsed.data.backButtonLabel
    }),
    setSiteSetting("portfolio.page", {
      kicker: parsed.data.portfolioPageKicker,
      title: parsed.data.portfolioPageTitle,
      description: parsed.data.portfolioPageDescription,
      allFilterLabel: parsed.data.portfolioAllFilterLabel,
      detailRequestLabel: parsed.data.portfolioDetailRequestLabel,
      detailMoreTitle: parsed.data.portfolioDetailMoreTitle
    }),
    setSiteSetting("contact.page", {
      kicker: parsed.data.contactPageKicker,
      title: parsed.data.contactPageTitle,
      description: parsed.data.contactPageDescription,
      contactOptionsTitle: parsed.data.contactOptionsTitle,
      locationTitle: parsed.data.contactLocationTitle
    }),
    setSiteSetting("contact.form", {
      submitLabel: parsed.data.contactSubmitLabel,
      submittingLabel: parsed.data.contactSubmittingLabel,
      nameLabel: parsed.data.contactNameLabel,
      namePlaceholder: parsed.data.contactNamePlaceholder,
      emailLabel: parsed.data.contactEmailLabel,
      emailPlaceholder: parsed.data.contactEmailPlaceholder,
      phoneLabel: parsed.data.contactPhoneLabel,
      phonePlaceholder: parsed.data.contactPhonePlaceholder,
      preferredDateLabel: parsed.data.contactPreferredDateLabel,
      serviceTypeLabel: parsed.data.contactServiceTypeLabel,
      messageLabel: parsed.data.contactMessageLabel,
      messagePlaceholder: parsed.data.contactMessagePlaceholder,
      photoLabel: parsed.data.contactPhotoLabel,
      captchaLabel: parsed.data.contactCaptchaLabel,
      captchaPlaceholder: parsed.data.contactCaptchaPlaceholder
    }),
    setSiteSetting("contact.feedback", {
      rateLimitMessage: parsed.data.contactRateLimitMessage,
      invalidInputMessage: parsed.data.contactInvalidInputMessage,
      honeypotSuccessMessage: parsed.data.contactHoneypotSuccessMessage,
      captchaErrorMessage: parsed.data.contactCaptchaErrorMessage,
      photoUploadErrorMessage: parsed.data.contactPhotoUploadErrorMessage,
      mailFailureMessage: parsed.data.contactMailFailureMessage,
      successMessage: parsed.data.contactSuccessMessage
    }),
    setSiteSetting("portfolio.ui", {
      emptyStateText: parsed.data.portfolioEmptyStateText,
      noImageLabel: parsed.data.portfolioNoImageLabel,
      photoCountSuffix: parsed.data.portfolioPhotoCountSuffix
    }),
    setSiteSetting("site.testimonial", {
      quote: parsed.data.testimonialQuote,
      author: parsed.data.testimonialAuthor
    }),
    setSiteSetting("site.footer", {
      summaryText: parsed.data.footerSummaryText,
      tagline: parsed.data.footerTagline,
      dmText: parsed.data.footerDmText,
      locationLine: parsed.data.footerLocationLine,
      appointmentLine: parsed.data.footerAppointmentLine
    }),
    setSiteSetting("site.social", {
      instagramUrl: parsed.data.instagramUrl,
      instagramHandle: parsed.data.instagramHandle,
      whatsapp: parsed.data.whatsapp,
      email: parsed.data.publicEmail
    }),
    setSiteSetting("site.contact", {
      emailTo: parsed.data.emailTo,
      location: parsed.data.location,
      appointmentNote: parsed.data.appointmentNote
    }),
    setSiteSetting("contact.presets", {
      quickActions: parseLineList(parsed.data.quickActionsText)
    })
  ]);

  revalidatePath("/", "layout");
  revalidatePath("/over-mij");
  revalidatePath("/diensten", "layout");
  revalidatePath("/portfolio", "layout");
  revalidatePath("/contact");
  revalidatePath("/admin/content");

  return ok("Site content opgeslagen.");
}

export async function saveMailSettingsAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = mailSettingsSchema.safeParse({
    mailProvider: formData.get("mailProvider"),
    emailFrom: formData.get("emailFrom"),
    emailTo: formData.get("emailTo"),
    smtpHost: formData.get("smtpHost"),
    smtpPort: formData.get("smtpPort"),
    smtpUser: formData.get("smtpUser"),
    smtpPass: formData.get("smtpPass"),
    clearSmtpPass: formData.get("clearSmtpPass")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Controleer de mail instellingen.");
  }

  try {
    await saveMailSettings({
      provider: parsed.data.mailProvider,
      emailFrom: parsed.data.emailFrom,
      emailTo: parsed.data.emailTo,
      smtpHost: parsed.data.smtpHost,
      smtpPort: parsed.data.smtpPort,
      smtpUser: parsed.data.smtpUser ?? "",
      smtpPass: parsed.data.smtpPass,
      clearSmtpPass: parsed.data.clearSmtpPass
    });

    const siteContent = await getSiteContent();
    await setSiteSetting("site.contact", {
      ...siteContent.contact,
      emailTo: parsed.data.emailTo
    });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Mail instellingen opslaan mislukt.");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/content");

  return ok("Mail instellingen opgeslagen.");
}

export async function createServiceAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = serviceSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    intro: formData.get("intro"),
    bodyMd: formData.get("bodyMd"),
    category: formData.get("category"),
    orderIndex: formData.get("orderIndex"),
    showOnHome: formData.get("showOnHome"),
    processStepsJson: formData.get("processStepsJson")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Controleer de dienstvelden.");
  }

  const slug = slugify(parsed.data.slug);

  try {
    const service = await prisma.service.create({
      data: {
        title: parsed.data.title,
        slug,
        intro: parsed.data.intro,
        bodyMd: parsed.data.bodyMd,
        category: parsed.data.category,
        orderIndex: parsed.data.orderIndex,
        showOnHome: parsed.data.showOnHome
      }
    });

    if (slug === "maatwerk") {
      const steps = parseServiceStepsJson(parsed.data.processStepsJson);
      if (steps.length) {
        await prisma.serviceStep.createMany({
          data: steps.map((step, index) => ({
            serviceId: service.id,
            title: step.title,
            body: step.body,
            orderIndex: Number.isFinite(step.orderIndex) ? step.orderIndex : index
          }))
        });
      }
    }
  } catch {
    return fail("Kon dienst niet opslaan. Controleer of de slug uniek is.");
  }

  revalidatePath("/diensten");
  revalidatePath("/");
  revalidatePath("/admin/services");

  return ok("Dienst toegevoegd.");
}

export async function updateServiceAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!id) {
    return fail("Onbekende dienst.");
  }

  const parsed = serviceSchema.safeParse({
    id,
    title: formData.get("title"),
    slug: formData.get("slug"),
    intro: formData.get("intro"),
    bodyMd: formData.get("bodyMd"),
    category: formData.get("category"),
    orderIndex: formData.get("orderIndex"),
    showOnHome: formData.get("showOnHome"),
    processStepsJson: formData.get("processStepsJson")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Controleer de dienstvelden.");
  }

  const slug = slugify(parsed.data.slug);

  try {
    await prisma.service.update({
      where: { id },
      data: {
        title: parsed.data.title,
        slug,
        intro: parsed.data.intro,
        bodyMd: parsed.data.bodyMd,
        category: parsed.data.category,
        orderIndex: parsed.data.orderIndex,
        showOnHome: parsed.data.showOnHome
      }
    });

    if (slug === "maatwerk") {
      const steps = parseServiceStepsJson(parsed.data.processStepsJson);
      await prisma.serviceStep.deleteMany({ where: { serviceId: id } });
      if (steps.length) {
        await prisma.serviceStep.createMany({
          data: steps.map((step, index) => ({
            serviceId: id,
            title: step.title,
            body: step.body,
            orderIndex: Number.isFinite(step.orderIndex) ? step.orderIndex : index
          }))
        });
      }
    } else {
      await prisma.serviceStep.deleteMany({ where: { serviceId: id } });
    }
  } catch {
    return fail("Kon dienst niet bijwerken.");
  }

  revalidatePath("/diensten");
  revalidatePath("/");
  revalidatePath(`/diensten/${slug}`);
  revalidatePath("/admin/services");

  return ok("Dienst bijgewerkt.");
}

export async function deleteServiceAction(id: number) {
  await requireAdmin();
  await prisma.service.delete({ where: { id } });
  revalidatePath("/diensten");
  revalidatePath("/");
  revalidatePath("/admin/services");
}

export async function createPriceGroupAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = priceGroupSchema.safeParse({
    name: formData.get("name"),
    orderIndex: formData.get("orderIndex")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Ongeldige prijsgroep.");
  }

  try {
    await prisma.priceGroup.create({
      data: {
        name: parsed.data.name,
        orderIndex: parsed.data.orderIndex
      }
    });
  } catch {
    return fail("Prijsgroep bestaat al of kon niet worden gemaakt.");
  }

  revalidatePath("/admin/prijslijsten");
  revalidatePath("/diensten/vermaak");
  return ok("Prijsgroep toegevoegd.");
}

export async function updatePriceGroupAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = priceGroupSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    orderIndex: formData.get("orderIndex")
  });

  if (!parsed.success || !parsed.data.id) {
    return fail("Ongeldige prijsgroep.");
  }

  await prisma.priceGroup.update({
    where: { id: parsed.data.id },
    data: {
      name: parsed.data.name,
      orderIndex: parsed.data.orderIndex
    }
  });

  revalidatePath("/admin/prijslijsten");
  revalidatePath("/diensten/vermaak");
  return ok("Prijsgroep bijgewerkt.");
}

export async function deletePriceGroupAction(id: number) {
  await requireAdmin();
  await prisma.priceGroup.delete({ where: { id } });
  revalidatePath("/admin/prijslijsten");
  revalidatePath("/diensten/vermaak");
}

export async function createPriceItemAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = priceItemSchema.safeParse({
    groupId: formData.get("groupId"),
    description: formData.get("description"),
    notes: formData.get("notes"),
    priceEuro: formData.get("priceEuro"),
    orderIndex: formData.get("orderIndex")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Ongeldige prijsregel.");
  }

  await prisma.priceItem.create({
    data: {
      groupId: parsed.data.groupId,
      description: parsed.data.description,
      notes: parsed.data.notes,
      priceCents: Math.round(parsed.data.priceEuro * 100),
      orderIndex: parsed.data.orderIndex,
      active: formData.get("active") === "on"
    }
  });

  revalidatePath("/admin/prijslijsten");
  revalidatePath("/diensten/vermaak");
  return ok("Prijsregel toegevoegd.");
}

export async function updatePriceItemAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = priceItemSchema.safeParse({
    id: formData.get("id"),
    groupId: formData.get("groupId"),
    description: formData.get("description"),
    notes: formData.get("notes"),
    priceEuro: formData.get("priceEuro"),
    orderIndex: formData.get("orderIndex")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Ongeldige prijsregel.");
  }

  if (!parsed.data.id) {
    return fail("Onbekende prijsregel.");
  }

  await prisma.priceItem.update({
    where: { id: parsed.data.id },
    data: {
      groupId: parsed.data.groupId,
      description: parsed.data.description,
      notes: parsed.data.notes,
      priceCents: Math.round(parsed.data.priceEuro * 100),
      orderIndex: parsed.data.orderIndex,
      active: formData.get("active") === "on"
    }
  });

  revalidatePath("/admin/prijslijsten");
  revalidatePath("/diensten/vermaak");
  return ok("Prijsregel bijgewerkt.");
}

export async function deletePriceItemAction(id: number) {
  await requireAdmin();
  await prisma.priceItem.delete({ where: { id } });
  revalidatePath("/admin/prijslijsten");
  revalidatePath("/diensten/vermaak");
}

async function uploadPortfolioImages(formData: FormData) {
  const files = formData.getAll("images");
  const uploadedUrls: string[] = [];
  for (const file of files) {
    if (file instanceof File && file.size > 0) {
      const uploaded = await uploadImageFile(file, "portfolio");
      uploadedUrls.push(uploaded);
    }
  }

  return uploadedUrls;
}

async function cleanupStoredPortfolioUrls(urls: string[]) {
  const uniqueUrls = Array.from(new Set(urls.filter(Boolean)));
  await Promise.all(
    uniqueUrls.map(async (url) => {
      try {
        await deleteStoredFileByUrl(url);
      } catch {
        // Storage cleanup is best-effort and should not break admin CRUD.
      }
    })
  );
}

export async function createPortfolioAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const selectedCategories = formData
    .getAll("categories")
    .map((value) => String(value).trim())
    .filter(Boolean);
  const customCategories = parseCommaList(String(formData.get("categoriesCustom") ?? ""));
  const mergedCategories = Array.from(new Set([...selectedCategories, ...customCategories]));

  if (!mergedCategories.length) {
    return fail("Selecteer minimaal 1 portfolio-categorie.");
  }

  const parsed = portfolioSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    caption: formData.get("caption"),
    descriptionMd: formData.get("descriptionMd"),
    categoriesText: mergedCategories.join(", "),
    tagsText: formData.get("tagsText"),
    featured: formData.get("featured"),
    date: formData.get("date")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Ongeldige portfolio invoer.");
  }

  const slug = slugify(parsed.data.slug ?? parsed.data.title);
  const imageUrls = await uploadPortfolioImages(formData);

  if (!imageUrls.length) {
    return fail("Voeg minimaal 1 afbeelding toe.");
  }

  try {
    const item = await prisma.portfolioItem.create({
      data: {
        title: parsed.data.title,
        slug,
        caption: parsed.data.caption,
        descriptionMd: parsed.data.descriptionMd,
        categories: parseCommaList(parsed.data.categoriesText),
        tags: parseCommaList(parsed.data.tagsText),
        featured: parsed.data.featured,
        date: new Date(parsed.data.date)
      }
    });

    await prisma.portfolioImage.createMany({
      data: imageUrls.map((url, index) => ({
        itemId: item.id,
        url,
        alt: `${parsed.data.title} ${index + 1}`,
        orderIndex: index
        }))
    });
  } catch {
    await cleanupStoredPortfolioUrls(imageUrls);
    return fail("Kon portfolio-item niet opslaan. Controleer slug en velden.");
  }

  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath("/admin/portfolio");

  return ok("Portfolio-item toegevoegd.");
}

export async function updatePortfolioAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!id) {
    return fail("Onbekend portfolio-item.");
  }

  const selectedCategories = formData
    .getAll("categories")
    .map((value) => String(value).trim())
    .filter(Boolean);
  const customCategories = parseCommaList(String(formData.get("categoriesCustom") ?? ""));
  const mergedCategories = Array.from(new Set([...selectedCategories, ...customCategories]));

  if (!mergedCategories.length) {
    return fail("Selecteer minimaal 1 portfolio-categorie.");
  }

  const parsed = portfolioSchema.safeParse({
    id,
    title: formData.get("title"),
    slug: formData.get("slug"),
    caption: formData.get("caption"),
    descriptionMd: formData.get("descriptionMd"),
    categoriesText: mergedCategories.join(", "),
    tagsText: formData.get("tagsText"),
    featured: formData.get("featured"),
    date: formData.get("date")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Ongeldige portfolio invoer.");
  }

  const slug = slugify(parsed.data.slug ?? parsed.data.title);
  const removeImageIds = formData
    .getAll("removeImageIds")
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value) && value > 0);

  const existingItem = await prisma.portfolioItem.findUnique({
    where: { id },
    include: {
      images: {
        orderBy: { orderIndex: "asc" }
      }
    }
  });

  if (!existingItem) {
    return fail("Portfolio-item niet gevonden.");
  }

  const keptImages = existingItem.images.filter((image) => !removeImageIds.includes(image.id));
  const uploadedImageUrls = await uploadPortfolioImages(formData);
  const imageUrls = [...keptImages.map((image) => image.url), ...uploadedImageUrls];

  if (!imageUrls.length) {
    return fail("Voeg minimaal 1 afbeelding toe.");
  }

  try {
    await prisma.portfolioItem.update({
      where: { id },
      data: {
        title: parsed.data.title,
        slug,
        caption: parsed.data.caption,
        descriptionMd: parsed.data.descriptionMd,
        categories: parseCommaList(parsed.data.categoriesText),
        tags: parseCommaList(parsed.data.tagsText),
        featured: parsed.data.featured,
        date: new Date(parsed.data.date)
      }
    });

    await prisma.portfolioImage.deleteMany({
      where: {
        itemId: id,
        id: {
          in: removeImageIds
        }
      }
    });

    if (uploadedImageUrls.length) {
      await prisma.portfolioImage.createMany({
        data: uploadedImageUrls.map((url, index) => ({
          itemId: id,
          url,
          alt: `${parsed.data.title} ${keptImages.length + index + 1}`,
          orderIndex: keptImages.length + index
        }))
      });
    }

    for (const [index, image] of keptImages.entries()) {
      await prisma.portfolioImage.update({
        where: { id: image.id },
        data: {
          alt: `${parsed.data.title} ${index + 1}`,
          orderIndex: index
        }
      });
    }
  } catch {
    await cleanupStoredPortfolioUrls(uploadedImageUrls);
    return fail("Kon portfolio-item niet bijwerken.");
  }

  await cleanupStoredPortfolioUrls(
    existingItem.images
      .filter((image) => removeImageIds.includes(image.id))
      .map((image) => image.url)
  );

  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath(`/portfolio/${existingItem.slug}`);
  revalidatePath(`/portfolio/${slug}`);
  revalidatePath("/admin/portfolio");

  return ok("Portfolio-item bijgewerkt.");
}

export async function deletePortfolioAction(id: number) {
  await requireAdmin();

  const item = await prisma.portfolioItem.findUnique({
    where: { id },
    include: {
      images: true
    }
  });

  if (!item) {
    return;
  }

  await prisma.portfolioItem.delete({ where: { id } });
  await cleanupStoredPortfolioUrls(item.images.map((image) => image.url));

  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath(`/portfolio/${item.slug}`);
  revalidatePath("/admin/portfolio");
}

export async function updateInquiryAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = inquiryUpdateSchema.safeParse({
    inquiryId: formData.get("inquiryId"),
    status: formData.get("status"),
    internalNotes: formData.get("internalNotes"),
    adminNote: formData.get("adminNote")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Ongeldige aanvraag update.");
  }

  const existing = await prisma.inquiry.findUnique({
    where: { id: parsed.data.inquiryId },
    select: { status: true, internalNotes: true }
  });
  if (!existing) {
    return fail("Aanvraag niet gevonden.");
  }

  const note = parsed.data.adminNote?.trim() ?? "";
  const explicitNotes = parsed.data.internalNotes;
  const nextInternalNotes = note
    ? appendInternalNote(explicitNotes ?? existing.internalNotes, note)
    : explicitNotes;

  await prisma.$transaction(async (tx) => {
    await tx.inquiry.update({
      where: { id: parsed.data.inquiryId },
      data: {
        status: parsed.data.status,
        internalNotes: nextInternalNotes
      }
    });

    if (existing.status !== parsed.data.status) {
      await tx.inquiryMessage.create({
        data: {
          inquiryId: parsed.data.inquiryId,
          type: InquiryMessageType.SYSTEM,
          subject: "Status gewijzigd",
          body: `Status gewijzigd van ${existing.status} naar ${parsed.data.status}.`
        }
      });
    }

    if (note) {
      await tx.inquiryMessage.create({
        data: {
          inquiryId: parsed.data.inquiryId,
          type: InquiryMessageType.INTERNAL_NOTE,
          subject: "Interne notitie",
          body: note
        }
      });
    }
  });

  revalidatePath("/admin/aanvragen");
  revalidatePath("/admin/planning");
  revalidatePath("/admin");
  return ok("Aanvraag bijgewerkt.");
}

export async function addInquiryNoteAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = inquiryNoteSchema.safeParse({
    inquiryId: formData.get("inquiryId"),
    note: formData.get("note"),
    setStatus: formData.get("setStatus")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Ongeldige notitie.");
  }

  const inquiry = await prisma.inquiry.findUnique({
    where: { id: parsed.data.inquiryId }
  });
  if (!inquiry) {
    return fail("Aanvraag niet gevonden.");
  }

  let nextStatus: InquiryStatus | undefined;
  if (parsed.data.setStatus === "IN_PROGRESS") {
    nextStatus = InquiryStatus.IN_PROGRESS;
  } else if (parsed.data.setStatus === "DONE") {
    nextStatus = InquiryStatus.DONE;
  }

  await prisma.$transaction([
    prisma.inquiryMessage.create({
      data: {
        inquiryId: inquiry.id,
        type: InquiryMessageType.INTERNAL_NOTE,
        subject: "Interne notitie",
        body: parsed.data.note
      }
    }),
    prisma.inquiry.update({
      where: { id: inquiry.id },
      data: {
        status: nextStatus,
        internalNotes: appendInternalNote(inquiry.internalNotes, parsed.data.note)
      }
    })
  ]);

  revalidatePath("/admin");
  revalidatePath("/admin/aanvragen");
  revalidatePath("/admin/planning");

  return ok("Notitie toegevoegd.");
}

export async function sendInquiryCustomerEmailAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = inquiryCustomerEmailSchema.safeParse({
    inquiryId: formData.get("inquiryId"),
    subject: formData.get("subject"),
    message: formData.get("message"),
    setStatus: formData.get("setStatus"),
    appointmentId: formData.get("appointmentId"),
    confirmAppointment: formData.get("confirmAppointment")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Ongeldige klantmail.");
  }

  const inquiry = await prisma.inquiry.findUnique({
    where: { id: parsed.data.inquiryId }
  });

  if (!inquiry) {
    return fail("Aanvraag niet gevonden.");
  }

  const mailResult = await sendCustomerUpdateEmail({
    to: inquiry.email,
    customerName: inquiry.name,
    serviceType: inquiry.serviceType,
    subject: parsed.data.subject,
    message: parsed.data.message
  });

  if (!mailResult.ok) {
    return fail(`Mail kon niet verzonden worden: ${mailResult.error}`);
  }

  let nextStatus: InquiryStatus | undefined;
  if (parsed.data.setStatus === "IN_PROGRESS") {
    nextStatus = InquiryStatus.IN_PROGRESS;
  } else if (parsed.data.setStatus === "DONE") {
    nextStatus = InquiryStatus.DONE;
  }

  await prisma.$transaction(async (tx) => {
    await tx.inquiryMessage.create({
      data: {
        inquiryId: inquiry.id,
        type: InquiryMessageType.OUTBOUND_EMAIL,
        subject: parsed.data.subject,
        body: parsed.data.message
      }
    });

    await tx.inquiry.update({
      where: { id: inquiry.id },
      data: {
        status: nextStatus
      }
    });

    if (parsed.data.confirmAppointment && parsed.data.appointmentId) {
      await tx.appointmentDraft.updateMany({
        where: {
          id: parsed.data.appointmentId,
          inquiryId: inquiry.id
        },
        data: {
          status: AppointmentStatus.CONFIRMED
        }
      });

      await tx.inquiryMessage.create({
        data: {
          inquiryId: inquiry.id,
          type: InquiryMessageType.SYSTEM,
          subject: "Planning bevestigd",
          body: "Planning is op CONFIRMED gezet vanuit admin."
        }
      });
    }
  });

  revalidatePath("/admin");
  revalidatePath("/admin/aanvragen");
  revalidatePath("/admin/planning");

  return ok("Klantmail is verzonden.");
}

export async function confirmInquiryToPlanningAction(formData: FormData) {
  await requireAdmin();

  const parsed = inquiryToPlanningSchema.safeParse({
    inquiryId: formData.get("inquiryId"),
    proposedDate: formData.get("proposedDate"),
    location: formData.get("location"),
    notes: formData.get("notes"),
    appointmentStatus: formData.get("appointmentStatus"),
    sendEmail: formData.get("sendEmail"),
    emailSubject: formData.get("emailSubject"),
    emailMessage: formData.get("emailMessage")
  });

  if (!parsed.success) {
    redirect("/admin/aanvragen?error=planning-input");
  }

  const inquiry = await prisma.inquiry.findUnique({
    where: { id: parsed.data.inquiryId }
  });
  if (!inquiry) {
    redirect("/admin/aanvragen?error=inquiry-not-found");
  }

  const status =
    parsed.data.appointmentStatus === "CONFIRMED"
      ? AppointmentStatus.CONFIRMED
      : AppointmentStatus.PROPOSED;

  const { appointment, created } = await upsertAppointmentForInquiry({
    inquiryId: inquiry.id,
    proposedDate: parsed.data.proposedDate,
    location: parsed.data.location,
    notes: parsed.data.notes,
    status
  });

  await prisma.$transaction(async (tx) => {
    await tx.inquiry.update({
      where: { id: inquiry.id },
      data: {
        status: InquiryStatus.IN_PROGRESS
      }
    });

    await tx.inquiryMessage.create({
      data: {
        inquiryId: inquiry.id,
        type: InquiryMessageType.SYSTEM,
        subject: created ? "Naar planning verplaatst" : "Planning bijgewerkt",
        body: created
          ? "Aanvraag is bevestigd en toegevoegd aan planning."
          : "Bestaande planning is bijgewerkt vanuit aanvragen."
      }
    });
  });

  let mailQuery = "";
  if (parsed.data.sendEmail) {
    const mailResult = await sendCustomerUpdateEmail({
      to: inquiry.email,
      customerName: inquiry.name,
      serviceType: inquiry.serviceType,
      subject: parsed.data.emailSubject?.trim() ?? "",
      message: parsed.data.emailMessage?.trim() ?? ""
    });

    if (mailResult.ok) {
      await prisma.inquiryMessage.create({
        data: {
          inquiryId: inquiry.id,
          type: InquiryMessageType.OUTBOUND_EMAIL,
          subject: parsed.data.emailSubject?.trim() ?? "",
          body: parsed.data.emailMessage?.trim() ?? ""
        }
      });
      mailQuery = "&mail=sent";
    } else {
      await prisma.inquiryMessage.create({
        data: {
          inquiryId: inquiry.id,
          type: InquiryMessageType.SYSTEM,
          subject: "Mail versturen mislukt",
          body: `Bevestigingsmail kon niet worden verzonden: ${mailResult.error}`
        }
      });
      mailQuery = "&mail=failed";
    }
  }

  revalidatePath("/admin");
  revalidatePath("/admin/aanvragen");
  revalidatePath("/admin/planning");

  redirect(`/admin/planning?id=${appointment.id}${mailQuery}`);
}

export async function createAppointmentDraftAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = appointmentDraftSchema.safeParse({
    inquiryId: formData.get("inquiryId"),
    title: formData.get("title"),
    proposedDate: formData.get("proposedDate"),
    location: formData.get("location"),
    notes: formData.get("notes")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Ongeldige planning invoer.");
  }

  if (parsed.data.inquiryId) {
    const inquiryId = parsed.data.inquiryId;
    const inquiry = await prisma.inquiry.findUnique({ where: { id: inquiryId } });
    if (!inquiry) {
      return fail("Aanvraag niet gevonden.");
    }

    const { created } = await upsertAppointmentForInquiry({
      inquiryId,
      title: parsed.data.title,
      proposedDate: parsed.data.proposedDate,
      location: parsed.data.location,
      notes: parsed.data.notes,
      status: AppointmentStatus.DRAFT
    });

    await prisma.$transaction(async (tx) => {
      await tx.inquiry.update({
        where: { id: inquiryId },
        data: { status: InquiryStatus.IN_PROGRESS }
      });

      await tx.inquiryMessage.create({
        data: {
          inquiryId,
          type: InquiryMessageType.SYSTEM,
          subject: created ? "Planning item aangemaakt" : "Planning item bijgewerkt",
          body: created
            ? "Aanvraag is toegevoegd aan planning."
            : "Bestaand planning-item is bijgewerkt."
        }
      });
    });

    revalidatePath("/admin/planning");
    revalidatePath("/admin/aanvragen");
    revalidatePath("/admin");

    return ok(created ? "Planningitem aangemaakt." : "Bestaand planningitem bijgewerkt.");
  }

  await prisma.appointmentDraft.create({
    data: {
      title: parsed.data.title?.trim() || "Losse afspraak",
      proposedDate: parsed.data.proposedDate ? new Date(parsed.data.proposedDate) : null,
      location: parsed.data.location,
      notes: parsed.data.notes?.trim() || null,
      status: AppointmentStatus.DRAFT
    }
  });

  revalidatePath("/admin/planning");
  revalidatePath("/admin");
  return ok("Losse afspraak aangemaakt.");
}

export async function updateAppointmentDraftAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = appointmentUpdateSchema.safeParse({
    appointmentId: formData.get("appointmentId"),
    title: formData.get("title"),
    proposedDate: formData.get("proposedDate"),
    location: formData.get("location"),
    notes: formData.get("notes"),
    status: formData.get("status")
  });

  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Ongeldige planning update.");
  }

  await prisma.appointmentDraft.update({
    where: { id: parsed.data.appointmentId },
    data: {
      title: parsed.data.title?.trim() || null,
      proposedDate: parsed.data.proposedDate ? new Date(parsed.data.proposedDate) : null,
      location: parsed.data.location,
      notes: parsed.data.notes,
      status: parsed.data.status
    }
  });

  revalidatePath("/admin/planning");
  return ok("Planning bijgewerkt.");
}

export async function deleteInquiryAction(id: number) {
  await requireAdmin();

  const inquiry = await prisma.inquiry.findUnique({
    where: { id },
    select: {
      id: true,
      photoUrl: true
    }
  });
  if (!inquiry) {
    return;
  }

  await prisma.$transaction(async (tx) => {
    await tx.appointmentDraft.deleteMany({
      where: { inquiryId: inquiry.id }
    });

    await tx.inquiry.delete({
      where: { id: inquiry.id }
    });
  });

  if (inquiry.photoUrl) {
    try {
      await deleteStoredFileByUrl(inquiry.photoUrl);
    } catch {
      // Non-blocking: DB delete succeeded, storage cleanup can fail without breaking UX.
    }
  }

  revalidatePath("/admin");
  revalidatePath("/admin/aanvragen");
  revalidatePath("/admin/planning");
}

export async function deleteAppointmentDraftAction(id: number) {
  await requireAdmin();

  const appointment = await prisma.appointmentDraft.findUnique({
    where: { id },
    select: {
      id: true,
      inquiryId: true
    }
  });
  if (!appointment) {
    return;
  }

  await prisma.appointmentDraft.delete({
    where: { id: appointment.id }
  });

  if (appointment.inquiryId) {
    const inquiryId = appointment.inquiryId;
    const remaining = await prisma.appointmentDraft.count({
      where: { inquiryId }
    });

    if (remaining === 0) {
      await prisma.$transaction(async (tx) => {
        await tx.inquiry.update({
          where: { id: inquiryId },
          data: { status: InquiryStatus.NEW }
        });
        await tx.inquiryMessage.create({
          data: {
            inquiryId,
            type: InquiryMessageType.SYSTEM,
            subject: "Planning verwijderd",
            body: "Planningitem is verwijderd en aanvraag staat weer op NEW."
          }
        });
      });
    }
  }

  revalidatePath("/admin");
  revalidatePath("/admin/aanvragen");
  revalidatePath("/admin/planning");
}

export async function createGoogleCalendarEventAction(
  _: AdminActionState | null,
  formData: FormData
): Promise<AdminActionState> {
  await requireAdmin();

  if (!featureFlags.googleCalendarEnabled) {
    return fail("Google Calendar integratie staat uit.");
  }

  const appointmentId = Number(formData.get("appointmentId"));
  if (!appointmentId) {
    return fail("Onbekende planningregel.");
  }

  const appointment = await prisma.appointmentDraft.findUnique({
    where: { id: appointmentId },
    include: { inquiry: true }
  });

  if (!appointment || !appointment.proposedDate) {
    return fail("Planningregel of datum ontbreekt.");
  }

  const result = await createGoogleCalendarEvent({
    summary: appointment.inquiry
      ? `Fern Fashion - ${appointment.inquiry.serviceType} (${appointment.inquiry.name})`
      : appointment.title?.trim() || "Fern Fashion afspraak",
    description: appointment.notes ?? appointment.inquiry?.message ?? "",
    startIso: appointment.proposedDate.toISOString(),
    location: appointment.location
  });

  if (!result.ok) {
    return fail(result.error);
  }

  await prisma.appointmentDraft.update({
    where: { id: appointmentId },
    data: { status: AppointmentStatus.CONFIRMED }
  });

  revalidatePath("/admin/planning");
  return ok("Google Calendar event aangemaakt.");
}
