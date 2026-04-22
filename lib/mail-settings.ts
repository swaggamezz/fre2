import "server-only";

import { decryptSecret, encryptSecret } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { setSiteSetting } from "@/lib/settings";

const MAIL_SETTINGS_KEY = "site.mail";

export type MailProvider = "auto" | "smtp" | "resend";

type StoredMailSettings = {
  provider?: MailProvider;
  emailTo?: string;
  emailFrom?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPassEncrypted?: string;
};

export type MailSettingsRuntime = {
  provider: MailProvider;
  emailTo: string;
  emailFrom: string;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPass: string;
  resendApiKey: string;
};

export type MailSettingsAdminInput = {
  provider: MailProvider;
  emailTo: string;
  emailFrom: string;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPass?: string;
  clearSmtpPass?: boolean;
};

function normalizeProvider(value: unknown): MailProvider {
  if (value === "smtp" || value === "resend" || value === "auto") {
    return value;
  }

  const envProvider = (process.env.MAIL_PROVIDER ?? "auto").toLowerCase();
  if (envProvider === "smtp" || envProvider === "resend") {
    return envProvider;
  }

  return "auto";
}

function coerceObject(value: unknown): StoredMailSettings {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  return value as StoredMailSettings;
}

async function readStoredMailSettings() {
  try {
    const row = await prisma.siteSettings.findUnique({
      where: { key: MAIL_SETTINGS_KEY }
    });

    if (!row) {
      return {};
    }

    return coerceObject(row.value);
  } catch {
    return {};
  }
}

function safeDecrypt(payload?: string) {
  if (!payload) {
    return "";
  }

  try {
    return decryptSecret(payload);
  } catch {
    return "";
  }
}

export async function getMailSettingsRuntime(): Promise<MailSettingsRuntime> {
  const stored = await readStoredMailSettings();

  const smtpPassFromDb = safeDecrypt(stored.smtpPassEncrypted);
  const smtpPort =
    Number(stored.smtpPort) > 0
      ? Number(stored.smtpPort)
      : Number(process.env.SMTP_PORT ?? "587");

  return {
    provider: normalizeProvider(stored.provider),
    emailTo:
      stored.emailTo?.trim() ||
      process.env.EMAIL_TO ||
      "fern.fashion.atelier@gmail.com",
    emailFrom:
      stored.emailFrom?.trim() ||
      process.env.EMAIL_FROM ||
      "Fern Fashion <noreply@atelierfernfashion.nl>",
    smtpHost: stored.smtpHost?.trim() || process.env.SMTP_HOST || "smtp.gmail.com",
    smtpPort: Number.isFinite(smtpPort) && smtpPort > 0 ? smtpPort : 587,
    smtpUser: stored.smtpUser?.trim() || process.env.SMTP_USER || "",
    smtpPass: smtpPassFromDb || process.env.SMTP_PASS || "",
    resendApiKey: process.env.RESEND_API_KEY || ""
  };
}

export async function getMailSettingsForAdmin() {
  const runtime = await getMailSettingsRuntime();
  return {
    ...runtime,
    smtpPassConfigured: runtime.smtpPass.length > 0
  };
}

export async function saveMailSettings(input: MailSettingsAdminInput) {
  const existing = await readStoredMailSettings();

  let smtpPassEncrypted = existing.smtpPassEncrypted;
  if (input.clearSmtpPass) {
    smtpPassEncrypted = "";
  } else if (input.smtpPass && input.smtpPass.trim().length > 0) {
    smtpPassEncrypted = encryptSecret(input.smtpPass.trim());
  }

  await setSiteSetting(MAIL_SETTINGS_KEY, {
    provider: input.provider,
    emailTo: input.emailTo.trim(),
    emailFrom: input.emailFrom.trim(),
    smtpHost: input.smtpHost.trim(),
    smtpPort: input.smtpPort,
    smtpUser: input.smtpUser.trim(),
    smtpPassEncrypted
  });
}
