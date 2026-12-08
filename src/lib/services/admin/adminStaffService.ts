import "server-only";
import { Prisma, StaffInvitationStatus, StaffRole } from "@/generated/prisma/client";
import { getPrismaClient, isDatabaseConfigured } from "@/lib/db/prisma";
import { AdminOperationError } from "@/lib/services/admin/adminErrors";
import { getSupabaseAdminClient, getStaffInvitationRedirectUrl } from "@/lib/auth/supabaseAdmin";
import type { AuthenticatedStaffUser } from "@/lib/auth/adminAuth";
import crypto from "node:crypto";
import { hashPassword } from "@/lib/auth/password";

export interface StaffUserSummary {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface StaffInvitationSummary {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
  status: StaffInvitationStatus;
  sentAt: string;
  expiresAt: string;
}

export interface StaffActivityPoint {
  date: string;
  invited: number;
  accepted: number;
}

export async function listStaffUsers(): Promise<StaffUserSummary[]> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database connection is not configured.");
  }

  const prisma = getPrismaClient();
  const rows = await prisma.staffUser.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  return rows.map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    isActive: u.isActive,
    lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
    createdAt: u.createdAt.toISOString(),
  }));
}

export async function setStaffUserActive(params: {
  targetUserId: string;
  actorUserId: string;
  isActive: boolean;
}): Promise<StaffUserSummary> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database connection is not configured.");
  }

  if (params.targetUserId === params.actorUserId && !params.isActive) {
    throw new AdminOperationError(
      400,
      "CANNOT_DEACTIVATE_SELF",
      "You cannot deactivate your own active administrator account."
    );
  }

  const prisma = getPrismaClient();
  const updated = await prisma.$transaction(async (tx) => {
    const existing = await tx.staffUser.findUnique({ where: { id: params.targetUserId }, select: { role: true, isActive: true } });
    if (!existing) throw new AdminOperationError(404, "STAFF_NOT_FOUND", "Staff user not found.");
    if (existing.role === StaffRole.ADMIN && existing.isActive && !params.isActive) {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext('gadaa-staff-admin-access'))`;
      const activeAdmins = await tx.staffUser.count({ where: { role: StaffRole.ADMIN, isActive: true } });
      if (activeAdmins <= 1) throw new AdminOperationError(409, "LAST_ACTIVE_ADMIN", "The last active administrator must remain active.");
    }
    const row = await tx.staffUser.update({
      where: { id: params.targetUserId }, data: { isActive: params.isActive },
      select: { id: true, email: true, name: true, role: true, isActive: true, lastLoginAt: true, createdAt: true },
    });
    if (!params.isActive) await tx.staffSession.updateMany({ where: { userId: params.targetUserId, revokedAt: null }, data: { revokedAt: new Date() } });
    return row;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

  return { id: updated.id, email: updated.email, name: updated.name, role: updated.role, isActive: updated.isActive, lastLoginAt: updated.lastLoginAt?.toISOString() ?? null, createdAt: updated.createdAt.toISOString() };
}

const INVITATION_LIFETIME_MS = 60 * 60 * 1000;

export async function getStaffAccessSnapshot() {
  if (!isDatabaseConfigured()) throw new Error("Database connection is not configured.");
  const prisma = getPrismaClient();
  const now = new Date();
  await prisma.staffInvitation.updateMany({
    where: { status: StaffInvitationStatus.PENDING, expiresAt: { lte: now } },
    data: { status: StaffInvitationStatus.EXPIRED },
  });
  const [users, invitations, activityRows] = await Promise.all([
    prisma.staffUser.findMany({
      orderBy: [{ role: "asc" }, { createdAt: "asc" }],
      select: { id: true, email: true, name: true, role: true, isActive: true, lastLoginAt: true, createdAt: true },
    }),
    prisma.staffInvitation.findMany({
      where: { status: StaffInvitationStatus.PENDING, expiresAt: { gt: now } },
      orderBy: { sentAt: "desc" },
      select: { id: true, email: true, name: true, role: true, status: true, sentAt: true, expiresAt: true },
    }),
    prisma.$queryRawUnsafe<Array<{ date: string; invited: bigint; accepted: bigint }>>(
      `WITH days AS (SELECT generate_series((CURRENT_DATE - INTERVAL '89 days')::date, CURRENT_DATE, INTERVAL '1 day')::date AS day)
       SELECT TO_CHAR(days.day, 'YYYY-MM-DD') AS date,
         COUNT(i.id) FILTER (WHERE DATE(i."createdAt") = days.day)::bigint AS invited,
         COUNT(i.id) FILTER (WHERE DATE(i."acceptedAt") = days.day)::bigint AS accepted
       FROM days LEFT JOIN "StaffInvitation" i ON DATE(i."createdAt") = days.day OR DATE(i."acceptedAt") = days.day
       GROUP BY days.day ORDER BY days.day ASC`
    ),
  ]);
  const mappedUsers = users.map((user) => ({ ...user, lastLoginAt: user.lastLoginAt?.toISOString() ?? null, createdAt: user.createdAt.toISOString() }));
  const mappedInvitations = invitations.map((item) => ({ ...item, sentAt: item.sentAt.toISOString(), expiresAt: item.expiresAt.toISOString() }));
  return {
    users: mappedUsers,
    invitations: mappedInvitations,
    activity: activityRows.map((row) => ({ date: row.date, invited: Number(row.invited), accepted: Number(row.accepted) })),
    metrics: {
      total: users.length,
      active: users.filter((user) => user.isActive).length,
      pendingInvitations: mappedInvitations.length,
      administrators: users.filter((user) => user.role === StaffRole.ADMIN).length,
    },
  };
}

export async function sendStaffInvitation(params: {
  name: string;
  email: string;
  role: StaffRole;
  actor: AuthenticatedStaffUser;
}): Promise<StaffInvitationSummary> {
  if (!isDatabaseConfigured()) throw new Error("Database connection is not configured.");
  const prisma = getPrismaClient();
  const email = params.email.trim().toLowerCase();
  const profile = await prisma.staffUser.findUnique({ where: { email }, select: { id: true } });
  if (profile) throw new AdminOperationError(409, "STAFF_EMAIL_EXISTS", "A staff account already uses this email address.");
  const previous = await prisma.staffInvitation.findFirst({
    where: { email, status: StaffInvitationStatus.PENDING, expiresAt: { gt: new Date() } },
    select: { id: true },
  });
  if (previous) throw new AdminOperationError(409, "INVITATION_PENDING", "A pending invitation already exists for this email.");

  const supabase = getSupabaseAdminClient();
  const expired = await prisma.staffInvitation.findFirst({
    where: { email, status: StaffInvitationStatus.EXPIRED, supabaseUserId: { not: null } },
    orderBy: { updatedAt: "desc" },
    select: { id: true, supabaseUserId: true },
  });
  if (expired?.supabaseUserId) {
    const linkedProfile = await prisma.staffUser.findUnique({ where: { supabaseUserId: expired.supabaseUserId }, select: { id: true } });
    if (!linkedProfile) {
      const { data: expiredUser } = await supabase.auth.admin.getUserById(expired.supabaseUserId);
      if (expiredUser.user?.user_metadata?.staff_invitation_id === expired.id) {
        const { error: deleteError } = await supabase.auth.admin.deleteUser(expired.supabaseUserId);
        if (deleteError) throw new AdminOperationError(502, "EXPIRED_INVITATION_CLEANUP_FAILED", "Could not safely replace the expired Supabase invitation. Please retry shortly.");
      }
    }
  }

  const id = crypto.randomBytes(18).toString("base64url");
  const expiresAt = new Date(Date.now() + INVITATION_LIFETIME_MS);
  await prisma.staffInvitation.create({
    data: { id, email, name: params.name.trim(), role: params.role, invitedById: params.actor.id, invitedByName: params.actor.name, expiresAt },
  });
  let authUserId: string | null = null;
  try {
    const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, {
      redirectTo: getStaffInvitationRedirectUrl(id),
      data: { full_name: params.name.trim(), role: params.role, app_name: "Gadaa Global Technologies", staff_invitation_id: id },
    });
    authUserId = data.user?.id ?? null;
    if (error || !data.user) throw new Error(error?.message ?? "No invited user returned from Supabase.");
    const row = await prisma.staffInvitation.update({ where: { id }, data: { supabaseUserId: authUserId, sentAt: new Date() } });
    return { id: row.id, email: row.email, name: row.name, role: row.role, status: row.status, sentAt: row.sentAt.toISOString(), expiresAt: row.expiresAt.toISOString() };
  } catch (error) {
    if (authUserId) await supabase.auth.admin.deleteUser(authUserId).catch(() => undefined);
    await prisma.staffInvitation.update({ where: { id }, data: { status: StaffInvitationStatus.CANCELLED, cancelledAt: new Date() } }).catch(() => undefined);
    console.error("[sendStaffInvitation] Supabase invite failed:", error);
    throw new AdminOperationError(503, "INVITATION_DELIVERY_FAILED", "Could not send the invitation. Check Supabase Auth configuration and SMTP delivery.");
  }
}

async function getMatchingPendingAuthUser(invitation: { id: string; email: string }, userId: string) {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase.auth.admin.getUserById(userId);
  if (error || !data.user || data.user.email?.toLowerCase() !== invitation.email.toLowerCase() || data.user.user_metadata?.staff_invitation_id !== invitation.id) {
    throw new AdminOperationError(409, "INVITATION_IDENTITY_MISMATCH", "Could not verify the pending Supabase invitation identity.");
  }
  return { supabase, user: data.user };
}

export async function resendStaffInvitation(id: string): Promise<StaffInvitationSummary> {
  if (!isDatabaseConfigured()) throw new Error("Database connection is not configured.");
  const prisma = getPrismaClient();
  const invite = await prisma.staffInvitation.findUnique({ where: { id } });
  if (!invite || invite.status !== StaffInvitationStatus.PENDING) throw new AdminOperationError(404, "INVITATION_NOT_PENDING", "This invitation is no longer pending.");
  if (invite.expiresAt <= new Date()) {
    await prisma.staffInvitation.update({ where: { id }, data: { status: StaffInvitationStatus.EXPIRED } });
    throw new AdminOperationError(410, "INVITATION_EXPIRED", "This invitation expired. Send a new invitation instead.");
  }
  const supabase = getSupabaseAdminClient();
  if (invite.supabaseUserId) {
    const { user } = await getMatchingPendingAuthUser(invite, invite.supabaseUserId);
    if (user.email_confirmed_at || user.confirmed_at) throw new AdminOperationError(409, "INVITATION_ALREADY_OPENED", "The invite link was already opened. Ask the employee to finish setup.");
    const linkedProfile = await prisma.staffUser.findUnique({ where: { supabaseUserId: user.id }, select: { id: true } });
    if (linkedProfile) throw new AdminOperationError(409, "INVITATION_ALREADY_ACCEPTED", "This invitation already has a staff account.");
    const { error } = await supabase.auth.admin.deleteUser(user.id);
    if (error) throw new AdminOperationError(502, "INVITATION_RESEND_FAILED", "Could not rotate the previous invitation link.");
  }
  const { data, error } = await supabase.auth.admin.inviteUserByEmail(invite.email, {
    redirectTo: getStaffInvitationRedirectUrl(id),
    data: { full_name: invite.name, role: invite.role, app_name: "Gadaa Global Technologies", staff_invitation_id: id },
  });
  if (error || !data.user) {
    if (data.user?.id) await supabase.auth.admin.deleteUser(data.user.id).catch(() => undefined);
    await prisma.staffInvitation.update({ where: { id }, data: { supabaseUserId: null } });
    throw new AdminOperationError(502, "INVITATION_RESEND_FAILED", "Could not resend the invitation email. Check Supabase Auth and SMTP settings.");
  }
  const row = await prisma.staffInvitation.update({ where: { id }, data: { supabaseUserId: data.user.id, sentAt: new Date(), expiresAt: new Date(Date.now() + INVITATION_LIFETIME_MS) } });
  return { id: row.id, email: row.email, name: row.name, role: row.role, status: row.status, sentAt: row.sentAt.toISOString(), expiresAt: row.expiresAt.toISOString() };
}

export async function cancelStaffInvitation(id: string): Promise<void> {
  if (!isDatabaseConfigured()) throw new Error("Database connection is not configured.");
  const prisma = getPrismaClient();
  const supabaseUserId = await prisma.$transaction(async (tx) => {
    const locked = await tx.$queryRaw<Array<{ id: string }>>`SELECT "id" FROM "StaffInvitation" WHERE "id" = ${id} FOR UPDATE`;
    if (!locked.length) throw new AdminOperationError(404, "INVITATION_NOT_PENDING", "This invitation is no longer pending.");
    const invite = await tx.staffInvitation.findUnique({ where: { id } });
    if (!invite || invite.status !== StaffInvitationStatus.PENDING) throw new AdminOperationError(404, "INVITATION_NOT_PENDING", "This invitation is no longer pending.");
    if (invite.supabaseUserId) {
      const existingProfile = await tx.staffUser.findUnique({ where: { supabaseUserId: invite.supabaseUserId }, select: { id: true } });
      if (existingProfile) throw new AdminOperationError(409, "INVITATION_ALREADY_ACCEPTED", "This invitation already has a staff account.");
    }
    await tx.staffInvitation.update({ where: { id }, data: { status: StaffInvitationStatus.CANCELLED, cancelledAt: new Date() } });
    return invite.supabaseUserId;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  if (supabaseUserId) {
    const { supabase, user } = await getMatchingPendingAuthUser({ id, email: (await prisma.staffInvitation.findUniqueOrThrow({ where: { id }, select: { email: true } })).email }, supabaseUserId);
    const { error } = await supabase.auth.admin.deleteUser(user.id);
    if (error) throw new AdminOperationError(502, "INVITATION_CANCELLED_AUTH_CLEANUP_PENDING", "The invitation is cancelled and can no longer activate an account, but Supabase did not remove its unconfirmed identity.");
  }
}

export async function acceptStaffInvitation(params: { invitationId: string; accessToken: string; password: string }): Promise<void> {
  if (!isDatabaseConfigured()) throw new Error("Database connection is not configured.");
  const prisma = getPrismaClient();
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase.auth.getUser(params.accessToken);
  const user = data.user;
  if (error || !user?.email) throw new AdminOperationError(401, "INVITATION_AUTH_INVALID", "This invitation link is invalid or expired. Request a new invitation.");
  const userEmail = user.email;
  const passwordHash = await hashPassword(params.password);
  await prisma.$transaction(async (tx) => {
    const locked = await tx.$queryRaw<Array<{ id: string }>>`SELECT "id" FROM "StaffInvitation" WHERE "id" = ${params.invitationId} FOR UPDATE`;
    if (!locked.length) throw new AdminOperationError(410, "INVITATION_NOT_PENDING", "This invitation is no longer active.");
    const invite = await tx.staffInvitation.findUnique({ where: { id: params.invitationId } });
    if (!invite || invite.status !== StaffInvitationStatus.PENDING) throw new AdminOperationError(410, "INVITATION_NOT_PENDING", "This invitation is no longer active.");
    if (invite.expiresAt <= new Date()) {
      await tx.staffInvitation.update({ where: { id: invite.id }, data: { status: StaffInvitationStatus.EXPIRED } });
      throw new AdminOperationError(410, "INVITATION_EXPIRED", "This invitation expired. Ask an administrator to send another.");
    }
    if (user.id !== invite.supabaseUserId || userEmail.toLowerCase() !== invite.email.toLowerCase() || user.user_metadata?.staff_invitation_id !== invite.id) throw new AdminOperationError(403, "INVITATION_IDENTITY_MISMATCH", "The secure link does not match this staff invitation.");
    const { error: setPasswordError } = await supabase.auth.admin.updateUserById(user.id, { password: params.password, email_confirm: true });
    if (setPasswordError) throw new AdminOperationError(502, "INVITATION_PASSWORD_FAILED", "Could not finish account setup. Please try again.");
    await tx.staffInvitation.update({ where: { id: invite.id }, data: { status: StaffInvitationStatus.ACCEPTED, acceptedAt: new Date() } });
    await tx.staffUser.create({ data: { email: invite.email, name: invite.name, role: invite.role, isActive: true, passwordHash, supabaseUserId: user.id } });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}

export async function resetLinkedStaffPassword(params: { accessToken: string; password: string }): Promise<void> {
  if (!isDatabaseConfigured()) throw new Error("Database connection is not configured.");
  const prisma = getPrismaClient();
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase.auth.getUser(params.accessToken);
  if (error || !data.user) throw new AdminOperationError(401, "PASSWORD_RESET_LINK_INVALID", "This password reset link is invalid or expired.");
  const staff = await prisma.staffUser.findUnique({ where: { supabaseUserId: data.user.id }, select: { id: true, isActive: true } });
  if (!staff || !staff.isActive) throw new AdminOperationError(403, "STAFF_ACCOUNT_UNAVAILABLE", "This staff account is inactive or not linked. Contact a Gadaa administrator.");
  const passwordHash = await hashPassword(params.password);
  const { error: updateError } = await supabase.auth.admin.updateUserById(data.user.id, { password: params.password });
  if (updateError) throw new AdminOperationError(502, "PASSWORD_RESET_FAILED", "Could not update your password. Request a new reset link.");
  await prisma.$transaction([
    prisma.staffUser.update({ where: { id: staff.id }, data: { passwordHash } }),
    prisma.staffSession.updateMany({ where: { userId: staff.id, revokedAt: null }, data: { revokedAt: new Date() } }),
  ]);
}

export async function setStaffUserRole(params: { targetUserId: string; actorUserId: string; role: StaffRole }): Promise<StaffUserSummary> {
  if (!isDatabaseConfigured()) throw new Error("Database connection is not configured.");
  if (params.targetUserId === params.actorUserId && params.role !== StaffRole.ADMIN) throw new AdminOperationError(400, "CANNOT_DEMOTE_SELF", "You cannot remove your own administrator access.");
  const prisma = getPrismaClient();
  const updated = await prisma.$transaction(async (tx) => {
    const target = await tx.staffUser.findUnique({ where: { id: params.targetUserId }, select: { role: true, isActive: true } });
    if (!target) throw new AdminOperationError(404, "STAFF_NOT_FOUND", "Staff user not found.");
    if (target.role === StaffRole.ADMIN && target.isActive && params.role !== StaffRole.ADMIN) {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext('gadaa-staff-admin-access'))`;
      const count = await tx.staffUser.count({ where: { role: StaffRole.ADMIN, isActive: true } });
      if (count <= 1) throw new AdminOperationError(409, "LAST_ACTIVE_ADMIN", "The last active administrator must keep administrator access.");
    }
    return tx.staffUser.update({ where: { id: params.targetUserId }, data: { role: params.role }, select: { id: true, email: true, name: true, role: true, isActive: true, lastLoginAt: true, createdAt: true } });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  return { id: updated.id, email: updated.email, name: updated.name, role: updated.role, isActive: updated.isActive, lastLoginAt: updated.lastLoginAt?.toISOString() ?? null, createdAt: updated.createdAt.toISOString() };
}
