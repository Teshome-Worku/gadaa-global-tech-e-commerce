import "server-only";
import { StaffRole } from "@/generated/prisma/client";
import { getPrismaClient, isDatabaseConfigured } from "@/lib/db/prisma";
import { hashPassword } from "@/lib/auth/password";
import { AdminOperationError } from "@/lib/services/admin/adminErrors";

export interface StaffUserSummary {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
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

export async function createStaffUser(params: {
  name: string;
  email: string;
  role: StaffRole;
  password: string;
}): Promise<StaffUserSummary> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database connection is not configured.");
  }

  const prisma = getPrismaClient();
  const normalizedEmail = params.email.trim().toLowerCase();

  const existing = await prisma.staffUser.findUnique({
    where: { email: normalizedEmail },
    select: { id: true },
  });

  if (existing) {
    throw new AdminOperationError(
      409,
      "EMAIL_EXISTS",
      `A staff account with email ${normalizedEmail} already exists.`
    );
  }

  const passwordHash = await hashPassword(params.password);
  const created = await prisma.staffUser.create({
    data: {
      name: params.name.trim(),
      email: normalizedEmail,
      role: params.role,
      passwordHash,
      isActive: true,
    },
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

  return {
    id: created.id,
    email: created.email,
    name: created.name,
    role: created.role,
    isActive: created.isActive,
    lastLoginAt: null,
    createdAt: created.createdAt.toISOString(),
  };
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
  const existing = await prisma.staffUser.findUnique({
    where: { id: params.targetUserId },
    select: { id: true },
  });

  if (!existing) {
    throw new AdminOperationError(404, "STAFF_NOT_FOUND", "Staff user not found.");
  }

  const [updated] = await prisma.$transaction([
    prisma.staffUser.update({
      where: { id: params.targetUserId },
      data: { isActive: params.isActive },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
      },
    }),
    ...(!params.isActive
      ? [
          prisma.staffSession.updateMany({
            where: { userId: params.targetUserId, revokedAt: null },
            data: { revokedAt: new Date() },
          }),
        ]
      : []),
  ]);

  return {
    id: updated.id,
    email: updated.email,
    name: updated.name,
    role: updated.role,
    isActive: updated.isActive,
    lastLoginAt: updated.lastLoginAt?.toISOString() ?? null,
    createdAt: updated.createdAt.toISOString(),
  };
}
