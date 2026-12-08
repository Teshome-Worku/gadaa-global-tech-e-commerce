"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, LockKeyhole, Mail } from "lucide-react";

let recoveryClient: SupabaseClient | null = null;
function getRecoveryClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return null;
  recoveryClient ??= createClient(url, anon, {
    auth: { flowType: "implicit", detectSessionInUrl: true, persistSession: false, autoRefreshToken: false },
  });
  return recoveryClient;
}

export function ResetStaffPasswordView() {
  const [client] = useState(getRecoveryClient);
  const [email, setEmail] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loadingLink, setLoadingLink] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [complete, setComplete] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!client) {
      setMessage("Password recovery is not configured. Contact a Gadaa administrator.");
      setLoadingLink(false);
      return;
    }
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const authError = hash.get("error_description");
    if (authError) {
      setMessage(decodeURIComponent(authError.replace(/\+/g, " ")));
      setLoadingLink(false);
    }
    let fallback: number | undefined;
    const { data } = client.auth.onAuthStateChange((event, session) => {
      if (session?.access_token && (event === "PASSWORD_RECOVERY" || hash.get("type") === "recovery")) {
        if (fallback) window.clearTimeout(fallback);
        setAccessToken(session.access_token);
        setLoadingLink(false);
        setMessage("");
      }
    });
    void client.auth.getSession().then(({ data: sessionData }) => {
      if (sessionData.session?.access_token && hash.get("type") === "recovery") {
        setAccessToken(sessionData.session.access_token);
        setLoadingLink(false);
      } else {
        fallback = window.setTimeout(() => setLoadingLink(false), 1200);
      }
    });
    return () => {
      if (fallback) window.clearTimeout(fallback);
      data.subscription.unsubscribe();
    };
  }, [client]);

  const requestReset = async (event: FormEvent) => {
    event.preventDefault();
    if (!client || submitting) return;
    setSubmitting(true);
    setMessage("");
    try {
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
      if (!siteUrl) throw new Error("Password recovery is not configured. Contact a Gadaa administrator.");
      const { error } = await client.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: new URL("/auth/reset-password", siteUrl).toString(),
      });
      if (error) throw error;
      setSent(true);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not request a password reset.");
    } finally {
      setSubmitting(false);
    }
  };

  const updatePassword = async (event: FormEvent) => {
    event.preventDefault();
    if (!accessToken || submitting) return;
    if (password.length < 10) { setMessage("Use a password with at least 10 characters."); return; }
    if (password !== confirmPassword) { setMessage("The passwords do not match."); return; }
    setSubmitting(true);
    setMessage("");
    try {
      const response = await fetch("/api/staff/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken, password }),
        cache: "no-store",
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error ?? "Could not update your password.");
      setComplete(true);
      window.setTimeout(() => { window.location.href = "/admin/login?passwordReset=1"; }, 1200);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update your password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">{accessToken ? <LockKeyhole className="h-6 w-6" /> : <Mail className="h-6 w-6" />}</span>
        <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-blue-700">Gadaa Global Technologies</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{accessToken ? "Choose a new password" : "Reset your password"}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">{accessToken ? "Set a new password for your staff account." : "Enter your staff email and we’ll send a secure recovery link if the account is eligible."}</p>
        {message && <div role="alert" className="mt-5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{message}</div>}
        {complete ? <div role="status" className="mt-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"><CheckCircle2 className="h-4 w-4" />Password updated. Taking you to sign in…</div> :
          accessToken ? <form onSubmit={updatePassword} className="mt-6 space-y-4">
            <div><label htmlFor="reset-password" className="mb-1.5 block text-sm font-medium text-slate-700">New password</label><input id="reset-password" type="password" autoComplete="new-password" minLength={10} maxLength={200} required value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500" /><p className="mt-1 text-xs text-slate-500">At least 10 characters.</p></div>
            <div><label htmlFor="reset-confirm-password" className="mb-1.5 block text-sm font-medium text-slate-700">Confirm password</label><input id="reset-confirm-password" type="password" autoComplete="new-password" minLength={10} maxLength={200} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500" /></div>
            <button type="submit" disabled={submitting} className="min-h-11 w-full rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{submitting ? "Updating password…" : "Update password"}</button>
          </form> : loadingLink ? <div className="mt-6 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">Checking your recovery link…</div> : sent ? <div role="status" className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">If that email is linked to a staff account, a recovery link will arrive shortly.</div> : <form onSubmit={requestReset} className="mt-6 space-y-4">
            <div><label htmlFor="reset-email" className="mb-1.5 block text-sm font-medium text-slate-700">Staff email</label><input id="reset-email" type="email" autoComplete="email" required maxLength={160} value={email} onChange={(event) => setEmail(event.target.value)} className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500" /></div>
            <button type="submit" disabled={submitting || !client} className="min-h-11 w-full rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{submitting ? "Sending recovery link…" : "Send recovery link"}</button>
          </form>}
        <Link href="/admin/login" className="mt-6 inline-flex text-sm font-semibold text-blue-700 hover:underline">Back to staff sign in</Link>
      </section>
    </main>
  );
}

