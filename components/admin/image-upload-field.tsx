"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type ImageUploadFieldProps = {
  name: string;
  label: string;
  accept?: string;
};

export default function ImageUploadField({
  name,
  label,
  accept = "image/png,image/jpeg,image/webp"
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  const syncInputFiles = (nextFiles: File[]) => {
    const input = inputRef.current;
    if (!input) {
      return;
    }

    const transfer = new DataTransfer();
    nextFiles.forEach((file) => transfer.items.add(file));
    input.files = transfer.files;
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.currentTarget.files ?? []);
    if (!selected.length) {
      return;
    }

    const nextFiles = [...files, ...selected];
    setFiles(nextFiles);
    syncInputFiles(nextFiles);
  };

  const removeAt = (index: number) => {
    const nextFiles = files.filter((_, itemIndex) => itemIndex !== index);
    setFiles(nextFiles);
    syncInputFiles(nextFiles);
  };

  return (
    <div className="space-y-3">
      <Label htmlFor={name}>{label}</Label>
      <input
        id={name}
        ref={inputRef}
        name={name}
        type="file"
        accept={accept}
        multiple
        onChange={handleFileChange}
        className="block w-full rounded-2xl border border-black/10 bg-white px-3 py-2 text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-brand file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-brand-dark"
      />

      {previewUrls.length ? (
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {previewUrls.map((previewUrl, index) => (
            <div
              key={`${previewUrl}-${index}`}
              className="space-y-2 rounded-2xl border border-black/10 p-2"
            >
              <div className="relative h-28 overflow-hidden rounded-xl bg-sand">
                <Image
                  src={previewUrl}
                  alt={`Nieuwe upload ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="220px"
                  unoptimized
                />
              </div>
              <p className="truncate text-xs text-black/60" title={files[index]?.name}>
                {files[index]?.name}
              </p>
              <Button type="button" size="sm" variant="ghost" onClick={() => removeAt(index)}>
                Verwijder
              </Button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
