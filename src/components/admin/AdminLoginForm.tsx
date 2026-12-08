"use client";

import { useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
} from "lucide-react";
import { STORE_INFO } from "@/lib/types/catalog";
import { CircularSpinner } from "@/components/ui/LoadingIndicators";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current || submitting) return;

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError("Please enter both your staff email and password.");
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password }),
        cache: "no-store",
      });

      const payload = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!res.ok) {
        setError(payload?.error ?? "Invalid email or password.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D1017] text-[#F3F4F6] flex flex-col lg:grid lg:grid-cols-2 overflow-x-hidden">
      {/* Mobile Top Header Bar (Stitch Mobile Reference) */}
      <header className="lg:hidden flex items-center justify-between gap-3 px-4 py-3 bg-[#0D1017] border-b border-white/10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-label text-label-md text-[#E5E7EB] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] rounded-sm px-1 py-0.5"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Back to Gadaa Storefront</span>
        </Link>

        <div className="inline-flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-full bg-white p-0.5 relative overflow-hidden">
            <Image
              src="/images/gadaa-emblem.png"
              alt="Gadaa Global Technologies"
              fill
              sizes="32px"
              className="object-contain"
              priority
            />
          </div>
          <span className="font-label text-label-sm text-white/90 tracking-wider uppercase">
            {STORE_INFO.code}
          </span>
        </div>
      </header>

      {/* Desktop Left Showcase Panel (Stitch Desktop Split-Screen Reference) */}
      <aside className="hidden lg:flex relative min-h-screen bg-[#090C12] overflow-hidden border-r border-white/10">
        <Image
          src="/images/gadaa-storefront.png"
          alt="Gadaa Global Technologies storefront at Bole, Oromia Building, Addis Ababa"
          fill
          priority
          sizes="50vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#090C12]/95 via-[#090C12]/65 to-transparent"
        />

        <div className="relative z-10 flex flex-col justify-between p-8 xl:p-10 w-full">
          {/* Top-Left Brand Pill */}
          <div className="inline-flex items-center gap-3 self-start px-3.5 py-2 rounded-lg bg-[#141821]/90 backdrop-blur-md border border-white/15 shadow-card">
            <div className="w-10 h-10 rounded-full bg-white p-0.5 relative overflow-hidden shrink-0">
              <Image
                src="/images/gadaa-emblem.png"
                alt="Gadaa Global Technologies logo"
                fill
                sizes="40px"
                className="object-contain"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-label-md font-bold tracking-wide text-white uppercase leading-tight">
                {STORE_INFO.shortName}
              </span>
              <span className="font-label text-[10px] tracking-wider text-[#94A3B8] uppercase leading-tight">
                {STORE_INFO.code}
              </span>
            </div>
          </div>

          {/* Bottom-Left Showroom Caption */}
          <div className="flex flex-col gap-3 max-w-lg">
            <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-[#111827]/85 backdrop-blur-sm border border-white/15 font-label text-label-sm text-[#93C5FD]">
              <Store className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Bole Showroom • Addis Ababa</span>
            </span>

            <h2 className="font-headline text-headline-md xl:text-headline-lg text-white leading-tight">
              {STORE_INFO.name}
            </h2>

            <p className="font-body text-body-md text-[#CBD5E1] leading-relaxed">
              Smartphones, laptops, printers, cameras, and accessories at{" "}
              {STORE_INFO.address}.
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 font-mono text-mono-sm text-[#94A3B8] tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                <span>{STORE_INFO.phoneDisplay}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                <span>{STORE_INFO.city}</span>
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Column (Desktop) / Stacked Main View (Mobile) */}
      <main className="flex-1 flex flex-col justify-between bg-[#14171E] px-4 py-5 sm:px-8 lg:px-10 xl:px-14 lg:py-7">
        {/* Desktop Top Utility Row */}
        <div className="hidden lg:flex items-center justify-between gap-4 text-body-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-[#9CA3AF] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] rounded-sm px-1 py-0.5"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Gadaa Storefront</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-[#93C5FD]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Authorized Staff Only</span>
          </span>
        </div>

        {/* Center Content Wrapper */}
        <div className="w-full max-w-[440px] mx-auto my-auto flex flex-col gap-4 py-2 lg:py-6">
          {/* Mobile Storefront Visual Card (Stitch Mobile Reference) */}
          <section
            aria-label="Gadaa Bole Showroom"
            className="lg:hidden rounded-xl overflow-hidden border border-white/10 bg-[#0F1218]"
          >
            <div className="relative w-full aspect-[16/9] bg-[#090C12]">
              <Image
                src="/images/gadaa-storefront.png"
                alt="Gadaa Global Technologies storefront at Bole, Oromia Building, Addis Ababa"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 440px"
                className="object-cover object-center"
              />
            </div>
            <div className="px-4 py-3.5 flex flex-col gap-1">
              <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-[#60A5FA]">
                Bole Showroom • Addis Ababa
              </span>
              <p className="font-headline text-title-md text-white">
                {STORE_INFO.name}
              </p>
              <p className="font-mono text-mono-sm text-[#9CA3AF] tabular-nums">
                {STORE_INFO.phoneDisplay}
              </p>
            </div>
          </section>

          {/* Dark Sign-In Card */}
          <section
            aria-labelledby="admin-login-heading"
            className="rounded-xl bg-[#1E2129] border border-white/10 p-5 sm:p-7 shadow-2xl flex flex-col gap-5"
          >
            <div className="flex flex-col gap-2">
              <span className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full bg-[#0266FF]/15 border border-[#0266FF]/35 font-label text-[11px] uppercase tracking-wider text-[#60A5FA]">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Authorized Staff Only</span>
              </span>
              <h1
                id="admin-login-heading"
                className="font-headline text-headline-sm sm:text-headline-md text-white tracking-tight"
              >
                Gadaa Operations Portal
              </h1>
              <p className="font-body text-body-sm text-[#9CA3AF]">
                Sign in with your provisioned staff or administrator credentials.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-4"
            >
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#F87171]/40 bg-[#7F1D1D]/30 px-3.5 py-2.5 flex items-start gap-2.5 text-[#FECACA]"
                >
                  <AlertTriangle
                    className="w-4 h-4 shrink-0 mt-0.5 text-[#FCA5A5]"
                    aria-hidden="true"
                  />
                  <span className="font-body text-body-sm">{error}</span>
                </div>
              )}

              {/* Staff Email */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-login-email"
                  className="font-label text-label-md text-[#E5E7EB]"
                >
                  Staff Email
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-login-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    disabled={submitting}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Staff email address"
                    className="w-full h-11 pl-10 pr-3.5 rounded-lg border border-white/10 bg-[#14171E] font-body text-body-md text-white placeholder:text-[#6B7280] focus:outline-none focus:border-[#0266FF] focus:ring-2 focus:ring-[#0266FF]/30 disabled:opacity-60 transition-colors"
                  />
                </div>
              </div>

              {/* Password with Visibility Toggle */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-login-password"
                  className="font-label text-label-md text-[#E5E7EB]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    disabled={submitting}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-11 pl-10 pr-11 rounded-lg border border-white/10 bg-[#14171E] font-body text-body-md text-white placeholder:text-[#6B7280] focus:outline-none focus:border-[#0266FF] focus:ring-2 focus:ring-[#0266FF]/30 disabled:opacity-60 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    disabled={submitting}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-md inline-flex items-center justify-center text-[#9CA3AF] hover:text-white hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={submitting}
                className="mt-1 w-full h-11 px-4 rounded-lg bg-[#0266FF] hover:bg-[#1D74FF] active:bg-[#0050CC] disabled:opacity-60 disabled:cursor-not-allowed text-white font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E2129]"
              >
                {submitting ? (
                  <>
                    <CircularSpinner size="sm" label="Signing in" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" aria-hidden="true" />
                    <span>Sign In to Operations</span>
                  </>
                )}
              </button>
              <div className="flex justify-end">
                <Link href="/auth/reset-password" className="font-label text-label-sm text-blue-300 underline-offset-4 hover:text-white hover:underline">
                  Forgot password?
                </Link>
              </div>
            </form>

            {/* Divider */}
            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t border-white/10" />
              <span className="shrink mx-3 font-label text-[11px] uppercase tracking-wider text-[#6B7280]">
                OR
              </span>
              <div className="flex-grow border-t border-white/10" />
            </div>

            {/* Secondary Storefront Link */}
            <Link
              href="/"
              className="w-full h-10 px-4 rounded-lg border border-white/15 bg-transparent hover:bg-white/5 text-[#E5E7EB] hover:text-white font-label text-label-md inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Gadaa Storefront</span>
            </Link>

            <p className="font-body text-body-sm text-[#9CA3AF] text-center">
              Provisioned staff access only. Contact your administrator for
              access.
            </p>
          </section>
        </div>

        {/* Desktop Bottom Footer */}
        <footer className="hidden lg:flex items-center justify-between gap-4 pt-4 border-t border-white/5 text-body-sm text-[#6B7280]">
          <span>{STORE_INFO.name}</span>
          <span>Addis Ababa, Ethiopia</span>
        </footer>
      </main>
    </div>
  );
}
