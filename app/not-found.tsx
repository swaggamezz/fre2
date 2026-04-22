import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center gap-6 py-16 text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-black/40">404</p>
      <h1 className="font-serif text-3xl text-brand-dark">Pagina niet gevonden</h1>
      <p className="text-sm text-black/60">Deze pagina bestaat niet (meer).</p>
      <Button asChild>
        <Link href="/">Terug naar home</Link>
      </Button>
    </div>
  );
}

