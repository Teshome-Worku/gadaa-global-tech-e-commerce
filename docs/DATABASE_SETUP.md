# Gadaa Global Technologies — Supabase & Prisma 7 Database Setup Guide

This document describes how to connect, migrate, seed, secure, and deploy the PostgreSQL backend for Gadaa Global Technologies using **Supabase** and **Prisma ORM 7**.

---

## 1. Create the Supabase Project & Obtain Credentials

1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Navigate to **Project Settings -> Database -> Connection string**:
   - **Transaction Pooler (Port `6543`)** -> copy as `DATABASE_URL` (used by the Next.js runtime via `@prisma/adapter-pg`).
   - **Session Pooler / Direct Connection (Port `5432`)** -> copy as `DIRECT_URL` (used by Prisma CLI migrations and `prisma db seed`).
3. Navigate to **Project Settings -> API** if configuring Supabase Storage:
   - Copy **Project URL** as `NEXT_PUBLIC_SUPABASE_URL`.
   - Copy **anon public key** as `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - Copy **service_role secret key** as `SUPABASE_SERVICE_ROLE_KEY` (server-only — **never** prefix with `NEXT_PUBLIC_`).

---

## 2. Configure Local Environment Variables

```bash
cp .env.example .env
```

Populate `.env` with your real Supabase values:

```env
DATABASE_URL="postgresql://postgres.<PROJECT_REF>:<PASSWORD>@aws-0-<REGION>.pooler.supabase.com:6543/postgres?pgbouncer=true&sslmode=require"
DIRECT_URL="postgresql://postgres:<PASSWORD>@db.<PROJECT_REF>.supabase.co:5432/postgres?sslmode=require"
NEXT_PUBLIC_SUPABASE_URL="https://<PROJECT_REF>.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="<ANON_KEY>"
SUPABASE_STORAGE_BUCKET="product-images"
SUPABASE_SERVICE_ROLE_KEY="<SERVICE_ROLE_KEY>"
```

`.env*` is gitignored via `.gitignore` (`!.env.example` keeps the safe template tracked). Never commit `.env` or `.env.local`.

> **Important (Passwords with `$` or Special Characters):** Next.js automatically performs `$VAR` expansion inside `.env` files. If your Supabase password contains `$`, `@`, or `#`, URL-encode it (`$ -> %24`, `@ -> %40`, `# -> %23`) in both `DATABASE_URL` and `DIRECT_URL`.

---

## 3. Generate Client, Apply Migrations, and Seed Initial Catalog

Run these commands once `.env` contains valid Supabase credentials:

```bash
# 1. Generate Prisma 7 Client into src/generated/prisma
npm run db:generate

# 2. Apply tracked SQL migrations safely against Supabase (uses DIRECT_URL)
npm run db:deploy

# 3. Run idempotent catalog migration (7 categories, 16 brands, 33 products, 55 images, 33 inventory rows)
npm run db:seed

# 4. Run seed a second time to verify idempotency (zero duplicates)
npm run db:seed
```

---

## 4. Supabase Storage Bucket Configuration (`product-images`)

Current product photography lives cleanly in `public/images/products/` (with full attribution in `public/images/products/image-sources.md`). For future staff-uploaded product imagery:

1. Create a Supabase Storage bucket named `product-images`:
   - Public read access: **Enabled** (for storefront catalog delivery).
   - File size / MIME restrictions: allow `image/jpeg`, `image/png`, `image/webp`, `image/avif` up to `5 MB`.
2. Storage RLS Policies on `storage.objects`:
   - `SELECT`: allow public read (`bucket_id = 'product-images'`).
   - `INSERT`, `UPDATE`, `DELETE`: **restrict strictly** to authenticated staff roles or server-side Admin operations using `SUPABASE_SERVICE_ROLE_KEY` — **never** allow anonymous public uploads.

---

## 5. Database Security Architecture (Prisma Roles vs Supabase RLS)

- **Prisma Server Boundary:** All Prisma operations (`src/lib/db/prisma.ts`, `src/lib/db/repositories/`, `src/lib/services/`) import `"server-only"`. Database URLs, passwords, and service role keys never enter browser bundles.
- **Prisma Role vs Row Level Security (RLS):** By default, Supabase's `postgres` database role used by Prisma bypasses PostgreSQL RLS policies (`BYPASSRLS`). Therefore, **RLS alone does NOT restrict Prisma queries** when connecting as `postgres`. Security relies on keeping Prisma strictly on the server (Next.js Server Components and validated Route Handlers), validating every query with Zod (`src/lib/validation/`), and exposing no unauthenticated write endpoints.
- **Supabase PostgREST Data API:** Because all storefront reads/writes use Prisma ORM directly, consider disabling or locking down Supabase's public PostgREST Data API (or enabling strict deny-by-default RLS policies for `anon`/`authenticated` roles on `Category`, `Brand`, `Product`, `ProductImage`, and `Inventory`) so tables are not readable or writable directly over public REST keys.
- **Future Admin Operations:** Staff authentication must be enforced server-side before exposing any product creation, edit, upload, or inventory mutation routes.

---

## 6. Production Deployment (Vercel) & Safe Schema Evolution

1. Add `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_STORAGE_BUCKET`, and `SUPABASE_SERVICE_ROLE_KEY` in **Vercel Project Settings -> Environment Variables** (separate Preview and Production Supabase projects recommended).
2. `npm run build` automatically runs `prisma generate --config prisma.config.ts && next build`.
3. Apply future schema updates using tracked migrations (`prisma migrate dev --name <change>` locally, then `prisma migrate deploy` in CI/production). **Never** run `prisma db push --force-reset` or destructive resets against production databases.
