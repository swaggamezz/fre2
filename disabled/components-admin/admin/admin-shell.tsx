import type { ReactNode } from "react";

import Link from "next/link";

import { logoutAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

export default function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-sand">
      <header className="border-b border-black/5 bg-white/80">
        <div className="container flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-black/40">Admin</p>
            <p className="font-serif text-2xl text-brand-dark">atelierfernfashion</p>
          </div>
          <nav className="flex flex-wrap gap-3 text-sm">
            <Link href="/admin" className="rounded-full px-3 py-1 hover:bg-accent/60">
              Dashboard
            </Link>
            <Link href="/admin/portfolio/new" className="rounded-full px-3 py-1 hover:bg-accent/60">
              Nieuw portfolio
            </Link>
            <Link href="/admin/services/new" className="rounded-full px-3 py-1 hover:bg-accent/60">
              Nieuwe dienst
            </Link>
          </nav>
          <form action={logoutAction}>
            <Button variant="outline" size="sm" type="submit">
              Uitloggen
            </Button>
          </form>
        </div>
      </header>
      <main className="container py-10">{children}</main>
    </div>
  );
}
