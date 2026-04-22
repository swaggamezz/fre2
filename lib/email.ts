import "server-only";

import nodemailer from "nodemailer";
import { Resend } from "resend";

import { getMailSettingsRuntime, type MailSettingsRuntime } from "@/lib/mail-settings";

type MailDraft = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

export type ContactMessage = {
  name: string;
  email: string;
  phone?: string | null;
  serviceType: string;
  message: string;
  photoUrl?: string | null;
  preferredDate?: Date | null;
  inquiryId?: number;
};

export type CustomerUpdateMessage = {
  to: string;
  customerName: string;
  serviceType: string;
  subject: string;
  message: string;
};

function hasResendConfig(apiKey: string) {
  return Boolean(apiKey);
}

function hasSmtpConfig(config: {
  smtpHost: string;
  smtpUser: string;
  smtpPass: string;
}) {
  return Boolean(config.smtpHost && config.smtpUser && config.smtpPass);
}

export async function isMailConfigured() {
  const settings = await getMailSettingsRuntime();
  return hasResendConfig(settings.resendApiKey) || hasSmtpConfig(settings);
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

function renderInquiryHtml(payload: ContactMessage) {
  const preferredDate = payload.preferredDate
    ? new Intl.DateTimeFormat("nl-NL", {
        year: "numeric",
        month: "long",
        day: "numeric"
      }).format(payload.preferredDate)
    : "Niet opgegeven";

  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #102014;">
      <h2>Nieuwe aanvraag binnengekomen</h2>
      <p><strong>Naam:</strong> ${escapeHtml(payload.name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>
      <p><strong>Telefoon:</strong> ${escapeHtml(payload.phone || "Niet opgegeven")}</p>
      <p><strong>Dienst:</strong> ${escapeHtml(payload.serviceType)}</p>
      <p><strong>Datumvoorkeur:</strong> ${escapeHtml(preferredDate)}</p>
      <p><strong>Bericht:</strong><br/>${escapeHtml(payload.message).replace(/\n/g, "<br/>")}</p>
      <p><strong>Foto:</strong> ${payload.photoUrl ? `<a href="${payload.photoUrl}">Open foto</a>` : "Geen foto"}</p>
      ${payload.inquiryId ? `<p><a href="${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/admin/aanvragen?inquiry=${payload.inquiryId}">Open aanvraag in admin</a></p>` : ""}
    </div>
  `;
}

function renderInquiryText(payload: ContactMessage) {
  const preferredDate = payload.preferredDate
    ? payload.preferredDate.toISOString().slice(0, 10)
    : "Niet opgegeven";

  return [
    "Nieuwe aanvraag binnengekomen",
    `Naam: ${payload.name}`,
    `Email: ${payload.email}`,
    `Telefoon: ${payload.phone || "Niet opgegeven"}`,
    `Dienst: ${payload.serviceType}`,
    `Datumvoorkeur: ${preferredDate}`,
    `Foto: ${payload.photoUrl || "Geen foto"}`,
    "",
    payload.message
  ].join("\n");
}

function renderCustomerUpdateHtml(payload: CustomerUpdateMessage) {
  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #102014;">
      <p>Hoi ${escapeHtml(payload.customerName)},</p>
      <p>Er is een update over je aanvraag voor <strong>${escapeHtml(payload.serviceType)}</strong>.</p>
      <p>${escapeHtml(payload.message).replace(/\n/g, "<br/>")}</p>
      <p style="margin-top: 20px;">Groet,<br/>Fern Fashion</p>
    </div>
  `;
}

function renderCustomerUpdateText(payload: CustomerUpdateMessage) {
  return [
    `Hoi ${payload.customerName},`,
    "",
    `Er is een update over je aanvraag voor ${payload.serviceType}.`,
    "",
    payload.message,
    "",
    "Groet,",
    "Fern Fashion"
  ].join("\n");
}

async function sendWithResend(settings: MailSettingsRuntime, draft: MailDraft) {
  if (!settings.resendApiKey) {
    throw new Error("RESEND_API_KEY ontbreekt");
  }

  const resend = new Resend(settings.resendApiKey);
  await resend.emails.send({
    from: settings.emailFrom,
    to: [draft.to],
    subject: draft.subject,
    html: draft.html,
    text: draft.text,
    replyTo: draft.replyTo
  });
}

async function sendWithSmtp(settings: MailSettingsRuntime, draft: MailDraft) {
  if (!settings.smtpHost || !settings.smtpUser || !settings.smtpPass) {
    throw new Error("SMTP niet geconfigureerd");
  }

  const transporter = nodemailer.createTransport({
    host: settings.smtpHost,
    port: settings.smtpPort,
    secure: settings.smtpPort === 465,
    auth: { user: settings.smtpUser, pass: settings.smtpPass }
  });

  await transporter.sendMail({
    from: settings.emailFrom,
    to: draft.to,
    subject: draft.subject,
    html: draft.html,
    text: draft.text,
    replyTo: draft.replyTo
  });
}

async function deliverMail(draft: MailDraft) {
  const settings = await getMailSettingsRuntime();

  if (settings.provider === "resend") {
    await sendWithResend(settings, draft);
    return;
  }

  if (settings.provider === "smtp") {
    await sendWithSmtp(settings, draft);
    return;
  }

  if (hasResendConfig(settings.resendApiKey)) {
    await sendWithResend(settings, draft);
    return;
  }

  if (hasSmtpConfig(settings)) {
    await sendWithSmtp(settings, draft);
    return;
  }

  throw new Error("Geen mailprovider geconfigureerd.");
}

export async function sendInquiryEmail(payload: ContactMessage, options?: { to?: string }) {
  const settings = await getMailSettingsRuntime();
  const subject = `[Fern Fashion] Nieuwe aanvraag: ${payload.serviceType}`;
  const toAddress = options?.to?.trim() || settings.emailTo;

  try {
    await deliverMail({
      to: toAddress,
      subject,
      html: renderInquiryHtml(payload),
      text: renderInquiryText(payload),
      replyTo: payload.email
    });
    return { ok: true as const };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Verzenden mislukt."
    };
  }
}

export async function sendCustomerUpdateEmail(payload: CustomerUpdateMessage) {
  const settings = await getMailSettingsRuntime();

  try {
    await deliverMail({
      to: payload.to,
      subject: payload.subject,
      html: renderCustomerUpdateHtml(payload),
      text: renderCustomerUpdateText(payload),
      replyTo: settings.emailTo
    });
    return { ok: true as const };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Verzenden mislukt."
    };
  }
}

// Backward-compatible wrapper used by earlier code paths.
export async function sendContactEmail(payload: {
  name: string;
  email: string;
  message: string;
}) {
  return sendInquiryEmail({
    name: payload.name,
    email: payload.email,
    serviceType: "Algemene aanvraag",
    message: payload.message
  });
}
