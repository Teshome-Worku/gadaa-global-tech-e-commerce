import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { StaffRole } from "@/generated/prisma/enums";
import { getPrismaClient, isDatabaseConfigured } from "@/lib/db/prisma";
import { verifyPassword } from "@/lib/auth/password";
import { getSupabaseAdminClient } from "@/lib/auth/supabaseAdmin";

export const STAFF_SESSION_COOKIE = "gadaa_staff_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export interface AuthenticatedStaffUser {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
}

export interface StaffSessionContext {
  sessionId: string;
  user: AuthenticatedStaffUser;
}

function hashSessionToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function buildSessionCookieOptions(expiresAt: Date) {
  return {
    name: STAFF_SESSION_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  };
}

export async function authenticateStaffUser(params: {
  email: string;
  password: string;
  userAgent?: string | null;
}): Promise<{
  ok: true;
  user: AuthenticatedStaffUser;
  rawToken: string;
  expiresAt: Date;
} | {
  ok: false;
  reason: string;
}> {
  if (!isDatabaseConfigured()) {
    return { ok: false, reason: "Database connection is not configured." };
  }

  const prisma = getPrismaClient();
  const normalizedEmail = params.email.trim().toLowerCase();

  const user = await prisma.staffUser.findUnique({
    where: { email: normalizedEmail },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      passwordHash: true,
      isActive: true,
      supabaseUserId: true,
    },
  });

  if (!user || !user.isActive) {
    return { ok: false, reason: "Invalid email or password." };
  }

  const valid = await verifyPassword(params.password, user.passwordHash);
  if (!valid) {
    return { ok: false, reason: "Invalid email or password." };
  }

  // Link existing local accounts to Supabase Auth after a successful local login.
  // Supabase remains optional for sign-in; this enables secure Auth recovery emails.
  if (!user.supabaseUserId && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const { data: authUser, error } = await getSupabaseAdminClient().auth.admin.createUser({
        email: user.email,
        password: params.password,
        email_confirm: true,
        user_metadata: { staff_user_id: user.id, app_name: "Gadaa Global Technologies" },
      });
      if (!error && authUser.user) {
        await prisma.staffUser.updateMany({
          where: { id: user.id, supabaseUserId: null },
          data: { supabaseUserId: authUser.user.id },
        });
      }
    } catch (error) {
      console.error("[authenticateStaffUser] Could not link Supabase recovery identity:", error);
    }
  }

  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.$transaction([
    prisma.staffSession.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
        userAgent: params.userAgent?.slice(0, 240) ?? null,
      },
    }),
    prisma.staffUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    }),
  ]);

  return {
    ok: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    rawToken,
    expiresAt,
  };
}

export async function getCurrentStaffSession(): Promise<StaffSessionContext | null> {
  if (!isDatabaseConfigured()) {
    return null;
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(STAFF_SESSION_COOKIE)?.value;
  if (!rawToken || rawToken.length < 20) {
    return null;
  }

  const tokenHash = hashSessionToken(rawToken);
  const prisma = getPrismaClient();

  const session = await prisma.staffSession.findUnique({
    where: { tokenHash },
    select: {
      id: true,
      expiresAt: true,
      revokedAt: true,
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
        },
      },
    },
  });

  if (
    !session ||
    session.revokedAt !== null ||
    session.expiresAt <= new Date() ||
    !session.user.isActive
  ) {
    return null;
  }

  return {
    sessionId: session.id,
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
    },
  };
}

export async function requireAdminPageSession(
  requiredRole?: StaffRole
): Promise<StaffSessionContext> {
  const session = await getCurrentStaffSession();
  if (!session) {
    redirect("/admin/login");
  }
  if (requiredRole && session.user.role !== requiredRole) {
    redirect("/admin?error=forbidden");
  }
  return session;
}

export async function requireAdminApiSession(requiredRole?: StaffRole): Promise<
  | { ok: true; session: StaffSessionContext }
  | { ok: false; response: NextResponse }
> {
  const session = await getCurrentStaffSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      ),
    };
  }

  if (requiredRole && session.user.role !== requiredRole) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Administrator privileges are required for this operation." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      ),
    };
  }

  return { ok: true, session };
}

export async function revokeCurrentStaffSession(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(STAFF_SESSION_COOKIE)?.value;
  if (!rawToken) return;

  const tokenHash = hashSessionToken(rawToken);
  const prisma = getPrismaClient();
  await prisma.staffSession.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
