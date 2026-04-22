import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import MarkdownContent from "@/components/site/markdown-content";
import SectionHeading from "@/components/site/section-heading";
import { Button } from "@/components/ui/button";
import { getPriceGroups, formatPriceFromCents } from "@/lib/pricing";
import { getServiceBySlug } from "@/lib/services";
import { getSiteContent } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const service = await getServiceBySlug(params.slug);
  if (!service) {
    return {};
  }

  return {
    title: service.title,
    description: service.intro
  };
}

export default async function ServiceDetailPage({
  params
}: {
  params: { slug: string };
}) {
  const [service, siteContent] = await Promise.all([
    getServiceBySlug(params.slug),
    getSiteContent()
  ]);

  if (!service) {
    notFound();
  }

  const priceGroups = service.slug === "vermaak" ? await getPriceGroups() : [];

  return (
    <div className="container space-y-12 py-16">
      <SectionHeading
        kicker={siteContent.serviceDetail.kicker}
        title={service.title}
        description={service.intro}
      />

      <div className="rounded-3xl border border-brand/10 bg-white p-8 shadow-card">
        <MarkdownContent content={service.bodyMd} />
      </div>

      {service.slug === "maatwerk" && service.steps.length ? (
        <section className="space-y-6">
          <SectionHeading
            kicker={siteContent.serviceDetail.processKicker}
            title={siteContent.serviceDetail.processTitle}
            description={siteContent.serviceDetail.processDescription}
          />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            {service.steps.map((step, index) => (
              <article
                key={step.id}
                className="rounded-3xl border border-brand/10 bg-white p-6 shadow-card"
              >
                <p className="text-xs uppercase tracking-[0.3em] text-black/40">
                  {siteContent.serviceDetail.processStepPrefix} {index + 1}
                </p>
                <h3 className="mt-3 text-lg font-semibold text-brand-dark">{step.title}</h3>
                <p className="mt-2 text-sm text-black/60">{step.body}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {service.slug === "vermaak" && priceGroups.length ? (
        <section className="space-y-6">
          <SectionHeading
            kicker={siteContent.serviceDetail.pricingKicker}
            title={siteContent.serviceDetail.pricingTitle}
            description={siteContent.serviceDetail.pricingDescription}
          />

          {priceGroups.map((group) => (
            <div key={group.id} className="rounded-3xl border border-brand/10 bg-white p-6 shadow-card">
              <h3 className="font-serif text-2xl text-brand-dark">{group.name}</h3>
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-black/10 text-left text-xs uppercase tracking-[0.2em] text-black/40">
                      <th className="pb-2">{siteContent.serviceDetail.pricingDescriptionLabel}</th>
                      <th className="pb-2">{siteContent.serviceDetail.pricingNotesLabel}</th>
                      <th className="pb-2 text-right">{siteContent.serviceDetail.pricingPriceLabel}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.items
                      .filter((item) => item.active)
                      .map((item) => (
                        <tr key={item.id} className="border-b border-black/5">
                          <td className="py-3 pr-3">{item.description}</td>
                          <td className="py-3 pr-3 text-black/55">{item.notes || "-"}</td>
                          <td className="py-3 text-right font-semibold text-brand-dark">
                            {formatPriceFromCents(item.priceCents)}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </section>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href={`/contact?service=${encodeURIComponent(service.title)}`}>
            {siteContent.serviceDetail.requestButtonLabel}
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/diensten">{siteContent.serviceDetail.backButtonLabel}</Link>
        </Button>
      </div>
    </div>
  );
}
