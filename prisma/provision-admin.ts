import "dotenv/config";
import crypto from "node:crypto";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, StaffRole } from "../src/generated/prisma/client";

function parseArgs(argv: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const arg of argv) {
    if (arg.startsWith("--")) {
      const idx = arg.indexOf("=");
      if (idx > 2) {
        out[arg.slice(2, idx)] = arg.slice(idx + 1);
      }
    }
  }
  return out;
}

async function hashScryptPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 }, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const email = (args.email ?? process.env.ADMIN_PROVISION_EMAIL ?? "")
    .trim()
    .toLowerCase();
  const name = (args.name ?? process.env.ADMIN_PROVISION_NAME ?? "").trim();
  const password = args.password ?? process.env.ADMIN_PROVISION_PASSWORD ?? "";
  const rawRole = (args.role ?? process.env.ADMIN_PROVISION_ROLE ?? "ADMIN")
    .trim()
    .toUpperCase();

  if (!email || !email.includes("@")) {
    throw new Error(
      "Missing or invalid email. Pass --email=admin@gadaatech.com or set ADMIN_PROVISION_EMAIL."
    );
  }
  if (name.length < 2) {
    throw new Error(
      "Missing or short name. Pass --name=\"Gadaa Admin\" or set ADMIN_PROVISION_NAME."
    );
  }
  if (password.length < 10) {
    throw new Error(
      "Password must be at least 10 characters. Pass --password=... or set ADMIN_PROVISION_PASSWORD."
    );
  }

  const role = rawRole === "STAFF" ? StaffRole.STAFF : StaffRole.ADMIN;
  const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Missing DIRECT_URL or DATABASE_URL in .env.");
  }

  const pool = new Pool({ connectionString, max: 2 });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const passwordHash = await hashScryptPassword(password);
    const user = await prisma.staffUser.upsert({
      where: { email },
      update: {
        name,
        role,
        passwordHash,
        isActive: true,
      },
      create: {
        email,
        name,
        role,
        passwordHash,
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
      },
    });

    console.log("Provisioned staff account:", JSON.stringify(user));
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Provision failed:", err.message ?? err);
  process.exit(1);
});
