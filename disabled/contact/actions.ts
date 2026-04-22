"use server";

import { contactSchema } from "@/lib/validations";
import { sendContactEmail } from "@/lib/email";

export type ContactState = {
  status: "success" | "error";
  message: string;
};

const formError = (message: string): ContactState => ({
  status: "error",
  message
});

export async function sendContact(
  _: ContactState | null,
  formData: FormData
): Promise<ContactState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message")
  });

  if (!parsed.success) {
    return formError(parsed.error.errors[0]?.message ?? "Ongeldige invoer.");
  }

  const result = await sendContactEmail(parsed.data);
  if (!result.ok) {
    return formError(result.error ?? "Verzenden mislukt.");
  }

  return { status: "success", message: "Dankjewel! Ik kom zo snel mogelijk terug." };
}

