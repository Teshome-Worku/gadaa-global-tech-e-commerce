"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, LockKeyhole, ShieldCheck } from "lucide-react";

interface AcceptInvitationViewProps {
  invitationId: string;
}

let browserSupabase: SupabaseClient | null = null;

function getBrowserSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  browserSupabase ??= createClient(url, anonKey, {
    auth: { flowType: "implicit", detectSessionInUrl: true, persistSession: false, autoRefreshToken: false },
  });
  return browserSupabase;
}

export function AcceptInvitationView({ invitationId }: AcceptInvitationViewProps) {
  const [accessToken, setAccessToken] = useState("");
  const [loadingLink, setLoadingLink] = useState(true);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const client = getBrowserSupabase();
    let fallbackTimer: number | undefined;
    if (!invitationId) {
      setMessage("This invitation link is missing its invitation reference.");
      setLoadingLink(false);
      return;
    }
    if (!client) {
      setMessage("Invitation setup is not configured. Please contact the Gadaa administrator.");
      setLoadingLink(false);
      return;
    }
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const authError = hash.get("error_description");
    if (authError) {
      setMessage(decodeURIComponent(authError.replace(/\+/g, " ")));
      setLoadingLink(false);
    }
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      if (session?.access_token) {
        if (fallbackTimer) window.clearTimeout(fallbackTimer);
        setAccessToken(session.access_token);
        setMessage("");
        setLoadingLink(false);
      }
    });
    void client.auth.getSession().then(({ data: sessionData, error }) => {
      if (sessionData.session?.access_token) {
        setAccessToken(sessionData.session.access_token);
        setLoadingLink(false);
      } else if (error) {
        setMessage("This invitation link is invalid or expired. Ask an administrator to send a new one.");
        setLoadingLink(false);
      } else if (!authError) {
        setMessage("Verifying the secure invitation link…");
        fallbackTimer = window.setTimeout(() => {
          setMessage("We could not verify this invitation. It may have expired; ask an administrator to resend it.");
          setLoadingLink(false);
        }, 5000);
      }
    });
    return () => {
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      data.subscription.unsubscribe();
    };
  }, [invitationId]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!accessToken || submitting) return;
    if (password.length < 10) {
      setMessage("Use a password with at least 10 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setMessage("The passwords do not match.");
      return;
    }
    setSubmitting(true);
    setMessage("");
    try {
      const response = await fetch("/api/staff/invitations/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invitationId, accessToken, password }),
        cache: "no-store",
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error ?? "Could not complete account setup.");
      setSuccess(true);
      window.setTimeout(() => { window.location.href = "/admin/login?invited=1"; }, 1200);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not complete account setup.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><ShieldCheck className="h-6 w-6" /></div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-blue-700">Gadaa Global Technologies</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Accept your invitation</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Set a password for your Gadaa Operations Portal account. Your assigned access is applied securely by the administrator.</p>
        {message && <div role="alert" className="mt-5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{message}</div>}
        {success ? <div role="status" className="mt-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"><CheckCircle2 className="h-4 w-4" />Account ready. Taking you to staff sign in…</div> :
          loadingLink ? <div className="mt-6 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">Verifying your secure invite…</div> :
          accessToken ? <form onSubmit={submit} className="mt-6 space-y-4">
            <div><label htmlFor="new-password" className="mb-1.5 block text-sm font-medium text-slate-700">Create password</label><div className="relative"><LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="new-password" type="password" autoComplete="new-password" minLength={10} maxLength={200} required value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-500" /></div><p className="mt-1 text-xs text-slate-500">At least 10 characters.</p></div>
            <div><label htmlFor="confirm-password" className="mb-1.5 block text-sm font-medium text-slate-700">Confirm password</label><input id="confirm-password" type="password" autoComplete="new-password" minLength={10} maxLength={200} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500" /></div>
            <button type="submit" disabled={submitting} className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{submitting ? "Setting up account…" : "Set password and continue"}</button>
          </form> : <Link href="/admin/login" className="mt-6 inline-flex text-sm font-semibold text-blue-700 hover:underline">Go to staff sign in</Link>}
      </section>
    </main>
  );
}

