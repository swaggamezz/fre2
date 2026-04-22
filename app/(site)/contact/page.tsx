import { Instagram, Mail, MessageCircle } from "lucide-react";

import ContactForm from "@/components/site/contact-form";
import SectionHeading from "@/components/site/section-heading";
import { featureFlags } from "@/lib/flags";
import { getServices } from "@/lib/services";
import { getSiteContent } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function ContactPage({
  searchParams
}: {
  searchParams?: { service?: string };
}) {
  const [siteContent, services] = await Promise.all([getSiteContent(), getServices()]);

  const defaultService =
    typeof searchParams?.service === "string" ? searchParams.service : services[0]?.title;

  return (
    <div className="container space-y-16 py-16">
      <SectionHeading
        kicker={siteContent.contactPage.kicker}
        title={siteContent.contactPage.title}
        description={siteContent.contactPage.description}
      />

      <div className="grid gap-10 md:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-brand/10 bg-white p-8 shadow-card">
          <ContactForm
            serviceOptions={services.map((service) => service.title)}
            defaultServiceType={defaultService}
            quickActions={siteContent.presets.quickActions}
            captchaEnabled={featureFlags.captchaEnabled}
            ui={siteContent.contactForm}
          />
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-black/5 bg-white p-6 shadow-card">
            <p className="text-xs uppercase tracking-[0.3em] text-black/40">{siteContent.contactPage.contactOptionsTitle}</p>
            <div className="mt-4 space-y-3 text-sm text-black/60">
              <a
                className="flex items-center gap-2 hover:text-brand-dark"
                href={`https://wa.me/${siteContent.social.whatsapp.replace(/\D/g, "")}`}
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
              <a
                className="flex items-center gap-2 hover:text-brand-dark"
                href={`mailto:${siteContent.social.email}`}
              >
                <Mail className="h-4 w-4" /> {siteContent.social.email}
              </a>
              <a
                className="flex items-center gap-2 hover:text-brand-dark"
                href={siteContent.social.instagramUrl}
              >
                <Instagram className="h-4 w-4" /> {siteContent.social.instagramHandle}
              </a>
            </div>
          </div>

          <div className="rounded-3xl border border-black/5 bg-white p-6 shadow-card">
            <p className="text-xs uppercase tracking-[0.3em] text-black/40">{siteContent.contactPage.locationTitle}</p>
            <p className="mt-3 text-sm text-black/60">{siteContent.contact.location}</p>
            <p className="mt-2 text-sm text-black/60">{siteContent.contact.appointmentNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
