import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentStaffSession } from "@/lib/auth/adminAuth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Staff Sign In | Gadaa Global Technologies",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getCurrentStaffSession();
  if (session) {
    redirect("/admin");
  }

  return <AdminLoginForm />;
}
