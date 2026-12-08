import { requireAdminPageSession } from "@/lib/auth/adminAuth";
import { getAdminDashboardMetrics, getAdminOrderTrend } from "@/lib/services/admin/adminDashboardService";
import { AdminDashboardView } from "@/components/admin/AdminDashboardView";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [session, metrics, trend, sp] = await Promise.all([
    requireAdminPageSession(), getAdminDashboardMetrics(), getAdminOrderTrend("30"), searchParams,
  ]);
  return <AdminDashboardView user={session.user} metrics={metrics} initialTrend={trend} forbidden={sp.error === "forbidden"} />;
}
