import { requireAdminPageSession } from "@/lib/auth/adminAuth";
import { getStaffAccessSnapshot } from "@/lib/services/admin/adminStaffService";
import { AdminStaffView } from "@/components/admin/AdminStaffView";

export const dynamic = "force-dynamic";

export default async function AdminStaffPage() {
  const session = await requireAdminPageSession("ADMIN");
  const snapshot = await getStaffAccessSnapshot();

  return (
    <AdminStaffView
      currentUserId={session.user.id}
      initialUsers={snapshot.users}
      initialInvitations={snapshot.invitations}
      initialActivity={snapshot.activity}
    />
  );
}
