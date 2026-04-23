import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppointmentStatus } from "@prisma/client";

import {
  createAppointmentDraftAction,
  createGoogleCalendarEventAction,
  deleteAppointmentDraftAction,
  sendInquiryCustomerEmailAction,
  updateAppointmentDraftAction
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { featureFlags } from "@/lib/flags";
import { isGoogleCalendarEnabled } from "@/lib/google-calendar";
import { getAppointmentDrafts } from "@/lib/appointments";

const planningStatuses: Array<AppointmentStatus | "ALL"> = [
  "ALL",
  "DRAFT",
  "PROPOSED",
  "CONFIRMED",
  "CANCELLED"
];

const planningStatusLabels: Record<AppointmentStatus, string> = {
  DRAFT: "Concept",
  PROPOSED: "Voorgesteld",
  CONFIRMED: "Bevestigd",
  CANCELLED: "Geannuleerd"
};

async function updateAppointmentDraftFormAction(formData: FormData) {
  "use server";
  await updateAppointmentDraftAction(null, formData);
}

async function createAppointmentDraftFormAction(formData: FormData) {
  "use server";
  await createAppointmentDraftAction(null, formData);
}

async function createGoogleCalendarEventFormAction(formData: FormData) {
  "use server";
  await createGoogleCalendarEventAction(null, formData);
}

async function sendInquiryCustomerEmailFormAction(formData: FormData) {
  "use server";
  await sendInquiryCustomerEmailAction(null, formData);
}

async function deleteAppointmentDraftFormAction(formData: FormData) {
  "use server";
  const appointmentId = Number(formData.get("appointmentId"));
  if (!appointmentId) {
    return;
  }

  await deleteAppointmentDraftAction(appointmentId);
  redirect("/admin/planning");
}

function buildPlanningHref(
  current: {
    q?: string;
    status?: string;
    service?: string;
  },
  next: {
    id?: number | string;
    q?: string;
    status?: string;
    service?: string;
  }
) {
  const params = new URLSearchParams();
  const q = next.q ?? current.q;
  const status = next.status ?? current.status;
  const service = next.service ?? current.service;
  const id = next.id;

  if (q) {
    params.set("q", q);
  }
  if (status && status !== "ALL") {
    params.set("status", status);
  }
  if (service) {
    params.set("service", service);
  }
  if (id) {
    params.set("id", String(id));
  }

  const query = params.toString();
  return query ? `/admin/planning?${query}` : "/admin/planning";
}

export default async function AdminPlanningPage({
  searchParams
}: {
  searchParams?: { calendar?: string; id?: string; status?: string; q?: string; service?: string; mail?: string };
}) {
  const rawStatus = searchParams?.status as AppointmentStatus | "ALL" | undefined;
  const activeStatus = planningStatuses.includes(rawStatus ?? "ALL") ? rawStatus ?? "ALL" : "ALL";
  const activeQuery = typeof searchParams?.q === "string" ? searchParams.q.trim() : "";
  const activeService =
    typeof searchParams?.service === "string" ? searchParams.service.trim() : "";

  const [drafts, draftsForServices] = await Promise.all([
    getAppointmentDrafts({
      status: activeStatus,
      q: activeQuery || undefined,
      serviceType: activeService || undefined
    }),
    getAppointmentDrafts()
  ]);

  const serviceOptions = Array.from(
    new Set(draftsForServices.map((draft) => draft.inquiry?.serviceType ?? "").filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, "nl"));

  const selectedId = Number(searchParams?.id);
  const selectedDraft = drafts.find((draft) => draft.id === selectedId) ?? drafts[0] ?? null;

  const googleEnabled = isGoogleCalendarEnabled();
  const currentFilters = {
    q: activeQuery || undefined,
    status: activeStatus,
    service: activeService || undefined
  };

  const mailStatus =
    searchParams?.mail === "sent"
      ? "Bevestigingsmail is verstuurd."
      : searchParams?.mail === "failed"
        ? "Planning opgeslagen, maar mail versturen is mislukt."
        : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-black/40">Planning</p>
          <h1 className="mt-2 font-serif text-3xl text-brand-dark">Agenda</h1>
          <p className="mt-2 text-sm text-black/60">
            Overzicht van bevestigde/voorgestelde afspraken met snelle klant-opvolging.
          </p>
        </div>

        {googleEnabled ? (
          <Button asChild variant="outline">
            <Link href="/api/google/oauth/start">Koppel Google Calendar</Link>
          </Button>
        ) : (
          <p className="text-sm text-black/60">Google Calendar: niet geconfigureerd</p>
        )}
      </div>

      {searchParams?.calendar ? (
        <p className="rounded-2xl border border-black/10 bg-white px-4 py-2 text-sm text-black/60">
          Calendar status: {searchParams.calendar}
        </p>
      ) : null}

      {mailStatus ? (
        <p
          className={`rounded-2xl px-4 py-3 text-sm ${
            searchParams?.mail === "failed"
              ? "border border-red-200 bg-red-50 text-red-700"
              : "border border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {mailStatus}
        </p>
      ) : null}

      <form className="grid gap-3 rounded-3xl border border-black/5 bg-white p-4 shadow-card md:grid-cols-[1fr_190px_240px_auto]">
        <Input name="q" placeholder="Zoek op klant, dienst, locatie..." defaultValue={activeQuery} />
        <select
          name="status"
          defaultValue={activeStatus}
          className="h-11 rounded-2xl border border-black/10 bg-white px-4 text-sm"
        >
          <option value="ALL">Alle statussen</option>
          <option value="DRAFT">Concept</option>
          <option value="PROPOSED">Voorgesteld</option>
          <option value="CONFIRMED">Bevestigd</option>
          <option value="CANCELLED">Geannuleerd</option>
        </select>
        <select
          name="service"
          defaultValue={activeService}
          className="h-11 rounded-2xl border border-black/10 bg-white px-4 text-sm"
        >
          <option value="">Alle diensten</option>
          {serviceOptions.map((service) => (
            <option key={service} value={service}>
              {service}
            </option>
          ))}
        </select>
        <Button type="submit">Filter</Button>
      </form>

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <aside className="space-y-3">
          <section className="rounded-3xl border border-brand/10 bg-gradient-to-br from-accent/35 via-white to-sand/50 p-4 shadow-card">
            <p className="text-xs uppercase tracking-[0.3em] text-black/40">Nieuwe afspraak</p>
            <h2 className="mt-2 font-serif text-2xl text-brand-dark">Los item toevoegen</h2>
            <p className="mt-2 text-sm text-black/60">
              Voeg hier een losse afspraak toe die niet uit een aanvraag komt.
            </p>
            <form action={createAppointmentDraftFormAction} className="mt-4 space-y-3">
              <Input name="title" placeholder="Bijv. Stoffen ophalen of intake Breda" required />
              <Input name="proposedDate" type="datetime-local" />
              <Input name="location" defaultValue="op locatie" required />
              <Textarea
                name="notes"
                placeholder="Notities, adres, wat er meegenomen moet worden..."
                className="min-h-[96px]"
              />
              <Button type="submit" className="w-full">
                Afspraak toevoegen
              </Button>
            </form>
          </section>

          {drafts.map((draft) => {
            const href = buildPlanningHref(currentFilters, { id: draft.id });
            const isActive = selectedDraft?.id === draft.id;
            const displayTitle = draft.inquiry?.name ?? draft.title ?? "Losse planning";
            const displaySubtitle = draft.inquiry?.serviceType ?? draft.title ?? "Losse afspraak";
            return (
              <Link
                key={draft.id}
                href={href}
                className={`block rounded-3xl border bg-white p-4 shadow-card transition ${
                  isActive ? "border-brand" : "border-black/5 hover:border-brand/40"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-brand-dark">{displayTitle}</p>
                  <span className="rounded-full bg-accent/60 px-2 py-1 text-[11px] font-semibold text-brand-dark">
                    {planningStatusLabels[draft.status]}
                  </span>
                </div>
                <p className="mt-1 text-sm text-black/60">{displaySubtitle}</p>
                <p className="mt-1 text-xs text-black/50">
                  {draft.proposedDate
                    ? draft.proposedDate.toLocaleString("nl-NL")
                    : "Nog geen datum gekozen"}
                </p>
                <p className="mt-1 text-xs text-black/50">{draft.location}</p>
              </Link>
            );
          })}

          {!drafts.length ? (
            <p className="rounded-2xl border border-black/10 bg-white p-4 text-sm text-black/60">
              Geen planningitems gevonden.
            </p>
          ) : null}
        </aside>

        <section>
          {selectedDraft ? (
            <article className="space-y-6 rounded-3xl border border-black/5 bg-white p-6 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-3xl text-brand-dark">
                    {selectedDraft.inquiry?.name ?? selectedDraft.title ?? "Losse planning"}
                  </h2>
                  <p className="text-sm text-black/60">
                    {selectedDraft.inquiry?.serviceType ?? "Losse afspraak / intern planningitem"}
                  </p>
                  {selectedDraft.inquiry ? (
                    <p className="text-sm text-black/60">
                      {selectedDraft.inquiry.email}
                      {selectedDraft.inquiry.phone ? ` | ${selectedDraft.inquiry.phone}` : ""}
                    </p>
                  ) : selectedDraft.title ? (
                    <p className="text-sm text-black/60">{selectedDraft.title}</p>
                  ) : null}
                </div>
                <span className="rounded-full bg-accent/60 px-3 py-1 text-xs font-semibold text-brand-dark">
                  {planningStatusLabels[selectedDraft.status]}
                </span>
              </div>

              <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-[0.25em] text-black/40">
                    Aanvraag details
                  </p>
                  <p className="whitespace-pre-line rounded-2xl border border-black/10 bg-sand/40 p-4 text-sm text-black/80">
                    {selectedDraft.inquiry?.message ??
                      selectedDraft.notes ??
                      "Geen gekoppelde aanvraagtekst."}
                  </p>
                  {selectedDraft.inquiry ? (
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/admin/aanvragen?inquiry=${selectedDraft.inquiry.id}`}>
                        Open aanvraag
                      </Link>
                    </Button>
                  ) : null}
                </div>
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-[0.25em] text-black/40">Foto</p>
                  {selectedDraft.inquiry?.photoUrl ? (
                    <a
                      href={selectedDraft.inquiry.photoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block overflow-hidden rounded-2xl border border-black/10"
                    >
                      <Image
                        src={selectedDraft.inquiry.photoUrl}
                        alt={`Aanvraag foto van ${selectedDraft.inquiry.name}`}
                        width={1200}
                        height={900}
                        className="max-h-[260px] w-full object-cover"
                      />
                    </a>
                  ) : (
                    <p className="rounded-2xl border border-black/10 bg-sand/30 p-4 text-sm text-black/50">
                      Geen foto gekoppeld.
                    </p>
                  )}
                </div>
              </div>

              <section className="space-y-3 rounded-2xl border border-black/10 bg-sand/20 p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-black/40">Agenda bewerken</p>
                <form action={updateAppointmentDraftFormAction} className="space-y-3">
                  <input type="hidden" name="appointmentId" value={selectedDraft.id} />
                  <div className="grid gap-3 md:grid-cols-3">
                    <Input
                      name="title"
                      defaultValue={selectedDraft.title ?? ""}
                      placeholder="Titel van afspraak"
                    />
                    <Input
                      name="proposedDate"
                      type="datetime-local"
                      defaultValue={
                        selectedDraft.proposedDate
                          ? selectedDraft.proposedDate.toISOString().slice(0, 16)
                          : ""
                      }
                    />
                    <Input name="location" defaultValue={selectedDraft.location} required />
                  </div>
                  <div className="grid gap-3 md:grid-cols-1">
                    <select
                      name="status"
                      defaultValue={selectedDraft.status}
                      className="h-11 rounded-2xl border border-black/10 bg-white px-4 text-sm"
                    >
                      <option value="DRAFT">Concept</option>
                      <option value="PROPOSED">Voorgesteld</option>
                      <option value="CONFIRMED">Bevestigd</option>
                      <option value="CANCELLED">Geannuleerd</option>
                    </select>
                  </div>
                  <Textarea
                    name="notes"
                    defaultValue={selectedDraft.notes ?? ""}
                    placeholder="Interne notities planning"
                    className="min-h-[90px]"
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button type="submit">Planning opslaan</Button>
                    {featureFlags.googleCalendarEnabled ? (
                      <Button
                        type="submit"
                        variant="outline"
                        formAction={createGoogleCalendarEventFormAction}
                        name="appointmentId"
                        value={String(selectedDraft.id)}
                      >
                        Naar Google Calendar
                      </Button>
                    ) : null}
                  </div>
                </form>
              </section>

              {selectedDraft.inquiry ? (
                <section className="space-y-3 rounded-2xl border border-brand/20 bg-accent/20 p-4">
                  <p className="text-xs uppercase tracking-[0.25em] text-black/40">Mail naar klant</p>
                  <form action={sendInquiryCustomerEmailFormAction} className="space-y-3">
                    <input type="hidden" name="inquiryId" value={selectedDraft.inquiry.id} />
                    <input type="hidden" name="appointmentId" value={selectedDraft.id} />
                    <Input
                      name="subject"
                      defaultValue={`Update over je afspraak: ${selectedDraft.inquiry.serviceType}`}
                      required
                    />
                    <Textarea
                      name="message"
                      className="min-h-[110px]"
                      defaultValue={`Hoi ${selectedDraft.inquiry.name},\n\nHierbij een update over je afspraak.\n\nGroet,\nFern Fashion`}
                      required
                    />
                    <div className="grid gap-3 md:grid-cols-2">
                      <select
                        name="setStatus"
                        defaultValue="IN_PROGRESS"
                        className="h-11 rounded-2xl border border-black/10 bg-white px-4 text-sm"
                      >
                        <option value="IN_PROGRESS">Aanvraag op In behandeling</option>
                        <option value="DONE">Aanvraag op Afgerond</option>
                        <option value="KEEP">Aanvraagstatus ongewijzigd</option>
                      </select>
                      <label className="inline-flex h-11 items-center gap-2 rounded-2xl border border-black/10 bg-white px-4 text-sm text-black/70">
                        <input type="checkbox" name="confirmAppointment" value="true" />
                        Zet planning op CONFIRMED
                      </label>
                    </div>
                    <Button type="submit">Verstuur klantmail</Button>
                  </form>
                </section>
              ) : null}

              <section className="space-y-3 rounded-2xl border border-black/10 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs uppercase tracking-[0.25em] text-black/40">Historie</p>
                  <form action={deleteAppointmentDraftFormAction}>
                    <input type="hidden" name="appointmentId" value={selectedDraft.id} />
                    <Button type="submit" size="sm" variant="outline" className="border-red-300 text-red-700 hover:bg-red-50">
                      Verwijder planningitem
                    </Button>
                  </form>
                </div>

                {selectedDraft.inquiry ? (
                  <div className="space-y-2">
                    {selectedDraft.inquiry.messages.slice(-8).map((entry) => (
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
                    {!selectedDraft.inquiry.messages.length ? (
                      <p className="text-sm text-black/60">Nog geen updates.</p>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-sm text-black/60">Geen gekoppelde aanvraaghistorie.</p>
                )}
              </section>
            </article>
          ) : (
            <div className="rounded-3xl border border-black/10 bg-white p-8 text-sm text-black/60">
              Kies links een planningitem om details te bekijken.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
