import { PortfolioSource, PortfolioType } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { readPortfolioContent } from "@/lib/content";
import { slugify } from "@/lib/slugify";

export const importPortfolioFromFile = async () => {
  const items = await readPortfolioContent();
  let created = 0;
  let skipped = 0;

  for (const item of items) {
    const slug = slugify(item.slug ?? item.title);
    const existing = await prisma.portfolioItem.findFirst({
      where: {
        OR: [
          { slug },
          item.imageUrl ? { imageUrl: item.imageUrl } : undefined,
          item.imageUrls?.length ? { imageUrl: item.imageUrls[0] } : undefined
        ].filter(Boolean) as { slug?: string; imageUrl?: string }[]
      }
    });

    if (existing) {
      skipped += 1;
      continue;
    }

    const imageUrls = item.imageUrls ?? (item.imageUrl ? [item.imageUrl] : []);
    const coverImage = item.imageUrl ?? imageUrls[0] ?? null;
    const normalizedUrls =
      coverImage && !imageUrls.includes(coverImage)
        ? [coverImage, ...imageUrls]
        : imageUrls;

    await prisma.portfolioItem.create({
      data: {
        slug,
        title: item.title,
        caption: item.caption,
        description: item.description,
        tags: item.tags ?? [],
        imageUrl: coverImage,
        imageUrls: normalizedUrls,
        type: item.type === "video" ? PortfolioType.VIDEO : PortfolioType.IMAGE,
        source:
          item.source === "instagram_export"
            ? PortfolioSource.INSTAGRAM_EXPORT
            : PortfolioSource.MANUAL,
        featured: item.featured ?? false
      }
    });
    created += 1;
  }

  return { created, skipped };
};

