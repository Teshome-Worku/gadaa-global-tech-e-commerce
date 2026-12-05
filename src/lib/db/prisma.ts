import "server-only";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prismaPool: Pool | undefined;
  prismaClient: PrismaClient | undefined;
};

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim() || process.env.DIRECT_URL?.trim());
}

/**
 * Returns the process-wide singleton Prisma Client configured with @prisma/adapter-pg.
 * Caches the pool & client on globalThis in both development (HMR) and production
 * (Next.js build workers & Vercel serverless instances) to prevent connection exhaustion.
 */
export function getPrismaClient(): PrismaClient {
  const connectionString =
    process.env.DATABASE_URL?.trim() || process.env.DIRECT_URL?.trim();

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not configured. Add Supabase PostgreSQL credentials to .env before querying the database."
    );
  }

  if (!globalForPrisma.prismaClient) {
    const pool =
      globalForPrisma.prismaPool ??
      new Pool({
        connectionString,
        max: process.env.NODE_ENV === "production" ? 2 : 5,
        idleTimeoutMillis: 10_000,
        connectionTimeoutMillis: 10_000,
      });

    const adapter = new PrismaPg(pool);
    const client = new PrismaClient({
      adapter,
      log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
    });

    globalForPrisma.prismaPool = pool;
    globalForPrisma.prismaClient = client;
  }

  return globalForPrisma.prismaClient;
}
