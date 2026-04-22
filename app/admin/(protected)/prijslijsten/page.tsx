import {
  createPriceGroupAction,
  createPriceItemAction,
  deletePriceGroupAction,
  deletePriceItemAction,
  updatePriceGroupAction,
  updatePriceItemAction
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getPriceGroups } from "@/lib/pricing";

async function createPriceGroupFormAction(formData: FormData) {
  "use server";
  await createPriceGroupAction(null, formData);
}

async function updatePriceGroupFormAction(formData: FormData) {
  "use server";
  await updatePriceGroupAction(null, formData);
}

async function createPriceItemFormAction(formData: FormData) {
  "use server";
  await createPriceItemAction(null, formData);
}

async function updatePriceItemFormAction(formData: FormData) {
  "use server";
  await updatePriceItemAction(null, formData);
}

export default async function AdminPriceListsPage() {
  const groups = await getPriceGroups();

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-black/40">Prijslijsten</p>
        <h1 className="mt-2 font-serif text-3xl text-brand-dark">Prijslijsten beheren</h1>
      </div>

      <section className="rounded-3xl border border-black/5 bg-white p-6 shadow-card space-y-4">
        <h2 className="font-serif text-2xl text-brand-dark">Nieuwe prijsgroep</h2>
        <form action={createPriceGroupFormAction} className="grid gap-4 md:grid-cols-[1fr_180px_auto]">
          <Input name="name" placeholder="Bijv. Pantalons/Broeken" required />
          <Input name="orderIndex" type="number" min="0" defaultValue={0} required />
          <Button type="submit">Toevoegen</Button>
        </form>
      </section>

      <section className="space-y-6">
        {groups.map((group) => (
          <article key={group.id} className="rounded-3xl border border-black/5 bg-white p-6 shadow-card space-y-4">
            <form action={updatePriceGroupFormAction} className="grid gap-4 md:grid-cols-[1fr_160px_auto_auto]">
              <input type="hidden" name="id" value={group.id} />
              <div className="space-y-2">
                <Label>Groepsnaam</Label>
                <Input name="name" defaultValue={group.name} required />
              </div>
              <div className="space-y-2">
                <Label>Volgorde</Label>
                <Input name="orderIndex" type="number" min="0" defaultValue={group.orderIndex} required />
              </div>
              <Button type="submit" className="self-end">Opslaan</Button>
              <Button
                formAction={deletePriceGroupAction.bind(null, group.id)}
                variant="ghost"
                type="submit"
                className="self-end"
              >
                Verwijder groep
              </Button>
            </form>

            <div className="space-y-3">
              {group.items.map((item) => (
                <form
                  key={item.id}
                  action={updatePriceItemFormAction}
                  className="grid gap-3 rounded-2xl border border-black/5 bg-sand p-3 md:grid-cols-[1fr_1fr_110px_90px_80px_auto_auto]"
                >
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="groupId" value={group.id} />
                  <Input name="description" defaultValue={item.description} required />
                  <Input name="notes" defaultValue={item.notes ?? ""} placeholder="Notities" />
                  <Input name="priceEuro" type="number" step="0.01" min="0" defaultValue={(item.priceCents / 100).toFixed(2)} required />
                  <Input name="orderIndex" type="number" min="0" defaultValue={item.orderIndex} required />
                  <label className="flex items-center gap-2 text-xs">
                    <input type="checkbox" name="active" defaultChecked={item.active} /> actief
                  </label>
                  <Button type="submit" size="sm">Opslaan</Button>
                  <Button formAction={deletePriceItemAction.bind(null, item.id)} variant="ghost" size="sm" type="submit">Verwijder</Button>
                </form>
              ))}
            </div>

            <form
              action={createPriceItemFormAction}
              className="grid gap-3 rounded-2xl border border-dashed border-black/15 bg-white p-3 md:grid-cols-[1fr_1fr_110px_90px_80px_auto]"
            >
              <input type="hidden" name="groupId" value={group.id} />
              <Input name="description" placeholder="Nieuwe omschrijving" required />
              <Input name="notes" placeholder="Notities" />
              <Input name="priceEuro" type="number" step="0.01" min="0" placeholder="0.00" required />
              <Input name="orderIndex" type="number" min="0" defaultValue={group.items.length} required />
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" name="active" defaultChecked /> actief
              </label>
              <Button type="submit" size="sm">Toevoegen</Button>
            </form>
          </article>
        ))}
      </section>
    </div>
  );
}
