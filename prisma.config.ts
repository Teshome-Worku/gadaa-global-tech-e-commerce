import "dotenv/config";
import { defineConfig } from "prisma/config";

const isDiffOffline = process.argv.includes("diff");
const needsDatabaseConnection =
  !isDiffOffline &&
  process.argv.some((arg) => ["migrate", "db", "push", "pull"].includes(arg));

const directUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (needsDatabaseConnection && !directUrl) {
  throw new Error(
    "Missing DIRECT_URL (or DATABASE_URL) in environment. Copy .env.example to .env and configure your Supabase PostgreSQL credentials before running database migrations or seeding."
  );
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Offline `prisma generate` and `prisma validate` can inspect schema without live credentials.
    url:
      directUrl ??
      "postgresql://placeholder:placeholder@127.0.0.1:5432/gadaa_schema_only",
  },
});
