"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { CircularSpinner } from "@/components/ui/LoadingIndicators";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError("Please enter both your staff email and password.");
      return;
    }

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
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-surface flex flex-col justify-center px-4 py-10">
      <div className="max-w-md w-full mx-auto flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded border border-light-outline-variant bg-light-surface-container-lowest p-1 relative overflow-hidden">
            <Image
              src="/images/gadaa-logo.png"
              alt="Gadaa Global Technologies"
              fill
              sizes="48px"
              className="object-contain"
              priority
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center justify-center gap-1.5 text-label-sm font-label uppercase tracking-wider text-light-secondary">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Authorized Staff Only</span>
            </span>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Gadaa Operations Portal
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Sign in with your provisioned staff or administrator credentials.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-card flex flex-col gap-4"
        >
          {error && (
            <div
              role="alert"
              className="rounded border border-light-error bg-light-error-container/50 px-3.5 py-2.5 flex items-start gap-2 text-light-on-error-container"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="font-body text-body-sm">{error}</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-login-email"
              className="font-label text-label-md text-light-on-surface"
            >
              Staff Email
            </label>
            <input
              id="admin-login-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@gadaatech.com"
              className="h-11 px-3.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-secondary focus:ring-2 focus:ring-light-secondary/25"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-login-password"
              className="font-label text-label-md text-light-on-surface"
            >
              Password
            </label>
            <input
              id="admin-login-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="h-11 px-3.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-secondary focus:ring-2 focus:ring-light-secondary/25"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 w-full h-11 px-4 rounded bg-light-primary hover:bg-light-primary-container disabled:opacity-60 text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors"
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
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-light-secondary hover:underline"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Gadaa Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
