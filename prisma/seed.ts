import fs from "fs/promises";
import path from "path";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type PortfolioSeed = {
  slug?: string;
  title: string;
  caption?: string;
  description?: string;
  tags?: string[];
  imageUrl?: string;
  imageUrls?: string[];
  featured?: boolean;
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const contentDir = path.join(process.cwd(), "content");

const readJson = async <T,>(fileName: string): Promise<T | null> => {
  try {
    const data = await fs.readFile(path.join(contentDir, fileName), "utf8");
    return JSON.parse(data) as T;
  } catch {
    return null;
  }
};

const mapPortfolioCategories = (tags: string[] = []): string[] => {
  const normalized = tags.map((tag) => tag.toLowerCase());
  const categories = new Set<string>();

  if (normalized.some((tag) => ["event", "events"].includes(tag))) categories.add("Events");
  if (normalized.some((tag) => ["kostuum", "costume"].includes(tag))) categories.add("Kostuums");
  if (normalized.some((tag) => ["maatwerk", "custom kleding", "atelier"].includes(tag))) {
    categories.add("Maatkleding");
  }
  if (normalized.some((tag) => ["reparatie", "repair", "vermaak"].includes(tag))) {
    categories.add("Reparaties");
  }
  if (normalized.some((tag) => ["school", "schoolproject"].includes(tag))) {
    categories.add("Schoolprojecten");
  }
  if (normalized.some((tag) => ["upcycle", "upcycling"].includes(tag))) {
    categories.add("Upcycles");
  }
  if (normalized.some((tag) => ["workshop", "lessen", "naailessen"].includes(tag))) {
    categories.add("Workshops");
  }

  if (!categories.size) {
    categories.add("Maatkleding");
  }

  return Array.from(categories);
};

const ensureSetting = async (key: string, value: unknown) => {
  const existing = await prisma.siteSettings.findUnique({
    where: { key },
    select: { key: true }
  });

  if (existing) {
    return;
  }

  await prisma.siteSettings.create({
    data: { key, value: value as object }
  });
};

async function seedSettings() {
  await ensureSetting("site.brand", {
    name: "Fern Fashion",
    handle: "atelierfernfashion",
    role: "Modeontwerpster & coupeuse",
    headerCtaLabel: "Verstuur aanvraag",
    headerCtaHref: "/contact",
    footerNavigationTitle: "Navigatie",
    footerContactTitle: "Contact",
    copyrightPrefix: "(c)"
  });

  await ensureSetting("site.navigation", {
    homeLabel: "Home",
    aboutLabel: "Over mij",
    servicesLabel: "Diensten",
    portfolioLabel: "Portfolio",
    contactLabel: "Contact"
  });

  await ensureSetting("home.hero", {
    title: "atelierfernfashion",
    subtitle: "Custom creations, repair, and upcycles made with love",
    ctaPrimaryLabel: "Bekijk portfolio",
    ctaPrimaryHref: "/portfolio",
    ctaSecondaryLabel: "Verstuur aanvraag",
    ctaSecondaryHref: "/contact",
    extraTagline: "Available for custom creations",
    extraTaglineAlt: "DM for commissions"
  });

  await ensureSetting("home.servicesSection", {
    kicker: "Diensten",
    title: "Maatwerk, reparatie en creatieve begeleiding",
    description:
      "Klik op een dienst voor details, proces en aanvraagopties. Alles is afgestemd op jouw project."
  });

  await ensureSetting("home.ctaStrip", {
    kicker: "Ready to create?",
    title: "Available for custom creations",
    description: "DM for commissions",
    primaryLabel: "Verstuur aanvraag",
    primaryHref: "/contact",
    secondaryLabel: "Bekijk diensten",
    secondaryHref: "/diensten"
  });

  await ensureSetting("home.atelierFocus", {
    label: "Atelier focus",
    title: "Fun fashion meets editorial.",
    body: "Ik ben Fern, modeontwerpster en coupeuse gevestigd in Breda. Ik combineer vakkennis met creatieve ontwerpen/oplossingen en duurzame keuzes."
  });

  await ensureSetting("about.content", {
    bioMd: [
      "Ik ben Fern, modeontwerpster en coupeuse gevestigd in Breda. Ik combineer vakkennis met creatieve ontwerpen/oplossingen en duurzame keuzes.",
      "Sinds kleins af aan heb ik een interesse gehad in de mode, en op mijn 10e had ik mijn eerste paspop. Vanaf dat moment ben ik blijven leren en maken.",
      "In 2021 rondde ik Fashion Tailor niveau 4 af aan het Summa College in Eindhoven. Mijn focus ligt op stoffen, pasvormen, stofbewerkingen en duurzaamheid.",
      "Ik won Crafted Awards voor Social Impact en werd uitgeroepen tot Duurzaamheidstalent van het onderwijs 2024.",
      "Met mijn diploma op zak vertaal ik klantideeen naar unieke kledingstukken. Vermaak, reparatie en upcycling zijn net zo belangrijk in mijn atelierpraktijk."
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
        description: "Prijs voor Social Impact"
      },
      {
        year: "2024",
        title: "Duurzaamheidstalent",
        description: "Duurzaamheidstalent van het onderwijs"
      },
      {
        year: "Nu",
        title: "Fern Fashion in Breda",
        description: "Klantenideeen vertalen naar unieke kleding, met focus op reparatie en upcycling"
      }
    ],
    awards: [
      "Crafted Awards voor Social Impact",
      "Duurzaamheidstalent van het onderwijs 2024"
    ]
  });

  await ensureSetting("about.page", {
    kicker: "Over mij",
    title: "Fern Fashion: vakwerk met karakter",
    description: "Modeontwerp, coupeuse-werk en duurzame keuzes in een persoonlijke aanpak.",
    awardsTitle: "Awards",
    skillsTitle: "Skills & focus",
    timelineKicker: "Timeline",
    timelineTitle: "Van passie naar professioneel atelier",
    timelineDescription: "Belangrijke momenten in opleiding, awards en werkpraktijk."
  });

  await ensureSetting("services.page", {
    kicker: "Diensten",
    title: "Kies je traject",
    description: "Klik op een dienstkaart voor details, prijsinformatie en directe aanvraag.",
    cardButtonLabel: "Bekijk details"
  });

  await ensureSetting("services.detail", {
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
  });

  await ensureSetting("portfolio.page", {
    kicker: "Portfolio",
    title: "Projecten uit het atelier",
    description: "Filter op categorie en bekijk complete projecten met meerdere foto's.",
    allFilterLabel: "Alles",
    detailRequestLabel: "Vraag iets vergelijkbaars aan",
    detailMoreTitle: "Meer uit het atelier"
  });

  await ensureSetting("site.social", {
    instagramUrl: "https://instagram.com/atelierfernfashion",
    instagramHandle: "@atelierfernfashion",
    whatsapp: "+31612345678",
    email: "fern.fashion.atelier@gmail.com"
  });

  await ensureSetting("site.contact", {
    emailTo: "fern.fashion.atelier@gmail.com",
    location: "Breda, Netherlands",
    appointmentNote: "Beschikbaar voor afspraken op locatie (niet op het atelier; geen mensen thuis)."
  });

  await ensureSetting("contact.page", {
    kicker: "Aanvraag",
    title: "Vertel je idee, dan denk ik mee",
    description: "Kies een dienst, voeg eventueel een foto toe en geef je datumvoorkeur door.",
    contactOptionsTitle: "Contactopties",
    locationTitle: "Locatie"
  });

  await ensureSetting("contact.form", {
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
  });

  await ensureSetting("contact.feedback", {
    rateLimitMessage: "Te veel aanvragen in korte tijd. Probeer het over een paar minuten opnieuw.",
    invalidInputMessage: "Controleer je invoer.",
    honeypotSuccessMessage: "Dankjewel! Ik kom zo snel mogelijk bij je terug.",
    captchaErrorMessage: "Captcha controle mislukt.",
    photoUploadErrorMessage: "Foto upload mislukt.",
    mailFailureMessage:
      "Aanvraag opgeslagen, maar mail kon niet verzonden worden. Neem ook contact op via WhatsApp of Instagram.",
    successMessage: "Dankjewel! Je aanvraag is verstuurd. Ik neem snel contact met je op."
  });

  await ensureSetting("portfolio.ui", {
    emptyStateText: "Er zijn nog geen portfolio-items beschikbaar.",
    noImageLabel: "Geen afbeelding",
    photoCountSuffix: "foto's"
  });

  await ensureSetting("site.footer", {
    summaryText: "Custom creations, repair, and upcycles made with love",
    tagline: "Available for custom creations",
    dmText: "DM for commissions",
    locationLine: "Breda, Netherlands",
    appointmentLine: "Afspraken op locatie, niet aan huis"
  });

  await ensureSetting("site.testimonial", {
    quote: "Fern bracht mijn favoriete item weer tot leven met een perfecte fit en afwerking.",
    author: "Klant uit Breda"
  });

  await ensureSetting("contact.presets", {
    quickActions: [
      "Broek innemen",
      "Zoom inkorten",
      "Rits vervangen",
      "Maatwerk jurk",
      "Creatieve reparatie"
    ]
  });
}

async function seedServices() {
  const services = [
    {
      slug: "maatwerk",
      title: "Maatwerk",
      intro: "Unieke kledingstukken op maat, inclusief pasvormadvies en doorpassen.",
      bodyMd:
        "Van eerste idee tot afgewerkt item: we vertalen jouw visie naar een uniek kledingstuk met professionele afwerking.",
      category: "Maatwerk",
      showOnHome: true,
      orderIndex: 0
    },
    {
      slug: "reparaties",
      title: "Reparaties",
      intro: "Technische en creatieve reparaties voor kleding met emotionele of praktische waarde.",
      bodyMd:
        "Ik herstel slijtage, scheuren en defecten met aandacht voor detail, zodat jouw kledingstuk langer meegaat.",
      category: "Reparaties",
      showOnHome: true,
      orderIndex: 1
    },
    {
      slug: "vermaak",
      title: "Vermaak",
      intro: "Aanpassingen voor een betere fit, zoals innemen, uitleggen en inkorten.",
      bodyMd:
        "Gericht vermaakwerk voor dagelijks comfort en een strakkere pasvorm. Op deze pagina vind je de actuele prijslijst.",
      category: "Vermaak",
      showOnHome: true,
      orderIndex: 2
    },
    {
      slug: "upcycles",
      title: "Upcycles",
      intro: "Bestaande stukken krijgen een nieuw ontwerp met duurzame keuzes.",
      bodyMd:
        "Upcycling combineert duurzaamheid en creativiteit. We bouwen bestaande kleding om tot iets nieuws en persoonlijks.",
      category: "Upcycles",
      showOnHome: true,
      orderIndex: 3
    },
    {
      slug: "naailessen",
      title: "Naailessen",
      intro: "Begeleide prive naailessen afgestemd op jouw niveau en doelen.",
      bodyMd:
        "Van basisvaardigheden tot technieken voor gevorderden. Je leert met concrete projecten en persoonlijke begeleiding.",
      category: "Naailessen",
      showOnHome: false,
      orderIndex: 4
    },
    {
      slug: "workshops",
      title: "Workshops",
      intro: "Interactieve sessies rondom naaien, patroontekenen en afwerking.",
      bodyMd:
        "Workshops voor groepen en events, met een praktisch programma en duidelijke stappen.",
      category: "Workshops",
      showOnHome: true,
      orderIndex: 5
    }
  ];

  for (const service of services) {
    const existing = await prisma.service.findUnique({
      where: { slug: service.slug },
      select: { id: true }
    });

    if (!existing) {
      await prisma.service.create({
        data: service
      });
    }
  }

  const maatwerk = await prisma.service.findUnique({ where: { slug: "maatwerk" } });
  if (maatwerk) {
    const stepCount = await prisma.serviceStep.count({
      where: { serviceId: maatwerk.id }
    });

    if (stepCount === 0) {
      await prisma.serviceStep.createMany({
        data: [
          { serviceId: maatwerk.id, title: "Kennismaken", body: "We bespreken jouw stijl, wensen en gebruiksmoment.", orderIndex: 0 },
          { serviceId: maatwerk.id, title: "Ontwerp", body: "Schetsen, materiaalkeuze en technische vertaling naar patroon.", orderIndex: 1 },
          { serviceId: maatwerk.id, title: "Constructie", body: "Eerste opbouw en voorbereiding van de pasronde.", orderIndex: 2 },
          { serviceId: maatwerk.id, title: "Doorpassen", body: "We finetunen pasvorm, lengte en details op jouw lichaam.", orderIndex: 3 },
          { serviceId: maatwerk.id, title: "Oplevering", body: "Afgewerkt kledingstuk met onderhoudsadvies en stylingtips.", orderIndex: 4 }
        ]
      });
    }
  }
}

async function seedPrices() {
  const existingGroup = await prisma.priceGroup.findUnique({
    where: { name: "Pantalons/Broeken" }
  });

  const group =
    existingGroup ??
    (await prisma.priceGroup.create({
      data: { name: "Pantalons/Broeken", orderIndex: 0 }
    }));

  const itemCount = await prisma.priceItem.count({
    where: { groupId: group.id }
  });

  if (itemCount > 0) {
    return;
  }

  const entries: Array<{ description: string; price: number }> = [
    { description: "Inkorten/uitleggen zoom (voering/originele zoom)", price: 12 },
    { description: "Inkorten/uitleggen met split (voering/originele zoom)", price: 16 },
    { description: "Inkorten/uitleggen met stootband (voering/originele zoom)", price: 15 },
    { description: "Inkorten/uitleggen met terugslag (voering/originele zoom)", price: 15 },
    { description: "Broek afslanken 2 naden", price: 15 },
    { description: "Broek afslanken 4 naden", price: 25 },
    { description: "Broekzakken dichtmaken en verwijderen", price: 12 },
    { description: "Knoop/haak/drukker vastzetten", price: 3 },
    { description: "Nieuwe blinde rits inzetten", price: 15 },
    { description: "Elastiek vervangen taille", price: 10 },
    { description: "Coupenaden innemen met band", price: 12 },
    { description: "Taille innemen 1 naad", price: 10 },
    { description: "Taille innemen meer dan 1 naad", price: 15 },
    { description: "Bassin innemen/uitleggen", price: 12 },
    { description: "Spie in taille", price: 15 },
    { description: "Kleine reparaties", price: 4 }
  ];

  await prisma.priceItem.createMany({
    data: entries.map((item, index) => ({
      groupId: group.id,
      description: item.description,
      priceCents: Math.round(item.price * 100),
      orderIndex: index,
      active: true
    }))
  });
}

async function seedPortfolio() {
  const items = (await readJson<PortfolioSeed[]>("portfolio.json")) ?? [];
  for (const [index, item] of items.entries()) {
    const slug = slugify(item.slug ?? item.title);
    const imageUrls = Array.from(new Set([...(item.imageUrls ?? []), ...(item.imageUrl ? [item.imageUrl] : [])]));

    const existing = await prisma.portfolioItem.findUnique({
      where: { slug },
      select: { id: true }
    });

    if (existing) {
      continue;
    }

    const portfolio = await prisma.portfolioItem.create({
      data: {
        slug,
        title: item.title,
        caption: item.caption,
        descriptionMd: item.description ?? "",
        categories: mapPortfolioCategories(item.tags),
        tags: item.tags ?? [],
        featured: item.featured ?? false,
        date: new Date(Date.now() - index * 1000 * 60 * 60 * 24)
      }
    });

    if (imageUrls.length) {
      await prisma.portfolioImage.createMany({
        data: imageUrls.map((url, imageIndex) => ({
          itemId: portfolio.id,
          url,
          alt: `${item.title} ${imageIndex + 1}`,
          orderIndex: imageIndex
        }))
      });
    }
  }
}

async function main() {
  await seedSettings();
  await seedServices();
  await seedPrices();
  await seedPortfolio();
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
