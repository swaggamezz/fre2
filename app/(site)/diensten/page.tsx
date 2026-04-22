import Link from "next/link";

import SectionHeading from "@/components/site/section-heading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getServices } from "@/lib/services";
import { getSiteContent } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function DienstenPage() {
  const [services, siteContent] = await Promise.all([getServices(), getSiteContent()]);

  return (
    <div className="container space-y-16 py-16">
      <SectionHeading
        kicker={siteContent.servicesPage.kicker}
        title={siteContent.servicesPage.title}
        description={siteContent.servicesPage.description}
      />

      <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <Link key={service.id} href={`/diensten/${service.slug}`} className="group">
            <Card className="h-full transition group-hover:-translate-y-1 group-hover:shadow-soft">
              <CardHeader>
                <CardTitle className="font-serif text-2xl text-brand-dark">{service.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-black/60">{service.intro}</p>
                <p className="text-xs uppercase tracking-[0.3em] text-black/40">{service.category}</p>
                <Button asChild variant="outline" className="mt-2">
                  <span>{siteContent.servicesPage.cardButtonLabel}</span>
                </Button>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
