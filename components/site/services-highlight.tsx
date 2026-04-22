import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ServiceDisplayItem } from "@/lib/services";

export default function ServicesHighlight({ services }: { services: ServiceDisplayItem[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {services.map((service) => (
        <Link key={service.id} href={`/diensten/${service.slug}`} className="group">
          <Card className="h-full transition group-hover:-translate-y-1 group-hover:shadow-soft">
            <CardHeader>
              <CardTitle className="font-serif text-2xl text-brand-dark">{service.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-black/60">{service.intro}</p>
              <p className="text-xs uppercase tracking-[0.3em] text-black/40">{service.category}</p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
