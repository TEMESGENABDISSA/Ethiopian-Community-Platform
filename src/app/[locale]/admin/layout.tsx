import { requireAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/features/admin/AdminShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin("/admin");
  return <AdminShell>{children}</AdminShell>;
}
