import type { Metadata } from "next";
import { requireAdminPageSession } from "@/lib/auth/adminAuth";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Operations Portal | Gadaa Global Technologies",
  robots: { index: false, follow: false },
};

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminPageSession();
  return <AdminShell user={session.user}>{children}</AdminShell>;
}
