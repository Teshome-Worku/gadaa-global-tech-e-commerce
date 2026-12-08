"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Boxes, ExternalLink, LayoutDashboard, LogOut, Menu, Package, ShieldCheck, Users, X, ChevronLeft, ChevronRight } from "lucide-react";
import type { AuthenticatedStaffUser } from "@/lib/auth/adminAuth";
import { CircularSpinner } from "@/components/ui/LoadingIndicators";

export function AdminShell({ user, children }: { user: AuthenticatedStaffUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, active: pathname === "/admin" },
    { href: "/admin/orders", label: "Orders", icon: Package, active: pathname?.startsWith("/admin/orders") },
    { href: "/admin/inventory", label: "Inventory", icon: Boxes, active: pathname?.startsWith("/admin/inventory") },
    ...(user.role === "ADMIN" ? [{ href: "/admin/staff", label: "Staff Access", icon: Users, active: pathname?.startsWith("/admin/staff") }] : []),
  ];
  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try { await fetch("/api/admin/auth/logout", { method: "POST", cache: "no-store" }); }
    finally { router.replace("/admin/login"); router.refresh(); }
  };
  const sidebar = (mobile = false) => <div className="flex h-full flex-col px-3 py-5">
    <Link href="/admin" onClick={() => setDrawerOpen(false)} className={`mb-8 flex items-center gap-3 px-2 ${collapsed && !mobile ? "justify-center" : ""}`}>
      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-white p-0.5"><Image src="/images/gadaa-emblem.png" alt="Gadaa Global Technologies" fill sizes="40px" className="object-contain"/></span>
      {(!collapsed || mobile) && <span className="min-w-0"><span className="block text-sm font-bold tracking-wide text-white">GADAA</span><span className="block text-[10px] uppercase tracking-[.18em] text-slate-400">Global Technologies</span></span>}
    </Link>
    <nav aria-label="Admin navigation" className="space-y-1">{navItems.map(({ href, label, icon: Icon, active }) => <Link key={href} href={href} onClick={() => setDrawerOpen(false)} title={collapsed && !mobile ? label : undefined} aria-current={active ? "page" : undefined} className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${collapsed && !mobile ? "justify-center" : ""} ${active ? "bg-blue-600 text-white shadow-sm shadow-blue-950/30" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}><Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true"/>{(!collapsed || mobile) && <span>{label}</span>}</Link>)}</nav>
    <div className="mt-auto space-y-3 border-t border-white/10 pt-4">
      <div className={`rounded-lg border border-white/10 bg-white/5 p-3 ${collapsed && !mobile ? "flex justify-center" : ""}`}>
        <div className="flex min-w-0 items-center gap-2.5"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-sm font-semibold text-blue-200">{user.name.split(/\s+/).map((v)=>v[0]).slice(0,2).join("").toUpperCase()}</span>{(!collapsed || mobile) && <span className="min-w-0"><span className="block truncate text-xs font-semibold text-white">{user.name}</span><span className="mt-0.5 flex items-center gap-1 text-[10px] text-slate-400"><ShieldCheck className="h-3 w-3"/>{user.role === "ADMIN" ? "Administrator" : "Staff"}</span></span>}</div>
        {(!collapsed || mobile) && <p className="mt-2 truncate text-[11px] text-slate-400">{user.email}</p>}
      </div>
      <Link href="/" onClick={() => setDrawerOpen(false)} title={collapsed && !mobile ? "Public storefront" : undefined} className={`flex items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white ${collapsed && !mobile ? "px-0" : ""}`}><ExternalLink className="h-4 w-4"/>{(!collapsed || mobile) && "Public Storefront"}</Link>
      <button type="button" onClick={handleLogout} disabled={loggingOut} title={collapsed && !mobile ? "Sign out" : undefined} className={`flex w-full items-center justify-center gap-2 rounded-lg border border-rose-400/25 px-3 py-2.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-60 ${collapsed && !mobile ? "px-0" : ""}`}>{loggingOut ? <CircularSpinner size="xs" label="Signing out"/> : <LogOut className="h-4 w-4"/>}{(!collapsed || mobile) && (loggingOut ? "Signing out…" : "Sign out")}</button>
    </div>
    {!mobile && <button type="button" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} className="absolute -right-3 top-16 hidden h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm hover:text-blue-700 lg:flex">{collapsed ? <ChevronRight className="h-4 w-4"/> : <ChevronLeft className="h-4 w-4"/>}</button>}
  </div>;
  return <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
    <aside className={`relative sticky top-0 hidden h-screen shrink-0 bg-[#071a35] transition-[width] duration-200 lg:block ${collapsed ? "w-[76px]" : "w-64"}`}>{sidebar()}</aside>
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden"><div className="flex min-w-0 items-center gap-3"><button type="button" onClick={()=>setDrawerOpen(true)} aria-label="Open admin menu" className="rounded-lg border border-slate-200 p-2 text-slate-700"><Menu className="h-5 w-5"/></button><span className="truncate text-sm font-semibold">Gadaa Operations</span></div><button type="button" onClick={handleLogout} disabled={loggingOut} aria-label="Sign out" className="rounded-lg p-2 text-slate-600">{loggingOut ? <CircularSpinner size="xs" label="Signing out"/> : <LogOut className="h-4 w-4"/>}</button></header>
    {drawerOpen && <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation menu"><button type="button" aria-label="Close menu" className="absolute inset-0 bg-slate-950/50" onClick={()=>setDrawerOpen(false)}/><aside className="relative h-full w-72 max-w-[85vw] bg-[#071a35]">{sidebar(true)}<button type="button" onClick={()=>setDrawerOpen(false)} aria-label="Close admin menu" className="absolute right-3 top-3 rounded-md p-1.5 text-slate-400 hover:text-white"><X className="h-4 w-4"/></button></aside></div>}
    <main className="min-w-0 flex-1 p-4 sm:p-6 xl:p-8"><div className="mx-auto w-full max-w-[1500px]">{children}</div></main>
  </div>;
}
