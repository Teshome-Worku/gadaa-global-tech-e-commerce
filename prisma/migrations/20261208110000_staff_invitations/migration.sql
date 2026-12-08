-- Add an Auth identity reference to existing staff profiles. Existing accounts remain unchanged.
ALTER TABLE "StaffUser" ADD COLUMN "supabaseUserId" TEXT;
CREATE UNIQUE INDEX "StaffUser_supabaseUserId_key" ON "StaffUser"("supabaseUserId");

CREATE TYPE "StaffInvitationStatus" AS ENUM ('PENDING', 'ACCEPTED', 'CANCELLED', 'EXPIRED');
CREATE TABLE "StaffInvitation" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "StaffRole" NOT NULL,
    "status" "StaffInvitationStatus" NOT NULL DEFAULT 'PENDING',
    "supabaseUserId" TEXT,
    "invitedById" TEXT NOT NULL,
    "invitedByName" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "acceptedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "StaffInvitation_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "StaffInvitation_supabaseUserId_key" ON "StaffInvitation"("supabaseUserId");
CREATE UNIQUE INDEX "StaffInvitation_one_pending_per_email_key" ON "StaffInvitation"("email") WHERE "status" = 'PENDING';
CREATE INDEX "StaffInvitation_status_createdAt_idx" ON "StaffInvitation"("status", "createdAt");
CREATE INDEX "StaffInvitation_email_status_idx" ON "StaffInvitation"("email", "status");
CREATE INDEX "StaffInvitation_createdAt_idx" ON "StaffInvitation"("createdAt");

