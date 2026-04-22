import { redirect } from "next/navigation";

import LoginForm from "@/components/admin/login-form";
import { getAdminSession } from "@/lib/auth";

export default async function LoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-sand px-4">
      <div className="w-full max-w-md rounded-3xl border border-black/5 bg-white p-8 shadow-card">
        <p className="text-xs uppercase tracking-[0.3em] text-black/40">Admin login</p>
        <h1 className="mt-3 font-serif text-2xl text-brand-dark">atelierfernfashion</h1>
        <p className="mt-2 text-sm text-black/60">Log in met je pincode om de site te beheren.</p>
        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
