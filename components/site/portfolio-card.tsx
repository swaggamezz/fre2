import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import type { PortfolioDisplayItem } from "@/lib/portfolio";
import { formatDate } from "@/lib/format";
import type { PortfolioUiContent } from "@/lib/settings";

export default function PortfolioCard({
  item,
  ui
}: {
  item: PortfolioDisplayItem;
  ui: PortfolioUiContent;
}) {
  return (
    <Link
      href={`/portfolio/${item.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-black/5 bg-white shadow-card transition hover:-translate-y-1"
    >
      <div className="relative h-64 overflow-hidden bg-mist">
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.title}
            fill
            className="object-cover transition duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.3em] text-black/30">
            {ui.noImageLabel}
          </div>
        )}
        {item.imageUrls.length > 1 ? (
          <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-brand-dark shadow">
            {item.imageUrls.length} {ui.photoCountSuffix}
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap gap-2">
          {item.categories.slice(0, 2).map((category) => (
            <Badge key={category}>{category}</Badge>
          ))}
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-brand-dark">{item.title}</h3>
          <p className="text-sm text-black/60">{item.caption ?? item.descriptionMd}</p>
        </div>
        <span className="mt-auto text-xs uppercase tracking-[0.3em] text-black/40">
          {formatDate(item.date)}
        </span>
      </div>
    </Link>
  );
}
