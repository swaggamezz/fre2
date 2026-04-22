import { notFound } from "next/navigation";

import ServiceForm from "@/components/admin/service-form";
import { updateService } from "@/app/admin/actions";
import { prisma } from "@/lib/prisma";

export default async function EditServicePage({
  params
}: {
  params: { id: string };
}) {
  const id = Number(params.id);
  if (!id) {
    notFound();
  }

  const service = await prisma.service.findUnique({ where: { id } });
  if (!service) {
    notFound();
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-black/40">Dienst bewerken</p>
        <h1 className="mt-2 font-serif text-3xl text-brand-dark">{service.title}</h1>
      </div>
      <ServiceForm
        action={updateService}
        initialValues={{
          id: service.id,
          title: service.title,
          description: service.description,
          priceNote: service.priceNote,
          orderIndex: service.orderIndex
        }}
      />
    </div>
  );
}
