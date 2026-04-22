import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import MarkdownContent from "@/components/site/markdown-content";
import PortfolioGallery from "@/components/site/portfolio-gallery";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { getPortfolioItemBySlug, getPortfolioItems } from "@/lib/portfolio";
import { getSiteContent } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const item = await getPortfolioItemBySlug(params.slug);
  if (!item) {
    return {};
  }

  return {
    title: item.title,
    description: item.caption ?? item.descriptionMd,
    openGraph: {
      title: item.title,
      description: item.caption ?? item.descriptionMd,
      images: item.imageUrl ? [{ url: item.imageUrl }] : []
    }
  };
}

export default async function PortfolioDetailPage({
  params
}: {
  params: { slug: string };
}) {
  const [item, siteContent] = await Promise.all([
    getPortfolioItemBySlug(params.slug),
    getSiteContent()
  ]);
  if (!item) {
    notFound();
  }

  const moreItems = (await getPortfolioItems({ limit: 3 })).filter(
    (entry) => entry.slug !== item.slug
  );

  return (
    <div className="container space-y-12 py-16">
      <div className="grid gap-10 md:grid-cols-[1.1fr_0.9fr]">
        <PortfolioGallery images={item.imageUrls} alt={item.title} ui={siteContent.portfolioUi} />

        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {item.categories.map((category) => (
              <Badge key={category}>{category}</Badge>
            ))}
          </div>
          <h1 className="text-balance font-serif text-3xl text-brand-dark md:text-4xl">{item.title}</h1>
          <p className="text-sm text-black/60">{formatDate(item.date)}</p>
          {item.caption ? <p className="text-sm text-black/60">{item.caption}</p> : null}
          <MarkdownContent content={item.descriptionMd} />
          <Button asChild variant="outline">
            <Link href={`/contact?service=${encodeURIComponent(item.title)}`}>
              {siteContent.portfolioPage.detailRequestLabel}
            </Link>
          </Button>
        </div>
      </div>

      {moreItems.length ? (
        <section className="space-y-6">
          <h2 className="font-serif text-2xl text-brand-dark">{siteContent.portfolioPage.detailMoreTitle}</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {moreItems.map((entry) => (
              <Link
                key={entry.slug}
                href={`/portfolio/${entry.slug}`}
                className="group rounded-3xl border border-black/5 bg-white p-4 shadow-card transition hover:-translate-y-1"
              >
                <div className="relative mb-4 h-40 overflow-hidden rounded-2xl bg-mist">
                  {entry.imageUrl ? (
                    <Image
                      src={entry.imageUrl}
                      alt={entry.title}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  ) : null}
                </div>
                <h3 className="text-base font-semibold text-brand-dark">{entry.title}</h3>
                <p className="text-sm text-black/60">{entry.caption}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
