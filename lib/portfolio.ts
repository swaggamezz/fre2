import "server-only";

import type { Prisma } from "@prisma/client";

import { readPortfolioContent } from "@/lib/content";
import { prisma } from "@/lib/prisma";
import { DEFAULT_PORTFOLIO_CATEGORIES } from "@/lib/settings";
import { slugify } from "@/lib/slugify";

type PortfolioWithImages = Prisma.PortfolioItemGetPayload<{
  include: { images: true };
}>;

export type PortfolioDisplayItem = {
  id: number;
  slug: string;
  title: string;
  caption: string | null;
  descriptionMd: string;
  categories: string[];
  tags: string[];
  featured: boolean;
  date: Date;
  createdAt: Date;
  imageUrl: string | null;
  imageUrls: string[];
};

const mapPortfolio = (item: PortfolioWithImages): PortfolioDisplayItem => {
  const sortedImages = [...item.images].sort((a, b) => a.orderIndex - b.orderIndex);
  const imageUrls = sortedImages.map((image) => image.url);

  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    caption: item.caption,
    descriptionMd: item.descriptionMd,
    categories: item.categories,
    tags: item.tags,
    featured: item.featured,
    date: item.date,
    createdAt: item.createdAt,
    imageUrl: imageUrls[0] ?? null,
    imageUrls
  };
};

const mapCategoriesFromTags = (tags: string[]): string[] => {
  const normalized = tags.map((tag) => tag.toLowerCase());
  const categories = new Set<string>();

  if (normalized.some((tag) => ["event", "events"].includes(tag))) categories.add("Events");
  if (normalized.some((tag) => ["kostuum", "costume"].includes(tag))) categories.add("Kostuums");
  if (normalized.some((tag) => ["maatwerk", "custom", "maatkleding"].includes(tag))) {
    categories.add("Maatkleding");
  }
  if (normalized.some((tag) => ["reparatie", "repair", "vermaak"].includes(tag))) {
    categories.add("Reparaties");
  }
  if (normalized.some((tag) => ["school", "schoolproject"].includes(tag))) {
    categories.add("Schoolprojecten");
  }
  if (normalized.some((tag) => ["upcycle", "upcycles", "upcycling"].includes(tag))) {
    categories.add("Upcycles");
  }
  if (normalized.some((tag) => ["workshop", "workshops", "naailes", "naailessen"].includes(tag))) {
    categories.add("Workshops");
  }

  if (!categories.size) {
    categories.add("Maatkleding");
  }

  return Array.from(categories);
};

const mapContentFallback = async (): Promise<PortfolioDisplayItem[]> => {
  const fallback = await readPortfolioContent();
  const now = Date.now();

  return fallback.map((entry, index) => {
    const imageUrls = Array.from(
      new Set([...(entry.imageUrls ?? []), ...(entry.imageUrl ? [entry.imageUrl] : [])])
    );
    const slug = slugify(entry.slug || entry.title);
    const tags = entry.tags ?? [];

    return {
      id: -(index + 1),
      slug,
      title: entry.title,
      caption: entry.caption ?? null,
      descriptionMd: entry.description ?? "",
      categories: mapCategoriesFromTags(tags),
      tags,
      featured: Boolean(entry.featured),
      date: new Date(now - index * 60_000),
      createdAt: new Date(now - index * 60_000),
      imageUrl: imageUrls[0] ?? null,
      imageUrls
    };
  });
};

export async function getPortfolioItems(options?: {
  category?: string;
  featured?: boolean;
  limit?: number;
}) {
  const where: Prisma.PortfolioItemWhereInput = {
    ...(options?.featured ? { featured: true } : {}),
    ...(options?.category
      ? {
          categories: {
            has: options.category
          }
        }
      : {})
  };

  const items = await prisma.portfolioItem.findMany({
    where,
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take: options?.limit,
    include: {
      images: {
        orderBy: { orderIndex: "asc" }
      }
    }
  });

  const mapped = items.map(mapPortfolio);
  if (mapped.length) {
    return mapped;
  }

  const fallback = await mapContentFallback();
  return fallback
    .filter((item) => (options?.featured ? item.featured : true))
    .filter((item) =>
      options?.category
        ? item.categories.some((category) => category.toLowerCase() === options.category?.toLowerCase())
        : true
    )
    .slice(0, options?.limit ?? fallback.length);
}

export async function getPortfolioItemBySlug(slug: string) {
  const item = await prisma.portfolioItem.findUnique({
    where: { slug },
    include: {
      images: {
        orderBy: { orderIndex: "asc" }
      }
    }
  });

  if (item) {
    return mapPortfolio(item);
  }

  const fallback = await mapContentFallback();
  return fallback.find((entry) => entry.slug === slug) ?? null;
}

export async function getPortfolioCategories() {
  const rows = await prisma.portfolioItem.findMany({
    select: { categories: true }
  });

  const set = new Set<string>();
  rows.forEach((row) => row.categories.forEach((category) => set.add(category)));

  if (!set.size) {
    const fallback = await mapContentFallback();
    fallback.forEach((item) => item.categories.forEach((category) => set.add(category)));
  }

  if (!set.size) {
    DEFAULT_PORTFOLIO_CATEGORIES.forEach((category) => set.add(category));
  }

  return Array.from(set).sort();
}
