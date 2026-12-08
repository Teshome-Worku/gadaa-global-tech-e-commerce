"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Activity, Check, Clock3, Mail, MoreHorizontal, RefreshCw, Search, Send, Shield, ShieldCheck, UserRoundPlus, Users, X } from "lucide-react";
import type { StaffActivityPoint, StaffInvitationSummary, StaffUserSummary } from "@/lib/services/admin/adminStaffService";

interface Props {
  currentUserId: string;
  initialUsers: StaffUserSummary[];
  initialInvitations: StaffInvitationSummary[];
  initialActivity: StaffActivityPoint[];
}

const date = (value: string | null) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value)) : "Never signed in";

export function AdminStaffView({ currentUserId, initialUsers, initialInvitations, initialActivity }: Props) {
  const [users, setUsers] = useState(initialUsers);
  const [invitations, setInvitations] = useState(initialInvitations);
  const [activity] = useState(initialActivity);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"STAFF" | "ADMIN">("STAFF");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const filtered = useMemo(() => users.filter((user) => `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(query.trim().toLowerCase())), [users, query]);
  const active = users.filter((user) => user.isActive).length;
  const admins = users.filter((user) => user.role === "ADMIN").length;

  async function refresh() {
    const response = await fetch("/api/admin/staff", { cache: "no-store" });
    if (!response.ok) throw new Error("Could not refresh staff data.");
    const data = await response.json();
    setUsers(data.users);
    setInvitations(data.invitations);
  }

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/admin/staff", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, role }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Invitation could not be sent.");
      setMessage(`Invitation sent to ${data.invitation.email}.`); setName(""); setEmail(""); setOpen(false); await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Invitation could not be sent."); }
    finally { setBusy(false); }
  }

  async function updateUser(user: StaffUserSummary, change: { role?: "ADMIN" | "STAFF"; isActive?: boolean }) {
    const action = change.isActive === false ? "Deactivate" : change.isActive === true ? "Reactivate" : `Change ${user.name}'s role`;
    if (!window.confirm(`${action} ${change.isActive === undefined ? `to ${change.role}` : "this account"}?`)) return;
    setError(""); setMessage("");
    try {
      const response = await fetch(`/api/admin/staff/${user.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(change) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Staff account could not be updated.");
      await refresh(); setMessage("Staff account updated.");
    } catch (e) { setError(e instanceof Error ? e.message : "Staff account could not be updated."); }
  }

  async function updateInvitation(invitation: StaffInvitationSummary, action: "resend" | "cancel") {
    if (action === "cancel" && !window.confirm(`Cancel the invitation for ${invitation.name}?`)) return;
    setError(""); setMessage("");
    try {
      const response = await fetch("/api/admin/staff/invitations", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: invitation.id, action }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Invitation could not be updated.");
      await refresh(); setMessage(action === "resend" ? `Invitation resent to ${invitation.email}.` : "Invitation cancelled.");
    } catch (e) { setError(e instanceof Error ? e.message : "Invitation could not be updated."); }
  }

  return <div className="mx-auto max-w-[1500px] space-y-6 p-4 sm:p-6 lg:p-8">
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div><div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-700"><Users /></span><div><h1 className="text-2xl font-bold tracking-tight text-slate-900">Staff Access</h1><p className="mt-1 text-sm text-slate-500">Manage your team and control access to the Gadaa Operations Portal.</p></div></div></div>
      <button onClick={() => { setOpen(true); setError(""); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"><Send className="h-4 w-4" /> Invite Staff</button>
    </header>

    {(message || error) && <div role="status" className={`rounded-lg border px-4 py-3 text-sm ${error ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{error || message}</div>}

    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[
        { label: "Total Staff", value: users.length, icon: Users, tone: "blue" },
        { label: "Active Staff", value: active, icon: Check, tone: "green" },
        { label: "Pending Invitations", value: invitations.length, icon: Clock3, tone: "amber" },
        { label: "Administrators", value: admins, icon: ShieldCheck, tone: "violet" },
      ].map((metric) => {
        const tone = metric.tone === "green" ? "bg-emerald-50 text-emerald-600" : metric.tone === "amber" ? "bg-amber-50 text-amber-600" : metric.tone === "violet" ? "bg-violet-50 text-violet-600" : "bg-blue-50 text-blue-600";
        return <article key={metric.label} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><span className={`grid h-14 w-14 place-items-center rounded-full ${tone}`}><metric.icon className="h-6 w-6" /></span><div><p className="text-sm font-medium text-slate-500">{metric.label}</p><p className="mt-1 text-2xl font-bold text-slate-900">{metric.value}</p></div></article>;
      })}
    </section>

    <section className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)]">
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4"><div><h2 className="font-semibold text-slate-900">Staff Overview</h2><p className="mt-1 text-sm text-slate-500">Directory and account access</p></div><div className="flex gap-2"><label className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input aria-label="Search staff" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search staff..." className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm sm:w-52" /></label><button aria-label="Refresh staff" onClick={() => void refresh().catch((e) => setError(e.message))} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"><RefreshCw className="h-4 w-4" /></button></div></div>
        {filtered.length ? <div className="overflow-x-auto"><table className="w-full min-w-[730px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{["Staff Member", "Email", "Role", "Status", "Last Login", "Actions"].map((x) => <th key={x} className="px-4 py-3 font-semibold">{x}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((user) => <tr key={user.id} className="hover:bg-slate-50/70"><td className="px-4 py-3 font-medium text-slate-900">{user.name}{user.id === currentUserId && <span className="ml-2 text-xs text-slate-400">You</span>}</td><td className="px-4 py-3 text-slate-600">{user.email}</td><td className="px-4 py-3"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">{user.role === "ADMIN" ? "Administrator" : "Staff"}</span></td><td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${user.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{user.isActive ? "Active" : "Inactive"}</span></td><td className="px-4 py-3 text-slate-600">{date(user.lastLoginAt)}</td><td className="px-4 py-3"><details className="relative"><summary className="grid h-8 w-8 cursor-pointer list-none place-items-center rounded-md hover:bg-slate-100"><MoreHorizontal className="h-4 w-4" /></summary><div className="absolute right-0 z-10 mt-1 min-w-44 rounded-lg border border-slate-200 bg-white p-1 shadow-lg"><button onClick={() => void updateUser(user, { role: user.role === "ADMIN" ? "STAFF" : "ADMIN" })} className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-slate-50">Make {user.role === "ADMIN" ? "staff" : "administrator"}</button><button onClick={() => void updateUser(user, { isActive: !user.isActive })} className="block w-full rounded px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50">{user.isActive ? "Deactivate account" : "Reactivate account"}</button></div></details></td></tr>)}</tbody></table></div> : <div className="px-6 py-14 text-center"><Users className="mx-auto h-9 w-9 text-slate-300" /><h3 className="mt-3 font-semibold text-slate-900">{users.length ? "No staff members match your search." : "No staff members yet"}</h3><p className="mt-1 text-sm text-slate-500">{users.length ? "Try another name or email address." : "Invite your first team member to start building your Gadaa operations team."}</p>{users.length ? <button onClick={() => setQuery("")} className="mt-3 text-sm font-semibold text-blue-700">Clear search</button> : <button onClick={() => setOpen(true)} className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Invite Staff</button>}</div>}
      </article>
      <aside className="relative overflow-hidden rounded-xl bg-[#071a35] p-6 text-white shadow-sm sm:p-7"><div className="pointer-events-none absolute -right-12 -top-10 h-48 w-48 rounded-full border-[24px] border-blue-500/10" /><div className="relative"><span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/20 text-blue-200"><UserRoundPlus /></span><h2 className="mt-5 text-xl font-bold">Invite New Staff</h2><p className="mt-2 max-w-sm text-sm leading-6 text-slate-300">Send a secure invitation to a new team member. They will create their own password and access the portal with the role you assign.</p><button onClick={() => setOpen(true)} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-blue-50"><Send className="h-4 w-4" /> Invite Staff</button></div></aside>
    </section>

    <section className="grid gap-5 xl:grid-cols-2">
      <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-700"><Activity className="h-4 w-4" /></span><div><h2 className="font-semibold text-slate-900">Staff Activity</h2><p className="text-sm text-slate-500">Invitations sent and accepted</p></div></div>{activity.length ? <div className="mt-5 space-y-3">{activity.map((point) => <div key={point.date} className="grid grid-cols-[90px_1fr_100px] items-center gap-3 text-sm"><span className="text-slate-500">{date(point.date)}</span><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{ width: `${Math.min(100, point.invited * 12)}%` }} /></div><span className="text-right text-slate-600">{point.invited} sent · {point.accepted} accepted</span></div>)}</div> : <div className="py-12 text-center"><Activity className="mx-auto h-8 w-8 text-slate-300" /><h3 className="mt-3 font-medium text-slate-800">Staff activity will appear here</h3><p className="mt-1 text-sm text-slate-500">Activity insights will become available as your team grows.</p></div>}</article>
      <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-amber-50 text-amber-700"><Clock3 className="h-4 w-4" /></span><div><h2 className="font-semibold text-slate-900">Pending Invitations</h2><p className="text-sm text-slate-500">Outstanding team invitations</p></div></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{invitations.length}</span></div>{invitations.length ? <div className="mt-4 divide-y divide-slate-100">{invitations.map((invitation) => <div key={invitation.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-blue-50 text-blue-700"><Mail className="h-4 w-4" /></span><div><p className="font-semibold text-slate-900">{invitation.name}</p><p className="text-sm text-slate-500">{invitation.email} · {invitation.role === "ADMIN" ? "Administrator" : "Staff"}</p><p className="mt-1 text-xs text-slate-400">Invited {date(invitation.sentAt)} · Expires {date(invitation.expiresAt)}</p></div></div><div className="flex gap-2"><button onClick={() => void updateInvitation(invitation, "resend")} className="rounded-md border border-slate-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50">Resend</button><button onClick={() => void updateInvitation(invitation, "cancel")} className="rounded-md border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50">Cancel</button></div></div>)}</div> : <div className="py-12 text-center"><Mail className="mx-auto h-8 w-8 text-slate-300" /><h3 className="mt-3 font-medium text-slate-800">No pending invitations</h3><p className="mt-1 text-sm text-slate-500">Invitations sent to new team members will appear here.</p></div>}</article>
    </section>

    {open && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) setOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="invite-title" className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between"><div><span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-blue-700"><Shield className="h-5 w-5" /></span><h2 id="invite-title" className="mt-4 text-xl font-bold text-slate-900">Invite a team member</h2><p className="mt-1 text-sm text-slate-500">They’ll receive a secure link to create their password.</p></div><button aria-label="Close" disabled={busy} onClick={() => setOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X className="h-5 w-5" /></button></div><form onSubmit={invite} className="mt-6 space-y-4"><label className="block text-sm font-medium text-slate-700">Full name<input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3" placeholder="Employee name" /></label><label className="block text-sm font-medium text-slate-700">Email address<input required type="email" maxLength={160} value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3" placeholder="name@example.com" /></label><label className="block text-sm font-medium text-slate-700">Assigned role<select value={role} onChange={(e) => setRole(e.target.value as "STAFF" | "ADMIN")} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3"><option value="STAFF">Staff · Orders and inventory operations</option><option value="ADMIN">Administrator · Full access and staff management</option></select></label><div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end"><button type="button" disabled={busy} onClick={() => setOpen(false)} className="min-h-11 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700">Cancel</button><button type="submit" disabled={busy} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Sending…" : <><Send className="h-4 w-4" /> Send invitation</>}</button></div></form></section></div>}
  </div>;
}
