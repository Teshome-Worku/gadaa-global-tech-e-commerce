import { requireAdminPageSession } from "@/lib/auth/adminAuth";

export default async function AdminStaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdminPageSession("ADMIN");
  return <>{children}</>;
}
