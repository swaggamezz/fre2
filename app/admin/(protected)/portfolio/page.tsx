import Image from "next/image";
import Link from "next/link";

import {
  createPortfolioAction,
  deletePortfolioAction,
  updatePortfolioAction
} from "@/app/admin/actions";
import ImageUploadField from "@/components/admin/image-upload-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { prisma } from "@/lib/prisma";
import { DEFAULT_PORTFOLIO_CATEGORIES } from "@/lib/settings";
import { isStorageConfigured } from "@/lib/storage";

const baseCategories: string[] = [...DEFAULT_PORTFOLIO_CATEGORIES];

async function createPortfolioFormAction(formData: FormData) {
  "use server";
  await createPortfolioAction(null, formData);
}

async function updatePortfolioFormAction(formData: FormData) {
  "use server";
  await updatePortfolioAction(null, formData);
}

function PortfolioForm({
  mode,
  initial
}: {
  mode: "create" | "edit";
  initial?: {
    id: number;
    title: string;
    slug: string;
    caption: string | null;
    descriptionMd: string;
    categories: string[];
    tags: string[];
    featured: boolean;
    date: string;
    images: Array<{ id: number; url: string; alt: string }>;
  };
}) {
  const action = mode === "create" ? createPortfolioFormAction : updatePortfolioFormAction;
  const customCategoryText = initial
    ? initial.categories.filter((category) => !baseCategories.includes(category)).join(", ")
    : "";

  return (
    <form
      action={action}
      encType="multipart/form-data"
      className="space-y-5 rounded-3xl border border-black/5 bg-white p-6 shadow-card"
    >
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Titel</Label>
          <Input name="title" defaultValue={initial?.title ?? ""} required />
        </div>
        <div className="space-y-2">
          <Label>Slug (optioneel)</Label>
          <Input name="slug" defaultValue={initial?.slug ?? ""} placeholder="maatwerk-bruidsset" />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Korte caption</Label>
        <Input name="caption" defaultValue={initial?.caption ?? ""} />
      </div>

      <div className="space-y-2">
        <Label>Beschrijving (markdown)</Label>
        <Textarea
          name="descriptionMd"
          defaultValue={initial?.descriptionMd ?? ""}
          className="min-h-[140px]"
          required
        />
      </div>

      <div className="space-y-3">
        <Label>Categorieen</Label>
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {baseCategories.map((category) => (
            <label
              key={category}
              className="flex items-center gap-2 rounded-xl border border-black/10 bg-sand px-3 py-2 text-sm"
            >
              <input
                type="checkbox"
                name="categories"
                value={category}
                defaultChecked={
                  initial ? initial.categories.includes(category) : category === "Maatkleding"
                }
              />
              {category}
            </label>
          ))}
        </div>
        <div className="space-y-2">
          <Label>Extra categorieen (komma gescheiden)</Label>
          <Input name="categoriesCustom" defaultValue={customCategoryText} />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Tags (komma gescheiden)</Label>
        <Input name="tagsText" defaultValue={initial?.tags.join(", ") ?? ""} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Datum</Label>
          <Input
            name="date"
            type="date"
            defaultValue={initial?.date ?? new Date().toISOString().slice(0, 10)}
            required
          />
        </div>
        <label className="flex items-center gap-2 pt-8 text-sm">
          <input type="checkbox" name="featured" defaultChecked={initial?.featured ?? false} />
          Uitgelicht op site
        </label>
      </div>

      {initial?.images.length ? (
        <div className="space-y-3">
          <Label>Bestaande foto&apos;s</Label>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {initial.images.map((image, index) => (
              <label
                key={image.id}
                className="space-y-2 rounded-2xl border border-black/10 p-2 text-sm"
              >
                <div className="relative h-28 overflow-hidden rounded-xl bg-sand">
                  <Image
                    src={image.url}
                    alt={image.alt}
                    fill
                    sizes="220px"
                    className="object-cover"
                  />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-black/80">Foto {index + 1}</p>
                  <p className="truncate text-xs text-black/50">{image.url}</p>
                </div>
                <span className="flex items-center gap-2">
                  <input type="checkbox" name="removeImageIds" value={image.id} />
                  Verwijder deze foto
                </span>
              </label>
            ))}
          </div>
        </div>
      ) : null}

      <ImageUploadField name="images" label="Nieuwe foto&apos;s uploaden" />

      <div className="flex justify-end">
        <Button type="submit">
          {mode === "create" ? "Portfolio item toevoegen" : "Portfolio item opslaan"}
        </Button>
      </div>
    </form>
  );
}

export default async function AdminPortfolioPage({
  searchParams
}: {
  searchParams?: { category?: string };
}) {
  const selectedCategory = typeof searchParams?.category === "string" ? searchParams.category : "";
  const storageReady = isStorageConfigured();
  let dbError = false;

  const items = await prisma.portfolioItem
    .findMany({
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      include: {
        images: {
          orderBy: { orderIndex: "asc" }
        }
      }
    })
    .catch(() => {
      dbError = true;
      return [];
    });

  const allCategories = Array.from(
    new Set([...baseCategories, ...items.flatMap((item) => item.categories)])
  );
  const visibleItems = selectedCategory
    ? items.filter((item) => item.categories.includes(selectedCategory))
    : items;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.3em] text-black/40">Portfolio</p>
        <h1 className="font-serif text-3xl text-brand-dark">Portfolio beheren</h1>
        <p className="max-w-3xl text-sm text-black/60">
          Voeg projecten toe, pas teksten aan, upload meerdere foto&apos;s en verwijder losse
          beelden zonder met URLs of code te hoeven werken.
        </p>
      </div>

      {!storageReady ? (
        <p className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Upload is nog niet geconfigureerd. Zet <code>STORAGE_PROVIDER=vercel_blob</code> en{" "}
          <code>BLOB_READ_WRITE_TOKEN</code> in Vercel om bestanden te uploaden.
        </p>
      ) : null}

      <section className="space-y-4">
        <div>
          <h2 className="font-serif text-2xl text-brand-dark">Nieuw item</h2>
          <p className="mt-1 text-sm text-black/60">
            Maak een nieuw portfolio-item aan met meerdere foto&apos;s.
          </p>
        </div>
        <PortfolioForm mode="create" />
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-serif text-2xl text-brand-dark">Bestaande items</h2>
            <p className="mt-1 text-sm text-black/60">
              Kies een categorie en bewerk daarna direct het juiste project.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/portfolio"
              className={`rounded-full border px-3 py-1 text-sm ${
                !selectedCategory ? "border-brand bg-brand text-white" : "border-black/10 bg-white"
              }`}
            >
              Alles
            </Link>
            {allCategories.map((category) => (
              <Link
                key={category}
                href={`/admin/portfolio?category=${encodeURIComponent(category)}`}
                className={`rounded-full border px-3 py-1 text-sm ${
                  selectedCategory === category
                    ? "border-brand bg-brand text-white"
                    : "border-black/10 bg-white"
                }`}
              >
                {category}
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          {visibleItems.map((item) => (
            <article key={item.id} className="space-y-4 rounded-[2rem] border border-black/5 bg-mist/40 p-4">
              <div className="flex flex-col gap-4 rounded-3xl bg-white p-4 shadow-card md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative h-20 w-20 overflow-hidden rounded-2xl bg-sand">
                    {item.images[0] ? (
                      <Image
                        src={item.images[0].url}
                        alt={item.images[0].alt}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div>
                    <h3 className="font-serif text-xl text-brand-dark">{item.title}</h3>
                    <p className="text-sm text-black/60">
                      {item.images.length} foto&apos;s • {item.categories.join(", ")}
                    </p>
                  </div>
                </div>
                <form action={deletePortfolioAction.bind(null, item.id)}>
                  <Button variant="ghost" type="submit">
                    Verwijder {item.title}
                  </Button>
                </form>
              </div>

              <PortfolioForm
                mode="edit"
                initial={{
                  id: item.id,
                  title: item.title,
                  slug: item.slug,
                  caption: item.caption,
                  descriptionMd: item.descriptionMd,
                  categories: item.categories,
                  tags: item.tags,
                  featured: item.featured,
                  date: item.date.toISOString().slice(0, 10),
                  images: item.images.map((image) => ({
                    id: image.id,
                    url: image.url,
                    alt: image.alt
                  }))
                }}
              />
            </article>
          ))}
        </div>

        {!visibleItems.length && dbError ? (
          <p className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
            Kon portfolio niet laden uit de database. Controleer in Vercel of{" "}
            <code>DATABASE_URL</code> goed staat.
          </p>
        ) : null}

        {!visibleItems.length && !dbError ? (
          <p className="text-sm text-black/60">Geen items in deze categorie.</p>
        ) : null}
      </section>
    </div>
  );
}
