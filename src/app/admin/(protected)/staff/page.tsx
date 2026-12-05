import { requireAdminPageSession } from "@/lib/auth/adminAuth";
import { listStaffUsers } from "@/lib/services/admin/adminStaffService";
import { AdminStaffView } from "@/components/admin/AdminStaffView";

export const dynamic = "force-dynamic";

export default async function AdminStaffPage() {
  const session = await requireAdminPageSession("ADMIN");
  const users = await listStaffUsers();

  return (
    <AdminStaffView
      currentUserId={session.user.id}
      initialUsers={users}
    />
  );
}
