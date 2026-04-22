import { notFound } from "next/navigation";

import PortfolioForm from "@/components/admin/portfolio-form";
import { updatePortfolioItem } from "@/app/admin/actions";
import { prisma } from "@/lib/prisma";

export default async function EditPortfolioPage({
  params
}: {
  params: { id: string };
}) {
  const id = Number(params.id);
  if (!id) {
    notFound();
  }

  const item = await prisma.portfolioItem.findUnique({ where: { id } });
  if (!item) {
    notFound();
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-black/40">Portfolio bewerken</p>
        <h1 className="mt-2 font-serif text-3xl text-brand-dark">{item.title}</h1>
      </div>
      <PortfolioForm
        action={updatePortfolioItem}
        initialValues={{
          id: item.id,
          title: item.title,
          slug: item.slug,
          caption: item.caption,
          description: item.description,
          tags: Array.isArray(item.tags) ? (item.tags as string[]) : [],
          imageUrl: item.imageUrl,
          imageUrls: Array.isArray(item.imageUrls) ? (item.imageUrls as string[]) : [],
          type: item.type,
          source: item.source,
          featured: item.featured
        }}
      />
    </div>
  );
}
