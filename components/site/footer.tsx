import Link from "next/link";
import { Instagram, Mail, MessageCircle } from "lucide-react";

import { mainNavRoutes } from "@/lib/brand";
import { getSiteContent } from "@/lib/settings";

export default async function Footer() {
  const content = await getSiteContent();

  return (
    <footer className="border-t border-black/5 bg-white/85">
      <div className="container grid gap-10 py-12 md:grid-cols-[1.2fr_1fr_1fr]">
        <div className="space-y-4">
          <p className="font-serif text-2xl text-brand-dark">{content.brand.handle}</p>
          <p className="text-sm text-black/60">{content.footer.summaryText}</p>
          <p className="text-sm text-black/60">{content.footer.locationLine}</p>
          <div className="flex items-center gap-2">
            <a
              href={`https://wa.me/${content.social.whatsapp.replace(/\D/g, "")}`}
              aria-label="WhatsApp"
              className="rounded-full border border-black/10 p-2 text-brand-dark transition hover:bg-accent"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${content.social.email}`}
              aria-label="E-mail"
              className="rounded-full border border-black/10 p-2 text-brand-dark transition hover:bg-accent"
            >
              <Mail className="h-4 w-4" />
            </a>
            <a
              href={content.social.instagramUrl}
              aria-label="Instagram"
              className="rounded-full border border-black/10 p-2 text-brand-dark transition hover:bg-accent"
            >
              <Instagram className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.3em] text-black/40">{content.brand.footerNavigationTitle}</p>
          <div className="flex flex-col gap-2 text-sm">
            {mainNavRoutes.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-brand-dark">
                {content.navigation[link.labelKey]}
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.3em] text-black/40">{content.brand.footerContactTitle}</p>
          <p className="text-sm text-black/60">{content.footer.tagline}</p>
          <p className="text-sm text-black/60">{content.footer.dmText}</p>
          <p className="text-sm text-black/60">{content.footer.appointmentLine}</p>
        </div>
      </div>
      <div className="border-t border-black/5 py-4 text-center text-xs text-black/40">
        {content.brand.copyrightPrefix} {new Date().getFullYear()} {content.brand.name} - {content.contact.location}
      </div>
    </footer>
  );
}
