import "server-only";

import { prisma } from "@/lib/prisma";

export const DEFAULT_PORTFOLIO_CATEGORIES = [
  "Events",
  "Kostuums",
  "Maatkleding",
  "Reparaties",
  "Schoolprojecten",
  "Upcycles",
  "Workshops"
] as const;

export type BrandContent = {
  name: string;
  handle: string;
  role: string;
  headerCtaLabel: string;
  headerCtaHref: string;
  footerNavigationTitle: string;
  footerContactTitle: string;
  copyrightPrefix: string;
};

export type NavigationContent = {
  homeLabel: string;
  aboutLabel: string;
  servicesLabel: string;
  portfolioLabel: string;
  contactLabel: string;
};

export type HomeHeroContent = {
  title: string;
  subtitle: string;
  ctaPrimaryLabel: string;
  ctaPrimaryHref: string;
  ctaSecondaryLabel: string;
  ctaSecondaryHref: string;
  extraTagline: string;
  extraTaglineAlt: string;
};

export type AtelierFocusContent = {
  label: string;
  title: string;
  body: string;
};

export type HomeServicesContent = {
  kicker: string;
  title: string;
  description: string;
};

export type HomeCtaContent = {
  kicker: string;
  title: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
};

export type TimelineEntry = {
  year: string;
  title: string;
  description: string;
};

export type AboutContent = {
  bioMd: string;
  timeline: TimelineEntry[];
  awards: string[];
};

export type AboutPageContent = {
  kicker: string;
  title: string;
  description: string;
  awardsTitle: string;
  skillsTitle: string;
  timelineKicker: string;
  timelineTitle: string;
  timelineDescription: string;
};

export type ServicesPageContent = {
  kicker: string;
  title: string;
  description: string;
  cardButtonLabel: string;
};

export type ServiceDetailContent = {
  kicker: string;
  processKicker: string;
  processTitle: string;
  processDescription: string;
  processStepPrefix: string;
  pricingKicker: string;
  pricingTitle: string;
  pricingDescription: string;
  pricingDescriptionLabel: string;
  pricingNotesLabel: string;
  pricingPriceLabel: string;
  requestButtonLabel: string;
  backButtonLabel: string;
};

export type PortfolioPageContent = {
  kicker: string;
  title: string;
  description: string;
  allFilterLabel: string;
  detailRequestLabel: string;
  detailMoreTitle: string;
};

export type SocialContent = {
  instagramUrl: string;
  instagramHandle: string;
  whatsapp: string;
  email: string;
};

export type ContactContent = {
  emailTo: string;
  location: string;
  appointmentNote: string;
};

export type ContactPageContent = {
  kicker: string;
  title: string;
  description: string;
  contactOptionsTitle: string;
  locationTitle: string;
};

export type ContactFormContent = {
  submitLabel: string;
  submittingLabel: string;
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  preferredDateLabel: string;
  serviceTypeLabel: string;
  messageLabel: string;
  messagePlaceholder: string;
  photoLabel: string;
  captchaLabel: string;
  captchaPlaceholder: string;
};

export type ContactFeedbackContent = {
  rateLimitMessage: string;
  invalidInputMessage: string;
  honeypotSuccessMessage: string;
  captchaErrorMessage: string;
  photoUploadErrorMessage: string;
  mailFailureMessage: string;
  successMessage: string;
};

export type PortfolioUiContent = {
  emptyStateText: string;
  noImageLabel: string;
  photoCountSuffix: string;
};

export type FooterContent = {
  summaryText: string;
  tagline: string;
  dmText: string;
  locationLine: string;
  appointmentLine: string;
};

export type TestimonialContent = {
  quote: string;
  author: string;
};

export type PresetContent = {
  quickActions: string[];
};

export const DEFAULT_SETTINGS = {
  brand: {
    name: "Fern Fashion",
    handle: "atelierfernfashion",
    role: "Modeontwerpster & coupeuse",
    headerCtaLabel: "Verstuur aanvraag",
    headerCtaHref: "/contact",
    footerNavigationTitle: "Navigatie",
    footerContactTitle: "Contact",
    copyrightPrefix: "(c)"
  } satisfies BrandContent,
  navigation: {
    homeLabel: "Home",
    aboutLabel: "Over mij",
    servicesLabel: "Diensten",
    portfolioLabel: "Portfolio",
    contactLabel: "Contact"
  } satisfies NavigationContent,
  homeHero: {
    title: "atelierfernfashion",
    subtitle: "Custom creations, repair, and upcycles made with love",
    ctaPrimaryLabel: "Bekijk portfolio",
    ctaPrimaryHref: "/portfolio",
    ctaSecondaryLabel: "Verstuur aanvraag",
    ctaSecondaryHref: "/contact",
    extraTagline: "Available for custom creations",
    extraTaglineAlt: "DM for commissions"
  } satisfies HomeHeroContent,
  atelierFocus: {
    label: "Atelier focus",
    title: "Fun fashion meets editorial.",
    body: "Ik ben Fern, modeontwerpster en coupeuse gevestigd in Breda. Ik combineer vakkennis met creatieve ontwerpen/oplossingen en duurzame keuzes."
  } satisfies AtelierFocusContent,
  homeServices: {
    kicker: "Diensten",
    title: "Maatwerk, reparatie en creatieve begeleiding",
    description:
      "Klik op een dienst voor details, proces en aanvraagopties. Alles is afgestemd op jouw project."
  } satisfies HomeServicesContent,
  homeCta: {
    kicker: "Ready to create?",
    title: "Available for custom creations",
    description: "DM for commissions",
    primaryLabel: "Verstuur aanvraag",
    primaryHref: "/contact",
    secondaryLabel: "Bekijk diensten",
    secondaryHref: "/diensten"
  } satisfies HomeCtaContent,
  about: {
    bioMd: [
      "Ik ben Fern, modeontwerpster en coupeuse gevestigd in Breda. Ik combineer vakkennis met creatieve ontwerpen/oplossingen en duurzame keuzes.",
      "Sinds kleins af aan heb ik een interesse gehad in de mode, en op mijn 10e mijn eerste paspop.",
      "Opleiding: 2021 Fashion Tailor niveau 4, Summa College Eindhoven.",
      "Focus: stoffen, pasvormen, stofbewerkingen, duurzaamheid.",
      "Awards: Crafted Awards voor Social Impact; Duurzaamheidstalent van het onderwijs 2024.",
      "Nu: diploma op zak; klantenideeen naar unieke kledingstukken; vermaak/reparatie/upcycling ook belangrijk."
    ].join("\n\n"),
    timeline: [
      {
        year: "2021",
        title: "Fashion Tailor niveau 4",
        description: "Summa College Eindhoven"
      },
      {
        year: "2024",
        title: "Crafted Awards",
        description: "Social Impact"
      },
      {
        year: "2024",
        title: "Duurzaamheidstalent",
        description: "Duurzaamheidstalent van het onderwijs"
      },
      {
        year: "Nu",
        title: "Fern Fashion in Breda",
        description: "Maatwerk, reparatie, vermaak en upcycling voor klanten op locatie"
      }
    ],
    awards: [
      "Crafted Awards voor Social Impact",
      "Duurzaamheidstalent van het onderwijs 2024"
    ]
  } satisfies AboutContent,
  aboutPage: {
    kicker: "Over mij",
    title: "Fern Fashion: vakwerk met karakter",
    description: "Modeontwerp, coupeuse-werk en duurzame keuzes in een persoonlijke aanpak.",
    awardsTitle: "Awards",
    skillsTitle: "Skills & focus",
    timelineKicker: "Timeline",
    timelineTitle: "Van passie naar professioneel atelier",
    timelineDescription: "Belangrijke momenten in opleiding, awards en werkpraktijk."
  } satisfies AboutPageContent,
  servicesPage: {
    kicker: "Diensten",
    title: "Kies je traject",
    description: "Klik op een dienstkaart voor details, prijsinformatie en directe aanvraag.",
    cardButtonLabel: "Bekijk details"
  } satisfies ServicesPageContent,
  serviceDetail: {
    kicker: "Dienst",
    processKicker: "Proces",
    processTitle: "Van visie naar vorm",
    processDescription: "Vijf heldere stappen van intake tot oplevering.",
    processStepPrefix: "Stap",
    pricingKicker: "Prijslijst",
    pricingTitle: "Vermaakwerk tarieven",
    pricingDescription: "Indicatieve prijzen, definitieve prijs na intake.",
    pricingDescriptionLabel: "Omschrijving",
    pricingNotesLabel: "Notities",
    pricingPriceLabel: "Prijs",
    requestButtonLabel: "Vraag dit aan",
    backButtonLabel: "Terug naar diensten"
  } satisfies ServiceDetailContent,
  portfolioPage: {
    kicker: "Portfolio",
    title: "Projecten uit het atelier",
    description: "Filter op categorie en bekijk complete projecten met meerdere foto's.",
    allFilterLabel: "Alles",
    detailRequestLabel: "Vraag iets vergelijkbaars aan",
    detailMoreTitle: "Meer uit het atelier"
  } satisfies PortfolioPageContent,
  social: {
    instagramUrl: "https://instagram.com/atelierfernfashion",
    instagramHandle: "@atelierfernfashion",
    whatsapp: "+31612345678",
    email: "fern.fashion.atelier@gmail.com"
  } satisfies SocialContent,
  contact: {
    emailTo: "fern.fashion.atelier@gmail.com",
    location: "Breda, Netherlands",
    appointmentNote: "Beschikbaar voor afspraken op locatie (niet op het atelier; geen mensen thuis)."
  } satisfies ContactContent,
  contactPage: {
    kicker: "Aanvraag",
    title: "Vertel je idee, dan denk ik mee",
    description: "Kies een dienst, voeg eventueel een foto toe en geef je datumvoorkeur door.",
    contactOptionsTitle: "Contactopties",
    locationTitle: "Locatie"
  } satisfies ContactPageContent,
  contactForm: {
    submitLabel: "Verstuur aanvraag",
    submittingLabel: "Versturen...",
    nameLabel: "Naam",
    namePlaceholder: "Jouw naam",
    emailLabel: "E-mail",
    emailPlaceholder: "you@email.nl",
    phoneLabel: "Telefoon (optioneel)",
    phonePlaceholder: "06...",
    preferredDateLabel: "Datumvoorkeur (optioneel)",
    serviceTypeLabel: "Type aanvraag",
    messageLabel: "Bericht",
    messagePlaceholder: "Vertel kort wat je wilt laten maken of repareren...",
    photoLabel: "Foto upload (optioneel)",
    captchaLabel: "Captcha check",
    captchaPlaceholder: "Vul de captcha-code in"
  } satisfies ContactFormContent,
  contactFeedback: {
    rateLimitMessage: "Te veel aanvragen in korte tijd. Probeer het over een paar minuten opnieuw.",
    invalidInputMessage: "Controleer je invoer.",
    honeypotSuccessMessage: "Dankjewel! Ik kom zo snel mogelijk bij je terug.",
    captchaErrorMessage: "Captcha controle mislukt.",
    photoUploadErrorMessage: "Foto upload mislukt.",
    mailFailureMessage:
      "Aanvraag opgeslagen, maar mail kon niet verzonden worden. Neem ook contact op via WhatsApp of Instagram.",
    successMessage: "Dankjewel! Je aanvraag is verstuurd. Ik neem snel contact met je op."
  } satisfies ContactFeedbackContent,
  portfolioUi: {
    emptyStateText: "Er zijn nog geen portfolio-items beschikbaar.",
    noImageLabel: "Geen afbeelding",
    photoCountSuffix: "foto's"
  } satisfies PortfolioUiContent,
  footer: {
    summaryText: "Custom creations, repair, and upcycles made with love",
    tagline: "Available for custom creations",
    dmText: "DM for commissions",
    locationLine: "Breda, Netherlands",
    appointmentLine: "Afspraken op locatie, niet aan huis"
  } satisfies FooterContent,
  testimonial: {
    quote: "Fern bracht mijn favoriete item weer tot leven met een perfecte fit en afwerking.",
    author: "Klant uit Breda"
  } satisfies TestimonialContent,
  presets: {
    quickActions: ["Broek innemen", "Zoom inkorten", "Rits vervangen"]
  } satisfies PresetContent
};

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function mergeWithDefaults<T>(fallback: T, value: unknown): T {
  if (Array.isArray(fallback)) {
    return (Array.isArray(value) ? value : fallback) as T;
  }

  if (isPlainObject(fallback)) {
    const source = isPlainObject(value) ? value : {};
    const merged = Object.fromEntries(
      Object.entries(fallback).map(([key, fallbackValue]) => [
        key,
        mergeWithDefaults(fallbackValue, source[key])
      ])
    );
    return merged as T;
  }

  if (value === undefined || value === null) {
    return fallback;
  }

  return value as T;
}

async function readSetting<T>(key: string, fallback: T): Promise<T> {
  try {
    const row = await prisma.siteSettings.findUnique({ where: { key } });
    if (!row) {
      return fallback;
    }

    return mergeWithDefaults(fallback, row.value);
  } catch {
    return fallback;
  }
}

export async function getSiteContent() {
  const [
    brand,
    navigation,
    homeHero,
    atelierFocus,
    homeServices,
    homeCta,
    about,
    aboutPage,
    servicesPage,
    serviceDetail,
    portfolioPage,
    social,
    contact,
    contactPage,
    contactForm,
    contactFeedback,
    portfolioUi,
    footer,
    testimonial,
    presets
  ] = await Promise.all([
    readSetting<BrandContent>("site.brand", DEFAULT_SETTINGS.brand),
    readSetting<NavigationContent>("site.navigation", DEFAULT_SETTINGS.navigation),
    readSetting<HomeHeroContent>("home.hero", DEFAULT_SETTINGS.homeHero),
    readSetting<AtelierFocusContent>("home.atelierFocus", DEFAULT_SETTINGS.atelierFocus),
    readSetting<HomeServicesContent>("home.servicesSection", DEFAULT_SETTINGS.homeServices),
    readSetting<HomeCtaContent>("home.ctaStrip", DEFAULT_SETTINGS.homeCta),
    readSetting<AboutContent>("about.content", DEFAULT_SETTINGS.about),
    readSetting<AboutPageContent>("about.page", DEFAULT_SETTINGS.aboutPage),
    readSetting<ServicesPageContent>("services.page", DEFAULT_SETTINGS.servicesPage),
    readSetting<ServiceDetailContent>("services.detail", DEFAULT_SETTINGS.serviceDetail),
    readSetting<PortfolioPageContent>("portfolio.page", DEFAULT_SETTINGS.portfolioPage),
    readSetting<SocialContent>("site.social", DEFAULT_SETTINGS.social),
    readSetting<ContactContent>("site.contact", DEFAULT_SETTINGS.contact),
    readSetting<ContactPageContent>("contact.page", DEFAULT_SETTINGS.contactPage),
    readSetting<ContactFormContent>("contact.form", DEFAULT_SETTINGS.contactForm),
    readSetting<ContactFeedbackContent>("contact.feedback", DEFAULT_SETTINGS.contactFeedback),
    readSetting<PortfolioUiContent>("portfolio.ui", DEFAULT_SETTINGS.portfolioUi),
    readSetting<FooterContent>("site.footer", DEFAULT_SETTINGS.footer),
    readSetting<TestimonialContent>("site.testimonial", DEFAULT_SETTINGS.testimonial),
    readSetting<PresetContent>("contact.presets", DEFAULT_SETTINGS.presets)
  ]);

  return {
    brand,
    navigation,
    homeHero,
    atelierFocus,
    homeServices,
    homeCta,
    about,
    aboutPage,
    servicesPage,
    serviceDetail,
    portfolioPage,
    social,
    contact,
    contactPage,
    contactForm,
    contactFeedback,
    portfolioUi,
    footer,
    testimonial,
    presets
  };
}

export async function setSiteSetting(key: string, value: unknown) {
  await prisma.siteSettings.upsert({
    where: { key },
    update: { value: value as object },
    create: { key, value: value as object }
  });
}
