"use client";

import { useState } from "react";
import Image from "next/image";

import type { PortfolioUiContent } from "@/lib/settings";
import { cn } from "@/lib/utils";

export default function PortfolioGallery({
  images,
  alt,
  ui
}: {
  images: string[];
  alt: string;
  ui: PortfolioUiContent;
}) {
  const validImages = images.filter(Boolean);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = validImages[activeIndex] ?? validImages[0];

  if (!validImages.length) {
    return (
      <div className="flex h-[420px] items-center justify-center rounded-3xl bg-mist text-sm text-black/50">
        {ui.noImageLabel}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative h-[420px] overflow-hidden rounded-3xl bg-mist shadow-card">
        <Image
          src={activeImage}
          alt={alt}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 55vw"
        />
      </div>
      {validImages.length > 1 ? (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {validImages.map((url, index) => (
            <button
              key={url}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={cn(
                "relative h-20 overflow-hidden rounded-2xl border border-black/5 bg-mist",
                activeIndex === index ? "ring-2 ring-brand" : "hover:ring-2 hover:ring-brand/30"
              )}
            >
              <Image src={url} alt={alt} fill className="object-cover" sizes="120px" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
