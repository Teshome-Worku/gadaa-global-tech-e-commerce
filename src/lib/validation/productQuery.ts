import { z } from "zod";

export const PRODUCT_SLUG_SCHEMA = z
  .string()
  .trim()
  .min(1)
  .max(160)
  .regex(/^[a-z0-9-]+$/, "Invalid product slug format");

const CATEGORY_SLUGS = [
  "smartphones",
  "laptops",
  "desktop-computers",
  "tablets",
  "printers",
  "cameras",
  "accessories",
] as const;

const AVAILABILITY_VALUES = [
  "In Stock",
  "Available on Request",
  "Out of Stock",
] as const;

const CONDITION_VALUES = ["Brand New", "Refurbished"] as const;

const SORT_VALUES = [
  "featured",
  "newest",
  "price-asc",
  "price-desc",
  "name-asc",
] as const;

function parseMultiValue(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input
      .flatMap((v) => String(v).split(","))
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (typeof input === "string") {
    return input
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

export const CATALOG_QUERY_SCHEMA = z.object({
  q: z.string().trim().max(120).optional().default(""),
  categories: z
    .unknown()
    .transform(parseMultiValue)
    .pipe(z.array(z.enum(CATEGORY_SLUGS)))
    .default([]),
  brands: z
    .unknown()
    .transform(parseMultiValue)
    .pipe(z.array(z.string().max(60)))
    .default([]),
  priceMin: z.coerce.number().min(0).max(10_000_000).optional(),
  priceMax: z.coerce.number().min(0).max(10_000_000).optional(),
  availability: z
    .unknown()
    .transform(parseMultiValue)
    .pipe(z.array(z.enum(AVAILABILITY_VALUES)))
    .default([]),
  conditions: z
    .unknown()
    .transform(parseMultiValue)
    .pipe(z.array(z.enum(CONDITION_VALUES)))
    .default([]),
  sort: z.enum(SORT_VALUES).optional().default("featured"),
  page: z.coerce.number().int().min(1).max(500).optional().default(1),
  limit: z.coerce.number().int().min(1).max(48).optional().default(12),
});

export type ValidatedCatalogQuery = z.infer<typeof CATALOG_QUERY_SCHEMA>;
