import Link from "next/link";

import ImportPanel from "@/components/admin/import-panel";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { prisma } from "@/lib/prisma";
import { deletePortfolioItem, deleteService } from "@/app/admin/actions";

export default async function AdminDashboardPage() {
  const [portfolioItems, services] = await Promise.all([
    prisma.portfolioItem.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.service.findMany({ orderBy: { orderIndex: "asc" } })
  ]);

  return (
    <div className="space-y-12">
      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-3xl border border-black/5 bg-white p-6 shadow-card">
          <p className="text-xs uppercase tracking-[0.3em] text-black/40">Portfolio</p>
          <p className="mt-3 text-3xl font-semibold text-brand-dark">{portfolioItems.length}</p>
        </div>
        <div className="rounded-3xl border border-black/5 bg-white p-6 shadow-card">
          <p className="text-xs uppercase tracking-[0.3em] text-black/40">Diensten</p>
          <p className="mt-3 text-3xl font-semibold text-brand-dark">{services.length}</p>
        </div>
        <div className="rounded-3xl border border-black/5 bg-white p-6 shadow-card">
          <p className="text-xs uppercase tracking-[0.3em] text-black/40">Import</p>
          <ImportPanel />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl text-brand-dark">Portfolio items</h2>
          <Button asChild size="sm">
            <Link href="/admin/portfolio/new">Nieuw item</Link>
          </Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Titel</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Fotos</TableHead>
              <TableHead>Featured</TableHead>
              <TableHead>Acties</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {portfolioItems.map((item) => {
              const imageCount =
                Array.isArray(item.imageUrls) && item.imageUrls.length
                  ? item.imageUrls.length
                  : item.imageUrl
                    ? 1
                    : 0;
              return (
                <TableRow key={item.id}>
                  <TableCell>{item.title}</TableCell>
                  <TableCell className="text-xs text-black/60">{item.slug}</TableCell>
                  <TableCell>{imageCount}</TableCell>
                  <TableCell>{item.featured ? "Ja" : "Nee"}</TableCell>
                  <TableCell className="flex flex-wrap gap-2">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/admin/portfolio/${item.id}`}>Bewerken</Link>
                    </Button>
                    <form action={deletePortfolioItem.bind(null, item.id)}>
                      <Button size="sm" variant="ghost" type="submit">
                        Verwijderen
                      </Button>
                    </form>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl text-brand-dark">Diensten</h2>
          <Button asChild size="sm">
            <Link href="/admin/services/new">Nieuwe dienst</Link>
          </Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Titel</TableHead>
              <TableHead>Volgorde</TableHead>
              <TableHead>Acties</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.map((service) => (
              <TableRow key={service.id}>
                <TableCell>{service.title}</TableCell>
                <TableCell>{service.orderIndex}</TableCell>
                <TableCell className="flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/admin/services/${service.id}`}>Bewerken</Link>
                  </Button>
                  <form action={deleteService.bind(null, service.id)}>
                    <Button size="sm" variant="ghost" type="submit">
                      Verwijderen
                    </Button>
                  </form>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}

