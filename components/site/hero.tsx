import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { AtelierFocusContent, BrandContent, HomeHeroContent } from "@/lib/settings";

type HeroProps = {
  hero: HomeHeroContent;
  focus: AtelierFocusContent;
  brand: BrandContent;
  location: string;
};

export default function Hero({ hero, focus, brand, location }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-white">
      <div className="absolute -right-40 top-20 h-72 w-72 rounded-full bg-accent/70 blur-3xl" />
      <div className="absolute -left-32 bottom-0 h-64 w-64 rounded-full bg-brand/10 blur-3xl" />
      <div className="container relative grid gap-10 py-20 md:grid-cols-[1.1fr_0.9fr] md:items-center">
        <div className="animate-fade-up space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-accent/40 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-brand-dark">
            {location}
          </div>
          <h1 className="text-balance font-serif text-4xl text-brand-dark md:text-6xl">{hero.title}</h1>
          <p className="text-lg text-black/70 md:text-xl">{hero.subtitle}</p>
          <p className="text-sm uppercase tracking-[0.3em] text-black/40">{brand.role}</p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href={hero.ctaPrimaryHref}>{hero.ctaPrimaryLabel}</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href={hero.ctaSecondaryHref}>{hero.ctaSecondaryLabel}</Link>
            </Button>
          </div>
          <div className="text-xs uppercase tracking-[0.3em] text-black/40">
            {hero.extraTagline} - {hero.extraTaglineAlt}
          </div>
        </div>

        <div className="animate-fade-up rounded-3xl border border-brand/10 bg-mist p-8 shadow-soft">
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.3em] text-black/40">{focus.label}</p>
            <h2 className="font-serif text-2xl text-brand-dark md:text-3xl">{focus.title}</h2>
            <p className="text-sm text-black/60">{focus.body}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
