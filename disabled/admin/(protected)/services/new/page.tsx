import ServiceForm from "@/components/admin/service-form";
import { createService } from "@/app/admin/actions";

export default function NewServicePage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-black/40">Nieuwe dienst</p>
        <h1 className="mt-2 font-serif text-3xl text-brand-dark">Maak een nieuwe dienst</h1>
      </div>
      <ServiceForm action={createService} />
    </div>
  );
}

