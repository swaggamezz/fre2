"use client";

import Image from "next/image";
import { useFormState, useFormStatus } from "react-dom";

import { type ActionState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type PortfolioFormValues = {
  id?: number;
  title?: string;
  slug?: string;
  caption?: string | null;
  description?: string | null;
  tags?: string[];
  imageUrl?: string | null;
  imageUrls?: string[];
  type?: "IMAGE" | "VIDEO";
  source?: "INSTAGRAM_EXPORT" | "MANUAL";
  featured?: boolean;
};

type PortfolioFormProps = {
  action: (state: ActionState | null, formData: FormData) => Promise<ActionState>;
  initialValues?: PortfolioFormValues;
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

export default function PortfolioForm({ action, initialValues }: PortfolioFormProps) {
  const [state, formAction] = useFormState(action, initialState);

  return (
    <form action={formAction} className="space-y-6" encType="multipart/form-data">
      {initialValues?.id ? (
        <input type="hidden" name="id" value={initialValues.id} />
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">Titel</Label>
          <Input id="title" name="title" defaultValue={initialValues?.title ?? ""} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" name="slug" defaultValue={initialValues?.slug ?? ""} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="caption">Caption (kort)</Label>
        <Input id="caption" name="caption" defaultValue={initialValues?.caption ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Beschrijving</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={initialValues?.description ?? ""}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="tags">Tags (komma-gescheiden)</Label>
        <Input
          id="tags"
          name="tags"
          defaultValue={initialValues?.tags?.join(", ") ?? ""}
          placeholder="maatwerk, upcycle, repair"
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="type">Type</Label>
          <select
            id="type"
            name="type"
            defaultValue={initialValues?.type ?? "IMAGE"}
            className="h-11 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm"
          >
            <option value="IMAGE">Image</option>
            <option value="VIDEO">Video</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="source">Bron</Label>
          <select
            id="source"
            name="source"
            defaultValue={initialValues?.source ?? "MANUAL"}
            className="h-11 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm"
          >
            <option value="MANUAL">Handmatig</option>
            <option value="INSTAGRAM_EXPORT">Instagram export</option>
          </select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="imageUrl">Cover afbeelding URL</Label>
        <Input id="imageUrl" name="imageUrl" defaultValue={initialValues?.imageUrl ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="imageUrls">Galerij URLs (komma-gescheiden)</Label>
        <Input
          id="imageUrls"
          name="imageUrls"
          defaultValue={initialValues?.imageUrls?.join(", ") ?? ""}
          placeholder="/uploads/foto-1.jpg, /uploads/foto-2.jpg"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="images">Nieuwe uploads</Label>
        <Input
          id="images"
          name="images"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
        />
      </div>
      {(initialValues?.imageUrls?.length || initialValues?.imageUrl) ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {(initialValues.imageUrls?.length
            ? initialValues.imageUrls
            : initialValues.imageUrl
              ? [initialValues.imageUrl]
              : []
          ).map((url) => (
            <div
              key={url}
              className="relative h-40 overflow-hidden rounded-2xl border border-black/5 bg-mist"
            >
              <Image src={url} alt={initialValues.title ?? ""} fill className="object-cover" />
            </div>
          ))}
        </div>
      ) : null}
      <label className="flex items-center gap-2 text-sm">
        <Checkbox name="featured" defaultChecked={initialValues?.featured ?? false} />
        Uitgelicht op de homepage
      </label>
      {state ? (
        <p className={state.status === "error" ? "text-sm text-red-600" : "text-sm text-brand-dark"}>
          {state.message}
        </p>
      ) : null}
      <SubmitButton label="Opslaan" />
    </form>
  );
}

