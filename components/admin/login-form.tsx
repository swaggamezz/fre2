"use client";

import { useFormState, useFormStatus } from "react-dom";

import { loginAction, type AdminActionState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: AdminActionState | null = null;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? "Inloggen..." : "Inloggen"}
    </Button>
  );
}

export default function LoginForm() {
  const [state, formAction] = useFormState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="pin">Pincode</Label>
        <Input id="pin" name="pin" type="password" inputMode="numeric" pattern="[0-9]{4,6}" required />
      </div>
      {state ? (
        <p className={state.status === "error" ? "text-sm text-red-600" : "text-sm text-brand-dark"}>
          {state.message}
        </p>
      ) : null}
      <SubmitButton />
    </form>
  );
}

