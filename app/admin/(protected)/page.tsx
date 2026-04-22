import Link from "next/link";

import { Button } from "@/components/ui/button";
import { isMailConfigured } from "@/lib/email";
import { getInquiryMetrics } from "@/lib/inquiries";
import { prisma } from "@/lib/prisma";
import { isStorageConfigured } from "@/lib/storage";

export default async function AdminDashboardPage() {
  const [metrics, portfolioCount, serviceCount, latestInquiries, mailConfigured] = await Promise.all([
    getInquiryMetrics(),
    prisma.portfolioItem.count(),
    prisma.service.count(),
    prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    isMailConfigured()
  ]);

  return (
    <div className="space-y-10">
      <section className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-3xl border border-black/5 bg-white p-5 shadow-card">
          <p className="text-xs uppercase tracking-[0.3em] text-black/40">Aanvragen 7d</p>
          <p className="mt-3 text-3xl font-semibold text-brand-dark">{metrics.last7}</p>
        </div>
        <div className="rounded-3xl border border-black/5 bg-white p-5 shadow-card">
          <p className="text-xs uppercase tracking-[0.3em] text-black/40">Aanvragen 30d</p>
          <p className="mt-3 text-3xl font-semibold text-brand-dark">{metrics.last30}</p>
        </div>
        <div className="rounded-3xl border border-black/5 bg-white p-5 shadow-card">
          <p className="text-xs uppercase tracking-[0.3em] text-black/40">Open</p>
          <p className="mt-3 text-3xl font-semibold text-brand-dark">{metrics.open}</p>
        </div>
        <div className="rounded-3xl border border-black/5 bg-white p-5 shadow-card">
          <p className="text-xs uppercase tracking-[0.3em] text-black/40">Portfolio</p>
          <p className="mt-3 text-3xl font-semibold text-brand-dark">{portfolioCount}</p>
        </div>
        <div className="rounded-3xl border border-black/5 bg-white p-5 shadow-card">
          <p className="text-xs uppercase tracking-[0.3em] text-black/40">Diensten</p>
          <p className="mt-3 text-3xl font-semibold text-brand-dark">{serviceCount}</p>
        </div>
        <div className="rounded-3xl border border-black/5 bg-white p-5 shadow-card">
          <p className="text-xs uppercase tracking-[0.3em] text-black/40">Infra</p>
          <p className="mt-2 text-sm text-black/60">Mail: {mailConfigured ? "OK" : "Niet ingesteld"}</p>
          <p className="text-sm text-black/60">Storage: {isStorageConfigured() ? "OK" : "Niet ingesteld"}</p>
        </div>
      </section>

      <section className="rounded-3xl border border-black/5 bg-white p-6 shadow-card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl text-brand-dark">Laatste aanvragen</h2>
          <Button asChild size="sm" variant="outline">
            <Link href="/admin/aanvragen">Open inbox</Link>
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-black/10 text-left text-xs uppercase tracking-[0.2em] text-black/40">
                <th className="pb-2">Datum</th>
                <th className="pb-2">Naam</th>
                <th className="pb-2">Dienst</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {latestInquiries.map((inquiry) => (
                <tr key={inquiry.id} className="border-b border-black/5">
                  <td className="py-3 pr-3">{inquiry.createdAt.toLocaleDateString("nl-NL")}</td>
                  <td className="py-3 pr-3">{inquiry.name}</td>
                  <td className="py-3 pr-3">{inquiry.serviceType}</td>
                  <td className="py-3">{inquiry.status}</td>
                </tr>
              ))}
              {!latestInquiries.length ? (
                <tr>
                  <td className="py-4 text-black/50" colSpan={4}>
                    Nog geen aanvragen.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
