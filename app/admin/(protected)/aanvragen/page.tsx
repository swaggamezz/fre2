import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { InquiryStatus } from "@prisma/client";

import {
  confirmInquiryToPlanningAction,
  deleteInquiryAction,
  updateInquiryAction
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getInquiries } from "@/lib/inquiries";

const statuses: Array<InquiryStatus | "ALL"> = ["ALL", "NEW", "IN_PROGRESS", "DONE"];

const statusLabels: Record<InquiryStatus, string> = {
  NEW: "Nieuw",
  IN_PROGRESS: "In behandeling",
  DONE: "Afgerond"
};

async function updateInquiryFormAction(formData: FormData) {
  "use server";
  await updateInquiryAction(null, formData);
}

async function confirmInquiryToPlanningFormAction(formData: FormData) {
  "use server";
  await confirmInquiryToPlanningAction(formData);
}

async function deleteInquiryFormAction(formData: FormData) {
  "use server";
  const inquiryId = Number(formData.get("inquiryId"));
  if (!inquiryId) {
    return;
  }

  await deleteInquiryAction(inquiryId);
  redirect("/admin/aanvragen");
}

function buildInboxHref(
  current: {
    status?: string;
    q?: string;
  },
  next: {
    inquiry?: string | number;
    status?: string;
    q?: string;
  }
) {
  const params = new URLSearchParams();
  const status = next.status ?? current.status;
  const q = next.q ?? current.q;
  const inquiry = next.inquiry;

  if (status && status !== "ALL") {
    params.set("status", status);
  }
  if (q) {
    params.set("q", q);
  }
  if (inquiry) {
    params.set("inquiry", String(inquiry));
  }

  const query = params.toString();
  return query ? `/admin/aanvragen?${query}` : "/admin/aanvragen";
}

export default async function AdminInquiriesPage({
  searchParams
}: {
  searchParams?: { status?: string; inquiry?: string; q?: string; error?: string };
}) {
  const rawStatus = searchParams?.status as InquiryStatus | "ALL" | undefined;
  const activeStatus = statuses.includes(rawStatus ?? "ALL") ? rawStatus ?? "ALL" : "ALL";
  const activeQuery = typeof searchParams?.q === "string" ? searchParams.q.trim() : "";

  const inquiries = await getInquiries({
    status: activeStatus,
    q: activeQuery || undefined
  });

  const selectedId = Number(searchParams?.inquiry);
  const selectedInquiry =
    inquiries.find((inquiry) => inquiry.id === selectedId) ?? inquiries[0] ?? null;

  const linkedAppointment = selectedInquiry?.appointments[0] ?? null;
  const currentFilters = {
    status: activeStatus,
    q: activeQuery || undefined
  };

  const formError =
    searchParams?.error === "planning-input"
      ? "Controleer de velden voor planning en bevestigingsmail."
      : searchParams?.error === "inquiry-not-found"
        ? "Aanvraag niet gevonden."
        : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-black/40">Inbox</p>
          <h1 className="mt-2 font-serif text-3xl text-brand-dark">Aanvragen</h1>
          <p className="mt-2 text-sm text-black/60">
            1) Bekijk aanvraag 2) bevestig en zet in planning 3) beheer opvolging.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/api/admin/inquiries/export">Exporteer CSV</Link>
        </Button>
      </div>

      {formError ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {formError}
        </p>
      ) : null}

      <form className="grid gap-3 rounded-3xl border border-black/5 bg-white p-4 shadow-card md:grid-cols-[1fr_200px_auto]">
        <Input
          name="q"
          placeholder="Zoek op naam, e-mail, dienst of bericht..."
          defaultValue={activeQuery}
        />
        <select
          name="status"
          defaultValue={activeStatus}
          className="h-11 rounded-2xl border border-black/10 bg-white px-4 text-sm"
        >
          <option value="ALL">Alle statussen</option>
          <option value="NEW">Nieuw</option>
          <option value="IN_PROGRESS">In behandeling</option>
          <option value="DONE">Afgerond</option>
        </select>
        <Button type="submit">Filter</Button>
      </form>

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <aside className="space-y-3">
          {inquiries.map((inquiry) => {
            const href = buildInboxHref(currentFilters, { inquiry: inquiry.id });
            const active = selectedInquiry?.id === inquiry.id;
            const hasPlanning = inquiry.appointments.length > 0;

            return (
              <Link
                key={inquiry.id}
                href={href}
                className={`block rounded-3xl border bg-white p-4 shadow-card transition ${
                  active ? "border-brand" : "border-black/5 hover:border-brand/40"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-brand-dark">{inquiry.name}</p>
                  <span className="rounded-full bg-accent/60 px-2 py-1 text-[11px] font-semibold text-brand-dark">
                    {statusLabels[inquiry.status]}
                  </span>
                </div>
                <p className="mt-1 text-sm text-black/60">{inquiry.serviceType}</p>
                <p className="mt-1 text-xs text-black/50">{inquiry.email}</p>
                <p className="mt-1 text-xs text-black/50">
                  {inquiry.createdAt.toLocaleString("nl-NL")}
                </p>
                {hasPlanning ? (
                  <p className="mt-2 inline-block rounded-full border border-brand/20 bg-accent/30 px-2 py-1 text-[11px] font-medium text-brand-dark">
                    In planning
                  </p>
                ) : null}
              </Link>
            );
          })}

          {!inquiries.length ? (
            <p className="rounded-2xl border border-black/10 bg-white p-4 text-sm text-black/60">
              Geen aanvragen gevonden.
            </p>
          ) : null}
        </aside>

        <section>
          {selectedInquiry ? (
            <article className="space-y-6 rounded-3xl border border-black/5 bg-white p-6 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-3xl text-brand-dark">{selectedInquiry.name}</h2>
                  <p className="text-sm text-black/60">
                    {selectedInquiry.email}
                    {selectedInquiry.phone ? ` | ${selectedInquiry.phone}` : ""}
                  </p>
                  <p className="text-sm text-black/60">
                    {selectedInquiry.serviceType} |{" "}
                    {selectedInquiry.createdAt.toLocaleString("nl-NL")}
                  </p>
                  {selectedInquiry.preferredDate ? (
                    <p className="text-sm text-black/60">
                      Datumvoorkeur:{" "}
                      {selectedInquiry.preferredDate.toLocaleDateString("nl-NL")}
                    </p>
                  ) : null}
                </div>
                <span className="rounded-full bg-accent/60 px-3 py-1 text-xs font-semibold text-brand-dark">
                  {statusLabels[selectedInquiry.status]}
                </span>
              </div>

              <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-[0.25em] text-black/40">Aanvraag bericht</p>
                  <p className="whitespace-pre-line rounded-2xl border border-black/10 bg-sand/40 p-4 text-sm text-black/80">
                    {selectedInquiry.message}
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-[0.25em] text-black/40">Foto</p>
                  {selectedInquiry.photoUrl ? (
                    <a
                      href={selectedInquiry.photoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block overflow-hidden rounded-2xl border border-black/10"
                    >
                      <Image
                        src={selectedInquiry.photoUrl}
                        alt={`Aanvraag foto van ${selectedInquiry.name}`}
                        width={1200}
                        height={900}
                        className="max-h-[260px] w-full object-cover"
                      />
                    </a>
                  ) : (
                    <p className="rounded-2xl border border-black/10 bg-sand/30 p-4 text-sm text-black/50">
                      Geen foto meegestuurd.
                    </p>
                  )}
                </div>
              </div>

              <section className="space-y-3 rounded-2xl border border-brand/20 bg-accent/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs uppercase tracking-[0.25em] text-black/40">
                    Bevestigen en naar planning
                  </p>
                  {linkedAppointment ? (
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/admin/planning?id=${linkedAppointment.id}`}>Open planningitem</Link>
                    </Button>
                  ) : null}
                </div>

                <form action={confirmInquiryToPlanningFormAction} className="space-y-3">
                  <input type="hidden" name="inquiryId" value={selectedInquiry.id} />

                  <div className="grid gap-3 md:grid-cols-3">
                    <Input
                      name="proposedDate"
                      type="datetime-local"
                      defaultValue={
                        linkedAppointment?.proposedDate
                          ? linkedAppointment.proposedDate.toISOString().slice(0, 16)
                          : ""
                      }
                    />
                    <Input
                      name="location"
                      defaultValue={linkedAppointment?.location ?? "op locatie"}
                      required
                    />
                    <select
                      name="appointmentStatus"
                      defaultValue={
                        linkedAppointment?.status === "CONFIRMED" ? "CONFIRMED" : "PROPOSED"
                      }
                      className="h-11 rounded-2xl border border-black/10 bg-white px-4 text-sm"
                    >
                      <option value="PROPOSED">Planning op PROPOSED</option>
                      <option value="CONFIRMED">Planning direct CONFIRMED</option>
                    </select>
                  </div>

                  <Textarea
                    name="notes"
                    defaultValue={linkedAppointment?.notes ?? ""}
                    className="min-h-[80px]"
                    placeholder="Interne notities voor planning"
                  />

                  <label className="inline-flex items-center gap-2 text-sm text-black/70">
                    <input type="checkbox" name="sendEmail" defaultChecked value="true" />
                    Stuur direct bevestigingsmail naar klant
                  </label>

                  <div className="grid gap-3">
                    <Input
                      name="emailSubject"
                      defaultValue={`Je aanvraag voor ${selectedInquiry.serviceType} is bevestigd`}
                      placeholder="Onderwerp bevestigingsmail"
                    />
                    <Textarea
                      name="emailMessage"
                      className="min-h-[110px]"
                      defaultValue={`Hoi ${selectedInquiry.name},\n\nJe aanvraag is bevestigd. Ik heb je aanvraag in mijn planning gezet.\nIk neem contact op om de details af te stemmen.\n\nGroet,\nFern Fashion`}
                    />
                  </div>

                  <Button type="submit">Bevestig en open planning</Button>
                </form>
              </section>

              <section className="space-y-3 rounded-2xl border border-black/10 p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-black/40">Interne update</p>
                <form action={updateInquiryFormAction} className="space-y-3">
                  <input type="hidden" name="inquiryId" value={selectedInquiry.id} />
                  <div className="grid gap-3 md:grid-cols-[220px_1fr]">
                    <select
                      name="status"
                      defaultValue={selectedInquiry.status}
                      className="h-11 rounded-2xl border border-black/10 bg-white px-4 text-sm"
                    >
                      {statuses
                        .filter((status) => status !== "ALL")
                        .map((status) => (
                          <option key={status} value={status}>
                            {statusLabels[status]}
                          </option>
                        ))}
                    </select>
                    <Textarea
                      name="adminNote"
                      className="min-h-[90px]"
                      placeholder="Voeg interne notitie toe (optioneel)"
                    />
                  </div>
                  <Button type="submit" size="sm">
                    Update opslaan
                  </Button>
                </form>
              </section>

              <section className="space-y-3 rounded-2xl border border-black/10 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs uppercase tracking-[0.25em] text-black/40">Historie</p>
                  <form action={deleteInquiryFormAction}>
                    <input type="hidden" name="inquiryId" value={selectedInquiry.id} />
                    <Button type="submit" size="sm" variant="outline" className="border-red-300 text-red-700 hover:bg-red-50">
                      Verwijder aanvraag
                    </Button>
                  </form>
                </div>

                <div className="space-y-2">
                  <div className="rounded-2xl border border-black/10 bg-sand/30 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold tracking-[0.15em] text-black/50">
                        CUSTOMER_REQUEST
                      </p>
                      <p className="text-xs text-black/50">
                        {selectedInquiry.createdAt.toLocaleString("nl-NL")}
                      </p>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-brand-dark">
                      Nieuwe aanvraag: {selectedInquiry.serviceType}
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm text-black/80">
                      {selectedInquiry.message}
                    </p>
                  </div>

                  {selectedInquiry.messages.map((entry) => (
                    <div
                      key={entry.id}
                      className={`rounded-2xl border p-3 ${
                        entry.type === "OUTBOUND_EMAIL"
                          ? "border-brand/20 bg-accent/20"
                          : entry.type === "INTERNAL_NOTE"
                            ? "border-black/10 bg-sand/30"
                            : "border-black/10 bg-white"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold tracking-[0.15em] text-black/50">
                          {entry.type}
                        </p>
                        <p className="text-xs text-black/50">
                          {entry.createdAt.toLocaleString("nl-NL")}
                        </p>
                      </div>
                      {entry.subject ? (
                        <p className="mt-1 text-sm font-semibold text-brand-dark">{entry.subject}</p>
                      ) : null}
                      <p className="mt-1 whitespace-pre-line text-sm text-black/80">{entry.body}</p>
                    </div>
                  ))}

                  {!selectedInquiry.messages.length ? (
                    <p className="text-sm text-black/60">Nog geen extra updates.</p>
                  ) : null}
                </div>
              </section>
            </article>
          ) : (
            <div className="rounded-3xl border border-black/10 bg-white p-8 text-sm text-black/60">
              Kies links een aanvraag om details te bekijken.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
