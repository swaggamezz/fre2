"use client";

import { useMemo, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";

import { sendContact, type ContactState } from "@/app/(site)/contact/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ContactFormContent } from "@/lib/settings";

const initialState: ContactState | null = null;

function SubmitButton({ ui }: { ui: ContactFormContent }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? ui.submittingLabel : ui.submitLabel}
    </Button>
  );
}

export default function ContactForm({
  serviceOptions,
  defaultServiceType,
  quickActions,
  captchaEnabled,
  ui
}: {
  serviceOptions: string[];
  defaultServiceType?: string;
  quickActions: string[];
  captchaEnabled: boolean;
  ui: ContactFormContent;
}) {
  const [state, formAction] = useFormState(sendContact, initialState);
  const [serviceType, setServiceType] = useState(defaultServiceType ?? serviceOptions[0] ?? "");

  const options = useMemo(
    () => Array.from(new Set([...serviceOptions, ...quickActions])).filter(Boolean),
    [serviceOptions, quickActions]
  );

  return (
    <form className="space-y-5" action={formAction} encType="multipart/form-data">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">{ui.nameLabel}</Label>
          <Input id="name" name="name" placeholder={ui.namePlaceholder} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">{ui.emailLabel}</Label>
          <Input id="email" name="email" type="email" placeholder={ui.emailPlaceholder} required />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="phone">{ui.phoneLabel}</Label>
          <Input id="phone" name="phone" type="tel" placeholder={ui.phonePlaceholder} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="preferredDate">{ui.preferredDateLabel}</Label>
          <Input id="preferredDate" name="preferredDate" type="date" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="serviceType">{ui.serviceTypeLabel}</Label>
        <select
          id="serviceType"
          name="serviceType"
          value={serviceType}
          onChange={(event) => setServiceType(event.target.value)}
          className="h-11 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm"
          required
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        {quickActions.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setServiceType(preset)}
            className="rounded-full border border-brand/20 bg-accent/30 px-3 py-1 text-xs font-semibold text-brand-dark transition hover:bg-accent"
          >
            {preset}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">{ui.messageLabel}</Label>
        <Textarea
          id="message"
          name="message"
          placeholder={ui.messagePlaceholder}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="photo">{ui.photoLabel}</Label>
        <Input id="photo" name="photo" type="file" accept="image/png,image/jpeg,image/webp" />
      </div>

      <div className="hidden" aria-hidden="true">
        <Label htmlFor="website">Website</Label>
        <Input id="website" name="website" autoComplete="off" tabIndex={-1} />
      </div>

      {captchaEnabled ? (
        <div className="space-y-2">
          <Label htmlFor="captchaAnswer">{ui.captchaLabel}</Label>
          <Input
            id="captchaAnswer"
            name="captchaAnswer"
            placeholder={ui.captchaPlaceholder}
            required
          />
        </div>
      ) : null}

      {state ? (
        <p className={state.status === "error" ? "text-sm text-red-600" : "text-sm text-brand-dark"}>
          {state.message}
        </p>
      ) : null}

      <SubmitButton ui={ui} />
    </form>
  );
}
