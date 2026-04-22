"use client";

import { useFormState, useFormStatus } from "react-dom";

import { importPortfolioJson, type ActionState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

const initialState: ActionState | null = null;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="outline" disabled={pending}>
      {pending ? "Importeren..." : "Importeer portfolio.json"}
    </Button>
  );
}

export default function ImportPanel() {
  const [state, formAction] = useFormState(importPortfolioJson, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <SubmitButton />
      {state ? (
        <p className={state.status === "error" ? "text-sm text-red-600" : "text-sm text-brand-dark"}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

