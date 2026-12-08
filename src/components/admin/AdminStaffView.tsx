"use client";

import { useState, type FormEvent } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import type { StaffUserSummary } from "@/lib/services/admin/adminStaffService";
import { CircularSpinner } from "@/components/ui/LoadingIndicators";

interface AdminStaffViewProps {
  currentUserId: string;
  initialUsers: StaffUserSummary[];
}

export function AdminStaffView({
  currentUserId,
  initialUsers,
}: AdminStaffViewProps) {
  const [users, setUsers] = useState<StaffUserSummary[]>(initialUsers);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"STAFF" | "ADMIN">("STAFF");
  const [password, setPassword] = useState("");
  const [creating, setCreating] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, role, password }),
        cache: "no-store",
      });

      const json = (await res.json().catch(() => null)) as {
        error?: string;
        user?: StaffUserSummary;
      } | null;

      if (!res.ok || !json?.user) {
        setFeedback({
          type: "error",
          message: json?.error ?? "Failed to create staff account.",
        });
        return;
      }

      setUsers((prev) => [...prev, json.user!]);
      setName("");
      setEmail("");
      setPassword("");
      setRole("STAFF");
      setFeedback({
        type: "success",
        message: `Created ${json.user.role} account for ${json.user.email}.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while creating staff account.",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (target: StaffUserSummary) => {
    if (togglingId) return;
    setTogglingId(target.id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/staff/${target.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !target.isActive }),
        cache: "no-store",
      });

      const json = (await res.json().catch(() => null)) as {
        error?: string;
        user?: StaffUserSummary;
      } | null;

      if (!res.ok || !json?.user) {
        setFeedback({
          type: "error",
          message: json?.error ?? "Failed to update account status.",
        });
        return;
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === json.user!.id ? json.user! : u))
      );
      setFeedback({
        type: "success",
        message: `${json.user.name} is now ${
          json.user.isActive ? "Active" : "Deactivated"
        }.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while updating account.",
      });
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-light-secondary" aria-hidden="true" />
          <h1 className="font-headline text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Staff Access
          </h1>
        </div>
        <p className="mt-1 font-body text-sm text-slate-500">
          Administrator-only provisioning and access management. No public
          registration exists.
        </p>
      </div>

      <section aria-label="Staff account summary" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[{label:"Total staff",value:users.length,style:"text-blue-600 bg-blue-50"},{label:"Active",value:users.filter((u)=>u.isActive).length,style:"text-emerald-600 bg-emerald-50"},{label:"Inactive",value:users.filter((u)=>!u.isActive).length,style:"text-amber-600 bg-amber-50"},{label:"Administrators",value:users.filter((u)=>u.role === "ADMIN").length,style:"text-violet-600 bg-violet-50"}].map((card)=><article key={card.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-xs font-medium text-slate-500">{card.label}</p><p className={`mt-2 inline-flex min-w-10 items-center justify-center rounded-lg px-2 py-1 text-2xl font-bold tabular-nums ${card.style}`}>{card.value}</p></article>)}
      </section>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded border px-4 py-3 flex items-center gap-2.5 ${
            feedback.type === "error"
              ? "border-light-error bg-light-error-container/50 text-light-on-error-container"
              : "border-success/40 bg-success-container text-on-success-container"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span className="font-body text-body-md">{feedback.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Existing Staff List */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-title-md text-light-on-surface pb-2 border-b border-light-surface-container">
            Authorized Accounts ({users.length})
          </h2>

          <ul className="divide-y divide-light-surface-container">
            {users.map((u) => {
              const isSelf = u.id === currentUserId;
              return (
                <li
                  key={u.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-headline text-title-sm text-light-on-surface">
                        {u.name}
                      </span>
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full font-label text-[11px] ${
                          u.role === "ADMIN"
                            ? "bg-light-primary text-light-on-primary"
                            : "bg-light-surface-container text-light-on-surface"
                        }`}
                      >
                        {u.role}
                      </span>
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full font-label text-[11px] ${
                          u.isActive
                            ? "bg-success-container text-on-success-container"
                            : "bg-light-error-container text-light-on-error-container"
                        }`}
                      >
                        {u.isActive ? "Active" : "Disabled"}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {u.email}
                    </p>
                  </div>

                  {!isSelf && (
                    <button
                      type="button"
                      disabled={togglingId === u.id}
                      onClick={() => void handleToggleActive(u)}
                      className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-secondary font-label text-label-sm inline-flex items-center gap-1.5 w-fit shrink-0"
                    >
                      {togglingId === u.id && (
                        <CircularSpinner size="xs" label="Updating account" />
                      )}
                      <span>{u.isActive ? "Deactivate" : "Reactivate"}</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {/* Add Staff Form */}
        <form
          onSubmit={handleCreate}
          className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col gap-4"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-light-surface-container">
            <UserPlus className="w-4 h-4 text-light-secondary" aria-hidden="true" />
            <h2 className="font-headline text-title-md text-light-on-surface">
              Add Staff Account
            </h2>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="staff-name"
              className="font-label text-label-sm text-light-on-surface"
            >
              Full Name
            </label>
            <input
              id="staff-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="staff-email"
              className="font-label text-label-sm text-light-on-surface"
            >
              Email
            </label>
            <input
              id="staff-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="staff-role"
              className="font-label text-label-sm text-light-on-surface"
            >
              Role
            </label>
            <select
              id="staff-role"
              value={role}
              onChange={(e) => setRole(e.target.value as "STAFF" | "ADMIN")}
              className="h-10 px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
            >
              <option value="STAFF">STAFF (Orders &amp; Stock Adjustments)</option>
              <option value="ADMIN">ADMIN (Full Operations &amp; Access)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="staff-password"
              className="font-label text-label-sm text-light-on-surface"
            >
              Initial Password (min 10 characters)
            </label>
            <input
              id="staff-password"
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
            />
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full h-10 px-4 rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-label text-label-md inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {creating && (
              <CircularSpinner size="xs" label="Creating account" />
            )}
            <span>Create Staff Account</span>
          </button>
        </form>
      </div>
    </div>
  );
}
