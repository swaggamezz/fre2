import Link from "next/link";
import { Instagram, Mail, MessageCircle } from "lucide-react";

import AdminLock from "@/components/site/admin-lock";
import { Button } from "@/components/ui/button";
import { mainNavRoutes } from "@/lib/brand";
import { getSiteContent } from "@/lib/settings";

export default async function Header() {
  const content = await getSiteContent();

  return (
    <header className="border-b border-black/5 bg-white/80 backdrop-blur">
      <div className="container flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="group flex items-baseline gap-2">
            <span className="font-serif text-2xl text-brand-dark">{content.brand.handle}</span>
            <span className="text-xs uppercase tracking-[0.3em] text-black/40">{content.brand.name}</span>
          </Link>
        </div>

        <nav className="flex flex-wrap gap-3 text-sm font-medium text-black/70 md:justify-center">
          {mainNavRoutes.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3 py-1 transition hover:bg-accent/70 hover:text-brand-dark"
            >
              {content.navigation[link.labelKey]}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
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
            <AdminLock />
          </div>
          <Button asChild size="sm">
            <Link href={content.brand.headerCtaHref}>{content.brand.headerCtaLabel}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
