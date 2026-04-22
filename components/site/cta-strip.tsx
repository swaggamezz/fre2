import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function CtaStrip({
  kicker,
  title,
  description,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref
}: {
  kicker: string;
  title: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
}) {
  return (
    <div className="flex flex-col gap-6 rounded-3xl border border-brand/10 bg-accent/50 p-8 md:flex-row md:items-center md:justify-between">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.3em] text-black/40">{kicker}</p>
        <h3 className="text-2xl font-semibold text-brand-dark">{title}</h3>
        <p className="text-sm text-black/60">{description}</p>
      </div>
      <div className="flex gap-3">
        <Button asChild>
          <Link href={primaryHref}>{primaryLabel}</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={secondaryHref}>{secondaryLabel}</Link>
        </Button>
      </div>
    </div>
  );
}
