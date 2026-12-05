"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Boxes,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import type { AuthenticatedStaffUser } from "@/lib/auth/adminAuth";
import { CircularSpinner } from "@/components/ui/LoadingIndicators";

interface AdminShellProps {
  user: AuthenticatedStaffUser;
  children: React.ReactNode;
}

export function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navItems = [
    {
      href: "/admin",
      label: "Dashboard",
      icon: LayoutDashboard,
      active: pathname === "/admin",
    },
    {
      href: "/admin/orders",
      label: "Orders",
      icon: Package,
      active: pathname?.startsWith("/admin/orders"),
    },
    {
      href: "/admin/inventory",
      label: "Inventory",
      icon: Boxes,
      active: pathname?.startsWith("/admin/inventory"),
    },
    ...(user.role === "ADMIN"
      ? [
          {
            href: "/admin/staff",
            label: "Staff Access",
            icon: Users,
            active: pathname?.startsWith("/admin/staff"),
          },
        ]
      : []),
  ];

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", {
        method: "POST",
        cache: "no-store",
      });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-4 gap-6">
      <div className="flex flex-col gap-6">
        <Link
          href="/admin"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-2.5 pb-4 border-b border-light-primary-container"
        >
          <div className="w-9 h-9 rounded-sm bg-light-surface-container-lowest p-0.5 relative overflow-hidden shrink-0">
            <Image
              src="/images/gadaa-logo.png"
              alt="Gadaa Global Technologies"
              fill
              sizes="36px"
              className="object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="font-headline text-title-sm text-light-on-primary truncate">
              GADAA OPS
            </p>
            <p className="font-label text-[11px] text-light-on-primary-container uppercase tracking-wider">
              Business Portal
            </p>
          </div>
        </Link>

        <nav aria-label="Admin Navigation" className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded font-label text-label-lg transition-colors ${
                  item.active
                    ? "bg-light-secondary text-light-on-secondary"
                    : "text-light-on-primary-container hover:bg-light-primary-container hover:text-light-on-primary"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-3 pt-4 border-t border-light-primary-container">
        <div className="rounded bg-light-primary-container/80 p-3 flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-primary truncate">
              {user.name}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-light-secondary/30 text-light-on-primary font-label text-[10px] uppercase">
              <ShieldCheck className="w-3 h-3" aria-hidden="true" />
              {user.role}
            </span>
          </div>
          <span className="font-body text-body-sm text-light-on-primary-container truncate">
            {user.email}
          </span>
        </div>

        <Link
          href="/"
          className="flex items-center justify-center gap-2 px-3 py-2 rounded border border-light-primary-container text-light-on-primary-container hover:text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors"
        >
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
          <span>Public Storefront</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex items-center justify-center gap-2 px-3 py-2 rounded bg-light-error/90 hover:bg-light-error disabled:opacity-60 text-light-on-error font-label text-label-md transition-colors"
        >
          {loggingOut ? (
            <>
              <CircularSpinner size="xs" label="Signing out" />
              <span>Signing Out...</span>
            </>
          ) : (
            <>
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-light-primary text-light-on-primary border-r border-light-primary-container sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-light-primary text-light-on-primary border-b border-light-primary-container px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open admin menu"
            className="w-9 h-9 rounded border border-light-primary-container inline-flex items-center justify-center text-light-on-primary hover:bg-light-primary-container"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <p className="font-headline text-title-sm text-light-on-primary truncate">
              Gadaa Operations
            </p>
            <p className="font-label text-[11px] text-light-on-primary-container truncate">
              {user.name} ({user.role})
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          aria-label="Sign out"
          className="px-2.5 py-1.5 rounded border border-light-primary-container text-light-on-primary-container hover:text-light-on-primary font-label text-label-sm inline-flex items-center gap-1.5 shrink-0"
        >
          {loggingOut ? (
            <CircularSpinner size="xs" label="Signing out" />
          ) : (
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>Sign Out</span>
        </button>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-light-primary text-light-on-primary h-full flex flex-col">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close admin menu"
              className="absolute top-3 right-3 w-8 h-8 rounded border border-light-primary-container inline-flex items-center justify-center text-light-on-primary"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
