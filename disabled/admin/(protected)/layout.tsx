import type { ReactNode } from "react";

import AdminShell from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/auth";

export default function AdminLayout({
  children
}: {
  children: ReactNode;
}) {
  requireAdmin();
  return <AdminShell>{children}</AdminShell>;
}
