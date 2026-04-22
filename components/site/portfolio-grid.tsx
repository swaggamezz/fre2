import PortfolioCard from "@/components/site/portfolio-card";
import type { PortfolioDisplayItem } from "@/lib/portfolio";
import type { PortfolioUiContent } from "@/lib/settings";

export default function PortfolioGrid({
  items,
  ui
}: {
  items: PortfolioDisplayItem[];
  ui: PortfolioUiContent;
}) {
  if (!items.length) {
    return (
      <div className="rounded-3xl border border-dashed border-black/10 bg-white/60 p-10 text-center text-sm text-black/50">
        {ui.emptyStateText}
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <PortfolioCard key={item.slug} item={item} ui={ui} />
      ))}
    </div>
  );
}
