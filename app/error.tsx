"use client";

import { useEffect } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="nl">
      <body className="min-h-screen bg-sand font-sans antialiased">
        <div className="container flex min-h-[60vh] flex-col items-center justify-center gap-6 py-16 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-black/40">Oeps</p>
          <h1 className="font-serif text-3xl text-brand-dark">Er ging iets mis</h1>
          <p className="text-sm text-black/60">Probeer het opnieuw of ga terug naar home.</p>
          <div className="flex gap-3">
            <Button onClick={() => reset()}>Opnieuw proberen</Button>
            <Button asChild variant="outline">
              <Link href="/">Naar home</Link>
            </Button>
          </div>
        </div>
      </body>
    </html>
  );
}
