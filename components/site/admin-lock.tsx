"use client";

import { useEffect, useState } from "react";
import { Lock, X } from "lucide-react";

import LoginForm from "@/components/admin/login-form";

export default function AdminLock() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Admin login"
        onClick={() => setOpen(true)}
        className="rounded-full border border-black/10 p-2 text-brand-dark transition hover:bg-accent"
      >
        <Lock className="h-4 w-4" />
      </button>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-black/5 bg-white p-6 shadow-card"
            role="dialog"
            aria-modal="true"
            aria-label="Admin login"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.3em] text-black/40">Admin</p>
              <button
                type="button"
                className="rounded-full border border-black/10 p-1 text-black/60 transition hover:bg-mist"
                onClick={() => setOpen(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-sm text-black/60">
              Log in om portfolio en diensten te beheren.
            </p>
            <div className="mt-5">
              <LoginForm />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
