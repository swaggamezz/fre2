import type { ReactNode } from "react";

import Link from "next/link";

import { logoutAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

const adminNav = [
  { href: "/admin", label: "Overzicht" },
  { href: "/admin/content", label: "Site content" },
  { href: "/admin/services", label: "Diensten" },
  { href: "/admin/prijslijsten", label: "Prijslijsten" },
  { href: "/admin/portfolio", label: "Portfolio" },
  { href: "/admin/aanvragen", label: "Aanvragen" },
  { href: "/admin/planning", label: "Planning" }
];

export default function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-sand">
      <header className="border-b border-black/5 bg-white/90 backdrop-blur">
        <div className="container flex flex-col gap-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-black/40">Admin</p>
              <p className="font-serif text-2xl text-brand-dark">atelierfernfashion</p>
            </div>

            <form action={logoutAction}>
              <Button variant="outline" size="sm" type="submit">
                Uitloggen
              </Button>
            </form>
          </div>

          <nav className="flex flex-wrap gap-2">
            {adminNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full border border-black/10 bg-white px-3 py-1 text-sm transition hover:bg-accent/60"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="container py-8">{children}</main>
    </div>
  );
}
