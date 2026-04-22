import type { ReactNode } from "react";

import { saveMailSettingsAction, saveSiteContentAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getMailSettingsForAdmin } from "@/lib/mail-settings";
import { getSiteContent } from "@/lib/settings";

async function saveSiteContentFormAction(formData: FormData) {
  "use server";
  await saveSiteContentAction(null, formData);
}

async function saveMailSettingsFormAction(formData: FormData) {
  "use server";
  await saveMailSettingsAction(null, formData);
}

function SectionCard({
  title,
  description,
  children
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-5 rounded-3xl border border-black/5 bg-white p-6 shadow-card">
      <div>
        <h2 className="font-serif text-2xl text-brand-dark">{title}</h2>
        {description ? <p className="mt-1 text-sm text-black/60">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

function TextField({
  id,
  label,
  defaultValue,
  required = true,
  type = "text",
  placeholder
}: {
  id: string;
  label: string;
  defaultValue?: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={id}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
      />
    </div>
  );
}

function TextAreaField({
  id,
  label,
  defaultValue,
  minHeight = "min-h-[120px]",
  required = true,
  hint
}: {
  id: string;
  label: string;
  defaultValue?: string;
  minHeight?: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea id={id} name={id} defaultValue={defaultValue} className={minHeight} required={required} />
      {hint ? <p className="text-xs text-black/50">{hint}</p> : null}
    </div>
  );
}

export default async function AdminContentPage() {
  const [content, mailSettings] = await Promise.all([
    getSiteContent(),
    getMailSettingsForAdmin()
  ]);

  const timelineLines = content.about.timeline
    .map((entry) => `${entry.year} | ${entry.title} | ${entry.description}`)
    .join("\n");

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.3em] text-black/40">Site content</p>
        <h1 className="font-serif text-3xl text-brand-dark">Volledige website beheren</h1>
        <p className="max-w-3xl text-sm text-black/60">
          Alles hieronder wordt in de database opgeslagen. Teksten, labels en vaste stukken
          content blijven dus behouden als je later code of styling aanpast.
        </p>
      </div>

      <form action={saveSiteContentFormAction} className="space-y-8">
        <SectionCard
          title="Merk & navigatie"
          description="Logo-tekst, navigatie en algemene merklabels voor header en footer."
        >
          <div className="grid gap-4 md:grid-cols-3">
            <TextField id="brandName" label="Merknaam" defaultValue={content.brand.name} />
            <TextField id="brandHandle" label="Handle / logo" defaultValue={content.brand.handle} />
            <TextField id="brandRole" label="Rol onder hero" defaultValue={content.brand.role} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField id="headerCtaLabel" label="Header knop label" defaultValue={content.brand.headerCtaLabel} />
            <TextField id="headerCtaHref" label="Header knop link" defaultValue={content.brand.headerCtaHref} />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <TextField
              id="footerNavigationTitle"
              label="Footer navigatie titel"
              defaultValue={content.brand.footerNavigationTitle}
            />
            <TextField
              id="footerContactTitle"
              label="Footer contact titel"
              defaultValue={content.brand.footerContactTitle}
            />
            <TextField
              id="copyrightPrefix"
              label="Copyright prefix"
              defaultValue={content.brand.copyrightPrefix}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-5">
            <TextField id="navHomeLabel" label="Menu: Home" defaultValue={content.navigation.homeLabel} />
            <TextField id="navAboutLabel" label="Menu: Over mij" defaultValue={content.navigation.aboutLabel} />
            <TextField
              id="navServicesLabel"
              label="Menu: Diensten"
              defaultValue={content.navigation.servicesLabel}
            />
            <TextField
              id="navPortfolioLabel"
              label="Menu: Portfolio"
              defaultValue={content.navigation.portfolioLabel}
            />
            <TextField
              id="navContactLabel"
              label="Menu: Contact"
              defaultValue={content.navigation.contactLabel}
            />
          </div>
        </SectionCard>

        <SectionCard title="Home hero" description="Bovenste blok op de homepage.">
          <div className="grid gap-4 md:grid-cols-2">
            <TextField id="heroTitle" label="Hero titel" defaultValue={content.homeHero.title} />
            <TextField id="heroSubtitle" label="Hero subtitel" defaultValue={content.homeHero.subtitle} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="heroPrimaryCtaLabel"
              label="Primaire knop label"
              defaultValue={content.homeHero.ctaPrimaryLabel}
            />
            <TextField
              id="heroPrimaryCtaHref"
              label="Primaire knop link"
              defaultValue={content.homeHero.ctaPrimaryHref}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="heroSecondaryCtaLabel"
              label="Secundaire knop label"
              defaultValue={content.homeHero.ctaSecondaryLabel}
            />
            <TextField
              id="heroSecondaryCtaHref"
              label="Secundaire knop link"
              defaultValue={content.homeHero.ctaSecondaryHref}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField id="extraTagline" label="Extra tagline 1" defaultValue={content.homeHero.extraTagline} />
            <TextField
              id="extraTaglineAlt"
              label="Extra tagline 2"
              defaultValue={content.homeHero.extraTaglineAlt}
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Homepage secties"
          description="Teksten voor atelier focus, dienstensectie en call-to-action op home."
        >
          <div className="grid gap-4 md:grid-cols-3">
            <TextField id="atelierFocusLabel" label="Atelier focus label" defaultValue={content.atelierFocus.label} />
            <TextField id="atelierFocusTitle" label="Atelier focus titel" defaultValue={content.atelierFocus.title} />
            <TextAreaField
              id="atelierFocusBody"
              label="Atelier focus tekst"
              defaultValue={content.atelierFocus.body}
              minHeight="min-h-[100px]"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <TextField id="homeServicesKicker" label="Home diensten kicker" defaultValue={content.homeServices.kicker} />
            <TextField id="homeServicesTitle" label="Home diensten titel" defaultValue={content.homeServices.title} />
            <TextAreaField
              id="homeServicesDescription"
              label="Home diensten tekst"
              defaultValue={content.homeServices.description}
              minHeight="min-h-[100px]"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <TextField id="homeCtaKicker" label="CTA kicker" defaultValue={content.homeCta.kicker} />
            <TextField id="homeCtaTitle" label="CTA titel" defaultValue={content.homeCta.title} />
            <TextAreaField
              id="homeCtaDescription"
              label="CTA tekst"
              defaultValue={content.homeCta.description}
              minHeight="min-h-[100px]"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="homeCtaPrimaryLabel"
              label="CTA primaire knop label"
              defaultValue={content.homeCta.primaryLabel}
            />
            <TextField
              id="homeCtaPrimaryHref"
              label="CTA primaire knop link"
              defaultValue={content.homeCta.primaryHref}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="homeCtaSecondaryLabel"
              label="CTA secundaire knop label"
              defaultValue={content.homeCta.secondaryLabel}
            />
            <TextField
              id="homeCtaSecondaryHref"
              label="CTA secundaire knop link"
              defaultValue={content.homeCta.secondaryHref}
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Over mij pagina"
          description="Pagina-intro, bio, timeline, awards en labels op de over-mij pagina."
        >
          <div className="grid gap-4 md:grid-cols-3">
            <TextField id="aboutPageKicker" label="Kicker" defaultValue={content.aboutPage.kicker} />
            <TextField id="aboutPageTitle" label="Titel" defaultValue={content.aboutPage.title} />
            <TextAreaField
              id="aboutPageDescription"
              label="Intro tekst"
              defaultValue={content.aboutPage.description}
              minHeight="min-h-[100px]"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField id="aboutAwardsTitle" label="Titel awards blok" defaultValue={content.aboutPage.awardsTitle} />
            <TextField id="aboutSkillsTitle" label="Titel skills blok" defaultValue={content.aboutPage.skillsTitle} />
          </div>
          <TextAreaField id="aboutBioMd" label="Over mij bio (markdown)" defaultValue={content.about.bioMd} minHeight="min-h-[220px]" />
          <TextAreaField
            id="awardsText"
            label="Awards (1 per regel)"
            defaultValue={content.about.awards.join("\n")}
            minHeight="min-h-[120px]"
          />
          <div className="grid gap-4 md:grid-cols-3">
            <TextField id="aboutTimelineKicker" label="Timeline kicker" defaultValue={content.aboutPage.timelineKicker} />
            <TextField id="aboutTimelineTitle" label="Timeline titel" defaultValue={content.aboutPage.timelineTitle} />
            <TextAreaField
              id="aboutTimelineDescription"
              label="Timeline tekst"
              defaultValue={content.aboutPage.timelineDescription}
              minHeight="min-h-[100px]"
            />
          </div>
          <TextAreaField
            id="timelineJson"
            label="Timeline regels"
            defaultValue={timelineLines}
            minHeight="min-h-[180px]"
            hint="1 regel per item: jaar | titel | omschrijving"
          />
        </SectionCard>

        <SectionCard
          title="Dienstenpagina & detail"
          description="Teksten voor de diensten-overzichtspagina en de detailpagina's per dienst."
        >
          <div className="grid gap-4 md:grid-cols-3">
            <TextField id="servicesPageKicker" label="Diensten kicker" defaultValue={content.servicesPage.kicker} />
            <TextField id="servicesPageTitle" label="Diensten titel" defaultValue={content.servicesPage.title} />
            <TextAreaField
              id="servicesPageDescription"
              label="Diensten intro"
              defaultValue={content.servicesPage.description}
              minHeight="min-h-[100px]"
            />
          </div>
          <TextField
            id="servicesCardButtonLabel"
            label="Knoplabel dienstkaart"
            defaultValue={content.servicesPage.cardButtonLabel}
          />

          <div className="grid gap-4 md:grid-cols-3">
            <TextField
              id="serviceDetailKicker"
              label="Detail kicker"
              defaultValue={content.serviceDetail.kicker}
            />
            <TextField id="processKicker" label="Proces kicker" defaultValue={content.serviceDetail.processKicker} />
            <TextField id="processTitle" label="Proces titel" defaultValue={content.serviceDetail.processTitle} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextAreaField
              id="processDescription"
              label="Proces tekst"
              defaultValue={content.serviceDetail.processDescription}
              minHeight="min-h-[100px]"
            />
            <TextField
              id="processStepPrefix"
              label="Proces stap prefix"
              defaultValue={content.serviceDetail.processStepPrefix}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <TextField id="pricingKicker" label="Prijslijst kicker" defaultValue={content.serviceDetail.pricingKicker} />
            <TextField id="pricingTitle" label="Prijslijst titel" defaultValue={content.serviceDetail.pricingTitle} />
            <TextAreaField
              id="pricingDescription"
              label="Prijslijst tekst"
              defaultValue={content.serviceDetail.pricingDescription}
              minHeight="min-h-[100px]"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <TextField
              id="pricingDescriptionLabel"
              label="Kolomtitel omschrijving"
              defaultValue={content.serviceDetail.pricingDescriptionLabel}
            />
            <TextField
              id="pricingNotesLabel"
              label="Kolomtitel notities"
              defaultValue={content.serviceDetail.pricingNotesLabel}
            />
            <TextField
              id="pricingPriceLabel"
              label="Kolomtitel prijs"
              defaultValue={content.serviceDetail.pricingPriceLabel}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="requestButtonLabel"
              label="Aanvraag knop detail"
              defaultValue={content.serviceDetail.requestButtonLabel}
            />
            <TextField
              id="backButtonLabel"
              label="Terug knop detail"
              defaultValue={content.serviceDetail.backButtonLabel}
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Portfolio & contactpagina"
          description="Titels, filterlabels en vaste teksten voor portfolio en contact."
        >
          <div className="grid gap-4 md:grid-cols-3">
            <TextField id="portfolioPageKicker" label="Portfolio kicker" defaultValue={content.portfolioPage.kicker} />
            <TextField id="portfolioPageTitle" label="Portfolio titel" defaultValue={content.portfolioPage.title} />
            <TextAreaField
              id="portfolioPageDescription"
              label="Portfolio intro"
              defaultValue={content.portfolioPage.description}
              minHeight="min-h-[100px]"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <TextField
              id="portfolioAllFilterLabel"
              label="Filterlabel voor alles"
              defaultValue={content.portfolioPage.allFilterLabel}
            />
            <TextField
              id="portfolioDetailRequestLabel"
              label="Detail CTA label"
              defaultValue={content.portfolioPage.detailRequestLabel}
            />
            <TextField
              id="portfolioDetailMoreTitle"
              label="Titel 'meer uit atelier'"
              defaultValue={content.portfolioPage.detailMoreTitle}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <TextField
              id="portfolioEmptyStateText"
              label="Portfolio leegmelding"
              defaultValue={content.portfolioUi.emptyStateText}
            />
            <TextField
              id="portfolioNoImageLabel"
              label="Portfolio zonder afbeelding"
              defaultValue={content.portfolioUi.noImageLabel}
            />
            <TextField
              id="portfolioPhotoCountSuffix"
              label="Portfolio foto teller suffix"
              defaultValue={content.portfolioUi.photoCountSuffix}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <TextField id="contactPageKicker" label="Contact kicker" defaultValue={content.contactPage.kicker} />
            <TextField id="contactPageTitle" label="Contact titel" defaultValue={content.contactPage.title} />
            <TextAreaField
              id="contactPageDescription"
              label="Contact intro"
              defaultValue={content.contactPage.description}
              minHeight="min-h-[100px]"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="contactOptionsTitle"
              label="Titel contactopties"
              defaultValue={content.contactPage.contactOptionsTitle}
            />
            <TextField
              id="contactLocationTitle"
              label="Titel locatie"
              defaultValue={content.contactPage.locationTitle}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <TextField
              id="contactSubmitLabel"
              label="Formulier knop label"
              defaultValue={content.contactForm.submitLabel}
            />
            <TextField
              id="contactSubmittingLabel"
              label="Formulier knop tijdens versturen"
              defaultValue={content.contactForm.submittingLabel}
            />
            <TextField
              id="contactServiceTypeLabel"
              label="Label type aanvraag"
              defaultValue={content.contactForm.serviceTypeLabel}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="contactNameLabel"
              label="Label naam"
              defaultValue={content.contactForm.nameLabel}
            />
            <TextField
              id="contactNamePlaceholder"
              label="Placeholder naam"
              defaultValue={content.contactForm.namePlaceholder}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="contactEmailLabel"
              label="Label e-mail"
              defaultValue={content.contactForm.emailLabel}
            />
            <TextField
              id="contactEmailPlaceholder"
              label="Placeholder e-mail"
              defaultValue={content.contactForm.emailPlaceholder}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="contactPhoneLabel"
              label="Label telefoon"
              defaultValue={content.contactForm.phoneLabel}
            />
            <TextField
              id="contactPhonePlaceholder"
              label="Placeholder telefoon"
              defaultValue={content.contactForm.phonePlaceholder}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="contactPreferredDateLabel"
              label="Label datumvoorkeur"
              defaultValue={content.contactForm.preferredDateLabel}
            />
            <TextField
              id="contactPhotoLabel"
              label="Label foto upload"
              defaultValue={content.contactForm.photoLabel}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="contactMessageLabel"
              label="Label bericht"
              defaultValue={content.contactForm.messageLabel}
            />
            <TextField
              id="contactMessagePlaceholder"
              label="Placeholder bericht"
              defaultValue={content.contactForm.messagePlaceholder}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="contactCaptchaLabel"
              label="Label captcha"
              defaultValue={content.contactForm.captchaLabel}
            />
            <TextField
              id="contactCaptchaPlaceholder"
              label="Placeholder captcha"
              defaultValue={content.contactForm.captchaPlaceholder}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="contactSuccessMessage"
              label="Succesmelding formulier"
              defaultValue={content.contactFeedback.successMessage}
            />
            <TextField
              id="contactMailFailureMessage"
              label="Melding bij mailfout"
              defaultValue={content.contactFeedback.mailFailureMessage}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="contactRateLimitMessage"
              label="Melding te veel aanvragen"
              defaultValue={content.contactFeedback.rateLimitMessage}
            />
            <TextField
              id="contactInvalidInputMessage"
              label="Melding ongeldige invoer"
              defaultValue={content.contactFeedback.invalidInputMessage}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <TextField
              id="contactHoneypotSuccessMessage"
              label="Bot fallback melding"
              defaultValue={content.contactFeedback.honeypotSuccessMessage}
            />
            <TextField
              id="contactCaptchaErrorMessage"
              label="Captcha foutmelding"
              defaultValue={content.contactFeedback.captchaErrorMessage}
            />
            <TextField
              id="contactPhotoUploadErrorMessage"
              label="Foto upload foutmelding"
              defaultValue={content.contactFeedback.photoUploadErrorMessage}
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Footer, socials & contactdetails"
          description="Teksten onderaan de site, social links en quick actions voor het formulier."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <TextAreaField
              id="testimonialQuote"
              label="Quote / testimonial"
              defaultValue={content.testimonial.quote}
              minHeight="min-h-[100px]"
            />
            <TextField
              id="testimonialAuthor"
              label="Auteur testimonial"
              defaultValue={content.testimonial.author}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="footerSummaryText"
              label="Footer samenvatting"
              defaultValue={content.footer.summaryText}
            />
            <TextField id="footerTagline" label="Footer tagline" defaultValue={content.footer.tagline} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField id="footerDmText" label="Footer DM tekst" defaultValue={content.footer.dmText} />
            <TextField
              id="footerLocationLine"
              label="Footer locatie regel"
              defaultValue={content.footer.locationLine}
            />
          </div>
          <TextField
            id="footerAppointmentLine"
            label="Footer afspraak regel"
            defaultValue={content.footer.appointmentLine}
          />

          <div className="grid gap-4 md:grid-cols-2">
            <TextField id="instagramUrl" label="Instagram URL" defaultValue={content.social.instagramUrl} />
            <TextField
              id="instagramHandle"
              label="Instagram handle"
              defaultValue={content.social.instagramHandle}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField id="whatsapp" label="WhatsApp nummer" defaultValue={content.social.whatsapp} />
            <TextField
              id="publicEmail"
              label="Publieke e-mail"
              type="email"
              defaultValue={content.social.email}
            />
          </div>

          <input type="hidden" name="emailTo" value={content.contact.emailTo} />

          <div className="grid gap-4 md:grid-cols-2">
            <TextField id="location" label="Locatie" defaultValue={content.contact.location} />
            <TextAreaField
              id="appointmentNote"
              label="Afspraken tekst"
              defaultValue={content.contact.appointmentNote}
              minHeight="min-h-[100px]"
            />
          </div>

          <TextAreaField
            id="quickActionsText"
            label="Quick actions voor contactformulier"
            defaultValue={content.presets.quickActions.join("\n")}
            minHeight="min-h-[120px]"
            hint="1 regel per quick action, bijvoorbeeld: Broek innemen"
          />
        </SectionCard>

        <div className="flex justify-end">
          <Button type="submit" size="lg">
            Alle site content opslaan
          </Button>
        </div>
      </form>

      <form action={saveMailSettingsFormAction} className="space-y-4 rounded-3xl border border-black/5 bg-white p-6 shadow-card">
        <div>
          <h2 className="font-serif text-2xl text-brand-dark">Mail instellingen</h2>
          <p className="mt-1 text-sm text-black/60">
            Contactformulier en klantupdates gebruiken deze instellingen. Wachtwoord blijft bewaard
            als je het veld leeg laat.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="mailProvider">Provider</Label>
            <select
              id="mailProvider"
              name="mailProvider"
              defaultValue={mailSettings.provider}
              className="flex h-11 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm text-black shadow-sm transition focus:border-brand focus:outline-none"
            >
              <option value="auto">Auto (eerst Resend, anders SMTP)</option>
              <option value="smtp">SMTP</option>
              <option value="resend">Resend</option>
            </select>
          </div>
          <TextField id="emailTo" label="Naar (ontvanger)" type="email" defaultValue={mailSettings.emailTo} />
        </div>

        <TextField
          id="emailFrom"
          label="Van (afzender)"
          defaultValue={mailSettings.emailFrom}
          placeholder="Fern Fashion <noreply@atelierfernfashion.nl>"
        />

        <div className="grid gap-4 md:grid-cols-2">
          <TextField id="smtpHost" label="SMTP host" defaultValue={mailSettings.smtpHost} />
          <TextField id="smtpPort" label="SMTP poort" type="number" defaultValue={String(mailSettings.smtpPort)} />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <TextField id="smtpUser" label="SMTP gebruiker" defaultValue={mailSettings.smtpUser} required={false} />
          <div className="space-y-2">
            <Label htmlFor="smtpPass">SMTP wachtwoord</Label>
            <Input id="smtpPass" name="smtpPass" type="password" autoComplete="new-password" />
            <p className="text-xs text-black/50">
              {mailSettings.smtpPassConfigured
                ? "Er staat al een wachtwoord opgeslagen. Laat leeg om het te behouden."
                : "Nog geen wachtwoord opgeslagen."}
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-black/70">
          <input
            type="checkbox"
            name="clearSmtpPass"
            value="true"
            className="h-4 w-4 rounded border border-black/20 text-brand focus:ring-brand"
          />
          Verwijder opgeslagen SMTP wachtwoord
        </label>

        <div className="flex justify-end">
          <Button type="submit">Mail instellingen opslaan</Button>
        </div>
      </form>
    </div>
  );
}
