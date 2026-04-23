import { InquiryStatus, AppointmentStatus } from "@prisma/client";
import { z } from "zod";

export const pinLoginSchema = z.object({
  pin: z
    .string()
    .trim()
    .regex(/^\d{4,6}$/, "Gebruik een pincode van 4 of 6 cijfers")
});

export const siteContentSchema = z.object({
  brandName: z.string().min(2),
  brandHandle: z.string().min(2),
  brandRole: z.string().min(2),
  headerCtaLabel: z.string().min(2),
  headerCtaHref: z.string().min(1),
  navHomeLabel: z.string().min(2),
  navAboutLabel: z.string().min(2),
  navServicesLabel: z.string().min(2),
  navPortfolioLabel: z.string().min(2),
  navContactLabel: z.string().min(2),
  footerNavigationTitle: z.string().min(2),
  footerContactTitle: z.string().min(2),
  copyrightPrefix: z.string().min(1),
  heroTitle: z.string().min(2),
  heroSubtitle: z.string().min(10),
  heroPrimaryCtaLabel: z.string().min(2),
  heroPrimaryCtaHref: z.string().min(1),
  heroSecondaryCtaLabel: z.string().min(2),
  heroSecondaryCtaHref: z.string().min(1),
  extraTagline: z.string().min(2),
  extraTaglineAlt: z.string().min(2),
  homeServicesKicker: z.string().min(2),
  homeServicesTitle: z.string().min(2),
  homeServicesDescription: z.string().min(10),
  homeCtaKicker: z.string().min(2),
  homeCtaTitle: z.string().min(2),
  homeCtaDescription: z.string().min(2),
  homeCtaPrimaryLabel: z.string().min(2),
  homeCtaPrimaryHref: z.string().min(1),
  homeCtaSecondaryLabel: z.string().min(2),
  homeCtaSecondaryHref: z.string().min(1),
  atelierFocusLabel: z.string().min(2),
  atelierFocusTitle: z.string().min(2),
  atelierFocusBody: z.string().min(10),
  aboutPageKicker: z.string().min(2),
  aboutPageTitle: z.string().min(2),
  aboutPageDescription: z.string().min(10),
  aboutAwardsTitle: z.string().min(2),
  aboutSkillsTitle: z.string().min(2),
  aboutBioMd: z.string().min(20),
  timelineJson: z.string().min(2),
  awardsText: z.string().min(2),
  aboutTimelineKicker: z.string().min(2),
  aboutTimelineTitle: z.string().min(2),
  aboutTimelineDescription: z.string().min(10),
  servicesPageKicker: z.string().min(2),
  servicesPageTitle: z.string().min(2),
  servicesPageDescription: z.string().min(10),
  servicesCardButtonLabel: z.string().min(2),
  serviceDetailKicker: z.string().min(2),
  processKicker: z.string().min(2),
  processTitle: z.string().min(2),
  processDescription: z.string().min(10),
  processStepPrefix: z.string().min(2),
  pricingKicker: z.string().min(2),
  pricingTitle: z.string().min(2),
  pricingDescription: z.string().min(10),
  pricingDescriptionLabel: z.string().min(2),
  pricingNotesLabel: z.string().min(2),
  pricingPriceLabel: z.string().min(2),
  requestButtonLabel: z.string().min(2),
  backButtonLabel: z.string().min(2),
  portfolioPageKicker: z.string().min(2),
  portfolioPageTitle: z.string().min(2),
  portfolioPageDescription: z.string().min(10),
  portfolioAllFilterLabel: z.string().min(2),
  portfolioDetailRequestLabel: z.string().min(2),
  portfolioDetailMoreTitle: z.string().min(2),
  contactPageKicker: z.string().min(2),
  contactPageTitle: z.string().min(2),
  contactPageDescription: z.string().min(10),
  contactOptionsTitle: z.string().min(2),
  contactLocationTitle: z.string().min(2),
  contactSubmitLabel: z.string().min(2),
  contactSubmittingLabel: z.string().min(2),
  contactNameLabel: z.string().min(2),
  contactNamePlaceholder: z.string().min(2),
  contactEmailLabel: z.string().min(2),
  contactEmailPlaceholder: z.string().min(3),
  contactPhoneLabel: z.string().min(2),
  contactPhonePlaceholder: z.string().min(2),
  contactPreferredDateLabel: z.string().min(2),
  contactServiceTypeLabel: z.string().min(2),
  contactMessageLabel: z.string().min(2),
  contactMessagePlaceholder: z.string().min(5),
  contactPhotoLabel: z.string().min(2),
  contactCaptchaLabel: z.string().min(2),
  contactCaptchaPlaceholder: z.string().min(2),
  contactRateLimitMessage: z.string().min(2),
  contactInvalidInputMessage: z.string().min(2),
  contactHoneypotSuccessMessage: z.string().min(2),
  contactCaptchaErrorMessage: z.string().min(2),
  contactPhotoUploadErrorMessage: z.string().min(2),
  contactMailFailureMessage: z.string().min(2),
  contactSuccessMessage: z.string().min(2),
  portfolioEmptyStateText: z.string().min(2),
  portfolioNoImageLabel: z.string().min(2),
  portfolioPhotoCountSuffix: z.string().min(2),
  testimonialQuote: z.string().min(2),
  testimonialAuthor: z.string().min(2),
  footerSummaryText: z.string().min(2),
  footerTagline: z.string().min(2),
  footerDmText: z.string().min(2),
  footerLocationLine: z.string().min(2),
  footerAppointmentLine: z.string().min(2),
  location: z.string().min(2),
  appointmentNote: z.string().min(5),
  instagramUrl: z.string().url(),
  instagramHandle: z.string().min(2),
  whatsapp: z.string().min(6),
  publicEmail: z.string().email(),
  emailTo: z.string().email(),
  quickActionsText: z.string().min(2)
});

export const serviceSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  title: z.string().min(2),
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Gebruik alleen kleine letters, cijfers en koppeltekens"),
  intro: z.string().min(10),
  bodyMd: z.string().min(10),
  category: z.string().min(2),
  orderIndex: z.coerce.number().int().min(0).default(0),
  showOnHome: z.coerce.boolean().default(false),
  processStepsJson: z.string().optional()
});

export const priceGroupSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  name: z.string().min(2),
  orderIndex: z.coerce.number().int().min(0).default(0)
});

export const priceItemSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  groupId: z.coerce.number().int().positive(),
  description: z.string().min(2),
  notes: z.string().optional(),
  priceEuro: z.coerce.number().min(0),
  orderIndex: z.coerce.number().int().min(0).default(0)
});

export const portfolioSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  title: z.string().min(2),
  slug: z.preprocess(
    (value) => {
      if (typeof value !== "string") {
        return undefined;
      }

      const trimmed = value.trim();
      return trimmed.length ? trimmed : undefined;
    },
    z
      .string()
      .regex(/^[a-z0-9-]+$/, "Gebruik alleen kleine letters, cijfers en koppeltekens")
      .optional()
  ),
  caption: z.string().optional(),
  descriptionMd: z.string().min(2),
  categoriesText: z.string().optional(),
  tagsText: z.string().optional(),
  featured: z.coerce.boolean().default(false),
  date: z.string().min(4)
});

export const inquirySchema = z.object({
  name: z.string().min(2, "Naam is verplicht"),
  email: z.string().email("Gebruik een geldig e-mailadres"),
  phone: z.string().optional(),
  serviceType: z.string().min(2, "Kies een dienst"),
  message: z.string().min(10, "Bericht is te kort"),
  preferredDate: z.string().optional(),
  honeypot: z.string().max(0).optional(),
  captchaAnswer: z.string().optional()
});

export const inquiryUpdateSchema = z.object({
  inquiryId: z.coerce.number().int().positive(),
  status: z.nativeEnum(InquiryStatus),
  internalNotes: z.string().optional(),
  adminNote: z.string().optional()
});

export const inquiryCustomerEmailSchema = z.object({
  inquiryId: z.coerce.number().int().positive(),
  subject: z.string().trim().min(3, "Onderwerp is verplicht"),
  message: z.string().trim().min(10, "Bericht is te kort"),
  setStatus: z.enum(["KEEP", "IN_PROGRESS", "DONE"]).default("KEEP"),
  appointmentId: z.coerce.number().int().positive().optional(),
  confirmAppointment: z.coerce.boolean().default(false)
});

export const inquiryNoteSchema = z.object({
  inquiryId: z.coerce.number().int().positive(),
  note: z.string().trim().min(3, "Notitie is te kort"),
  setStatus: z.enum(["KEEP", "IN_PROGRESS", "DONE"]).default("KEEP")
});

export const inquiryToPlanningSchema = z
  .object({
    inquiryId: z.coerce.number().int().positive(),
    proposedDate: z.string().optional(),
    location: z.string().trim().min(2, "Locatie is verplicht"),
    notes: z.string().optional(),
    appointmentStatus: z.enum(["PROPOSED", "CONFIRMED"]).default("PROPOSED"),
    sendEmail: z.coerce.boolean().default(false),
    emailSubject: z.string().optional(),
    emailMessage: z.string().optional()
  })
  .superRefine((value, ctx) => {
    if (!value.sendEmail) {
      return;
    }

    const subject = value.emailSubject?.trim() ?? "";
    const message = value.emailMessage?.trim() ?? "";

    if (subject.length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["emailSubject"],
        message: "Onderwerp is verplicht als je een bevestigingsmail verstuurt."
      });
    }

    if (message.length < 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["emailMessage"],
        message: "Bericht is te kort als je een bevestigingsmail verstuurt."
      });
    }
  });

export const mailSettingsSchema = z.object({
  mailProvider: z.enum(["auto", "smtp", "resend"]).default("auto"),
  emailFrom: z.string().trim().min(3, "Van-adres is verplicht"),
  emailTo: z.string().trim().email("Gebruik een geldig ontvanger-adres"),
  smtpHost: z.string().trim().min(2, "SMTP host is verplicht"),
  smtpPort: z.coerce
    .number()
    .int()
    .min(1, "SMTP poort is verplicht")
    .max(65535, "SMTP poort is ongeldig"),
  smtpUser: z.string().trim().optional().default(""),
  smtpPass: z.string().optional(),
  clearSmtpPass: z.coerce.boolean().optional().default(false)
});

export const appointmentDraftSchema = z.object({
  inquiryId: z
    .preprocess((value) => (value === null || value === undefined || value === "" ? undefined : value), z.coerce.number().int().positive().optional()),
  title: z.preprocess((value) => (value ?? "").toString().trim(), z.string().optional()),
  proposedDate: z.preprocess((value) => (value ?? "").toString().trim(), z.string().optional()),
  location: z.string().min(2),
  notes: z.preprocess((value) => (value ?? "").toString().trim(), z.string().optional())
}).superRefine((value, ctx) => {
  if (!value.inquiryId && !value.title) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["title"],
      message: "Geef een titel op voor een losse afspraak."
    });
  }
});

export const appointmentUpdateSchema = z.object({
  appointmentId: z.coerce.number().int().positive(),
  title: z.preprocess((value) => (value ?? "").toString().trim(), z.string().optional()),
  proposedDate: z.preprocess((value) => (value ?? "").toString().trim(), z.string().optional()),
  location: z.string().min(2),
  notes: z.preprocess((value) => (value ?? "").toString().trim(), z.string().optional()),
  status: z.nativeEnum(AppointmentStatus)
});

export const parseCommaList = (value?: string | null) =>
  (value ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

export const parseLineList = (value?: string | null) =>
  (value ?? "")
    .split(/\r?\n/)
    .map((entry) => entry.trim())
    .filter(Boolean);

export function parseTimelineJson(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return [];
  }

  if (trimmed.startsWith("[")) {
    const parsed = JSON.parse(trimmed);
    if (!Array.isArray(parsed)) {
      throw new Error("Timeline JSON moet een array zijn.");
    }

    return parsed.map((entry) => ({
      year: String(entry.year ?? ""),
      title: String(entry.title ?? ""),
      description: String(entry.description ?? "")
    }));
  }

  return trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [year = "", title = "", ...descriptionParts] = line.split("|").map((part) => part.trim());
      const description = descriptionParts.join(" | ").trim();

      if (!year || !title || !description) {
        throw new Error(
          "Timeline-regels moeten het formaat hebben: jaar | titel | omschrijving"
        );
      }

      return { year, title, description };
    });
}

export function parseServiceStepsJson(value?: string) {
  const trimmed = value?.trim();
  if (!trimmed) {
    return [];
  }

  if (trimmed.startsWith("[")) {
    const parsed = JSON.parse(trimmed);
    if (!Array.isArray(parsed)) {
      throw new Error("Stappen JSON moet een array zijn.");
    }

    return parsed.map((entry, index) => ({
      title: String(entry.title ?? ""),
      body: String(entry.body ?? ""),
      orderIndex: Number(entry.orderIndex ?? index)
    }));
  }

  return trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const [title = "", ...bodyParts] = line.split("|").map((part) => part.trim());
      const body = bodyParts.join(" | ").trim();

      if (!title || !body) {
        throw new Error("Stapregels moeten het formaat hebben: titel | omschrijving");
      }

      return {
        title,
        body,
        orderIndex: index
      };
    });
}
