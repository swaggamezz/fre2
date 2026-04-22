import {
  createServiceAction,
  deleteServiceAction,
  updateServiceAction
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getServices } from "@/lib/services";

async function createServiceFormAction(formData: FormData) {
  "use server";
  await createServiceAction(null, formData);
}

async function updateServiceFormAction(formData: FormData) {
  "use server";
  await updateServiceAction(null, formData);
}

function ServiceForm({
  mode,
  initial
}: {
  mode: "create" | "edit";
  initial?: {
    id: number;
    title: string;
    slug: string;
    intro: string;
    bodyMd: string;
    category: string;
    orderIndex: number;
    showOnHome: boolean;
    processStepsText: string;
  };
}) {
  const action = mode === "create" ? createServiceFormAction : updateServiceFormAction;

  return (
    <form action={action} className="space-y-4 rounded-3xl border border-black/5 bg-white p-6 shadow-card">
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Titel</Label>
          <Input name="title" defaultValue={initial?.title ?? ""} required />
        </div>
        <div className="space-y-2">
          <Label>Slug</Label>
          <Input name="slug" defaultValue={initial?.slug ?? ""} required />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Korte intro</Label>
        <Textarea name="intro" defaultValue={initial?.intro ?? ""} className="min-h-[80px]" required />
      </div>
      <div className="space-y-2">
        <Label>Body (markdown)</Label>
        <Textarea name="bodyMd" defaultValue={initial?.bodyMd ?? ""} className="min-h-[120px]" required />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label>Categorie</Label>
          <Input name="category" defaultValue={initial?.category ?? ""} required />
        </div>
        <div className="space-y-2">
          <Label>Volgorde</Label>
          <Input name="orderIndex" type="number" min="0" defaultValue={initial?.orderIndex ?? 0} required />
        </div>
        <label className="flex items-center gap-2 pt-8 text-sm">
          <input type="checkbox" name="showOnHome" defaultChecked={initial?.showOnHome ?? false} />
          Toon op home
        </label>
      </div>
      <div className="space-y-2">
        <Label>Van visie naar vorm stappen (alleen voor slug &quot;maatwerk&quot;)</Label>
        <Textarea
          name="processStepsJson"
          defaultValue={initial?.processStepsText ?? ""}
          className="min-h-[140px] font-mono text-xs"
          placeholder="Kennismaken | We bespreken je idee en stijl."
        />
        <p className="text-xs text-black/50">
          1 regel per stap: <span className="font-mono">titel | omschrijving</span>
        </p>
      </div>
      <Button type="submit">{mode === "create" ? "Dienst toevoegen" : "Dienst bijwerken"}</Button>
    </form>
  );
}

export default async function AdminServicesPage() {
  const services = await getServices();

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-black/40">Diensten</p>
        <h1 className="mt-2 font-serif text-3xl text-brand-dark">Diensten beheren</h1>
      </div>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl text-brand-dark">Nieuwe dienst</h2>
        <ServiceForm mode="create" />
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl text-brand-dark">Bestaande diensten</h2>
        <div className="space-y-6">
          {services.map((service) => (
            <div key={service.id} className="space-y-3">
              <ServiceForm
                mode="edit"
                initial={{
                  id: service.id,
                  title: service.title,
                  slug: service.slug,
                  intro: service.intro,
                  bodyMd: service.bodyMd,
                  category: service.category,
                  orderIndex: service.orderIndex,
                  showOnHome: service.showOnHome,
                  processStepsText: service.steps
                    .map((step) => `${step.title} | ${step.body}`)
                    .join("\n")
                }}
              />
              <form action={deleteServiceAction.bind(null, service.id)}>
                <Button variant="ghost" type="submit">
                  Verwijder {service.title}
                </Button>
              </form>
            </div>
          ))}
          {!services.length ? <p className="text-sm text-black/60">Nog geen diensten.</p> : null}
        </div>
      </section>
    </div>
  );
}
