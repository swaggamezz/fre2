"use client";

import { useFormState, useFormStatus } from "react-dom";

import { type ActionState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type ServiceFormValues = {
  id?: number;
  title?: string;
  description?: string;
  priceNote?: string | null;
  orderIndex?: number;
};

type ServiceFormProps = {
  action: (state: ActionState | null, formData: FormData) => Promise<ActionState>;
  initialValues?: ServiceFormValues;
};

const initialState: ActionState | null = null;

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Opslaan..." : label}
    </Button>
  );
}

export default function ServiceForm({ action, initialValues }: ServiceFormProps) {
  const [state, formAction] = useFormState(action, initialState);

  return (
    <form action={formAction} className="space-y-6">
      {initialValues?.id ? (
        <input type="hidden" name="id" value={initialValues.id} />
      ) : null}
      <div className="space-y-2">
        <Label htmlFor="title">Titel</Label>
        <Input id="title" name="title" defaultValue={initialValues?.title ?? ""} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Beschrijving</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={initialValues?.description ?? ""}
          required
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="priceNote">Prijsindicatie</Label>
          <Input id="priceNote" name="priceNote" defaultValue={initialValues?.priceNote ?? ""} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="orderIndex">Volgorde</Label>
          <Input
            id="orderIndex"
            name="orderIndex"
            type="number"
            min="0"
            defaultValue={initialValues?.orderIndex ?? 0}
          />
        </div>
      </div>
      {state ? (
        <p className={state.status === "error" ? "text-sm text-red-600" : "text-sm text-brand-dark"}>
          {state.message}
        </p>
      ) : null}
      <SubmitButton label="Opslaan" />
    </form>
  );
}

