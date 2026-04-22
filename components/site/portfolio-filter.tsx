"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import PortfolioGrid from "@/components/site/portfolio-grid";
import { Badge } from "@/components/ui/badge";
import type { PortfolioDisplayItem } from "@/lib/portfolio";
import type { PortfolioUiContent } from "@/lib/settings";

export default function PortfolioFilter({
  items,
  categories,
  allLabel,
  ui
}: {
  items: PortfolioDisplayItem[];
  categories: string[];
  allLabel: string;
  ui: PortfolioUiContent;
}) {
  const searchParams = useSearchParams();
  const activeCategory = searchParams?.get("category") ?? "";

  const filteredItems = useMemo(() => {
    if (!activeCategory) {
      return items;
    }

    return items.filter((item) =>
      item.categories.some((category) => category.toLowerCase() === activeCategory.toLowerCase())
    );
  }, [items, activeCategory]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        <Link href="/portfolio">
          <Badge className={!activeCategory ? "bg-brand text-white" : ""}>{allLabel}</Badge>
        </Link>
        {categories.map((category) => (
          <Link key={category} href={`/portfolio?category=${encodeURIComponent(category)}`}>
            <Badge className={activeCategory === category ? "bg-brand text-white" : ""}>
              {category}
            </Badge>
          </Link>
        ))}
      </div>

      <PortfolioGrid items={filteredItems} ui={ui} />
    </div>
  );
}
