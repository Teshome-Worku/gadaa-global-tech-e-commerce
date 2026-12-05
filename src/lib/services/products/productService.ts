import "server-only";
import { cache } from "react";
import {
  ALL_PRODUCTS,
  CATALOG_CATEGORIES,
} from "@/data/products";
import {
  CATEGORIES as STATIC_HOME_CATEGORIES,
  HOMEPAGE_PRODUCT_IDS,
  type CategoryInfo,
  type Product as HomeProduct,
} from "@/data/catalog";
import { isDatabaseConfigured } from "@/lib/db/prisma";
import {
  findAllPublishedCatalog,
  findAllPublishedSlugs,
  findHomepageCatalogRows,
  findPublishedProductBySlug,
  findPublishedProducts,
  findRecommendedCandidatePool,
} from "@/lib/db/repositories/productRepository";
import { getRecommendedProducts } from "@/lib/productRecommendations";
import { filterProducts, sortProducts } from "@/lib/productFilters";
import {
  CATALOG_QUERY_SCHEMA,
  PRODUCT_SLUG_SCHEMA,
  type ValidatedCatalogQuery,
} from "@/lib/validation/productQuery";
import type {
  CatalogCategoryMeta,
  CatalogProduct,
} from "@/lib/types/catalog";

let warnedNoDatabase = false;

function warnDatabaseNotConfigured(context: string) {
  if (!warnedNoDatabase) {
    warnedNoDatabase = true;
    console.warn(
      `[Gadaa DB] DATABASE_URL is not configured (${context}). Serving static snapshot fallback until Supabase PostgreSQL credentials are added to .env.`
    );
  }
}

function toHomeCategorySlug(
  cat: CatalogProduct["category"]
): HomeProduct["category"] {
  if (cat === "laptops" || cat === "desktop-computers") {
    return "computers-laptops";
  }
  return cat;
}

function mapCatalogProductToHomeProduct(p: CatalogProduct): HomeProduct {
  return {
    id: p.id,
    sku: p.sku,
    slug: p.slug,
    name: p.name,
    shortName: p.shortName,
    brand: p.brand,
    category: toHomeCategorySlug(p.category),
    categoryLabel: p.categoryLabel,
    priceEtb: p.price,
    specs: p.shortSpecifications,
    status: p.availability === "Out of Stock" ? "Available on Request" : p.availability,
    stockQuantity: p.stockQuantity,
    image: p.image,
    imageAlt: p.imageAlt,
    isPopular: p.isPopular,
  };
}

export async function getHomepageData(): Promise<{
  categories: CategoryInfo[];
  popularProducts: HomeProduct[];
  showcaseProducts: HomeProduct[];
  dataSource: "postgresql" | "static-fallback";
}> {
  if (!isDatabaseConfigured()) {
    warnDatabaseNotConfigured("getHomepageData");
    const fallbackHomeProducts = HOMEPAGE_PRODUCT_IDS.flatMap((id) => {
      const found = ALL_PRODUCTS.find((p) => p.id === id);
      return found ? [mapCatalogProductToHomeProduct(found)] : [];
    });
    return {
      categories: STATIC_HOME_CATEGORIES,
      popularProducts: fallbackHomeProducts.filter((p) => p.isPopular),
      showcaseProducts: fallbackHomeProducts,
      dataSource: "static-fallback",
    };
  }

  const dbProducts = await findHomepageCatalogRows();
  const mappedProducts = dbProducts
    .filter((p) => p.availability !== "Out of Stock")
    .map(mapCatalogProductToHomeProduct);

  return {
    categories: STATIC_HOME_CATEGORIES,
    popularProducts: mappedProducts.filter((p) => p.isPopular),
    showcaseProducts: mappedProducts,
    dataSource: "postgresql",
  };
}

export async function getCatalogPageData(): Promise<{
  products: CatalogProduct[];
  categories: CatalogCategoryMeta[];
  brands: string[];
  dataSource: "postgresql" | "static-fallback";
}> {
  if (!isDatabaseConfigured()) {
    warnDatabaseNotConfigured("getCatalogPageData");
    const brands = Array.from(new Set(ALL_PRODUCTS.map((p) => p.brand))).sort(
      (a, b) => a.localeCompare(b)
    );
    return {
      products: ALL_PRODUCTS,
      categories: CATALOG_CATEGORIES,
      brands,
      dataSource: "static-fallback",
    };
  }

  const result = await findAllPublishedCatalog();
  return {
    ...result,
    dataSource: "postgresql",
  };
}

export async function getSearchCatalogItems(): Promise<CatalogProduct[]> {
  const { products } = await getCatalogPageData();
  return products;
}

export async function queryCatalogApi(rawParams: Record<string, unknown>): Promise<{
  items: CatalogProduct[];
  total: number;
  page: number;
  limit: number;
  dataSource: "postgresql" | "static-fallback";
}> {
  const parsed: ValidatedCatalogQuery = CATALOG_QUERY_SCHEMA.parse(rawParams);

  if (!isDatabaseConfigured()) {
    warnDatabaseNotConfigured("queryCatalogApi");
    const filtered = filterProducts(ALL_PRODUCTS, {
      search: parsed.q,
      categories: parsed.categories,
      brands: parsed.brands,
      pricePreset: null,
      priceMin: parsed.priceMin ?? 0,
      priceMax: parsed.priceMax ?? 250000,
      availability: parsed.availability,
      conditions: parsed.conditions,
      specs: {},
    });
    const sorted = sortProducts(filtered, parsed.sort);
    const start = (parsed.page - 1) * parsed.limit;
    return {
      items: sorted.slice(start, start + parsed.limit),
      total: sorted.length,
      page: parsed.page,
      limit: parsed.limit,
      dataSource: "static-fallback",
    };
  }

  const result = await findPublishedProducts(parsed);
  return {
    ...result,
    dataSource: "postgresql",
  };
}

export const getProductDetailWithRecommendations = cache(async function getProductDetailWithRecommendations(
  rawSlug: string
): Promise<{
  product: CatalogProduct;
  recommended: CatalogProduct[];
  dataSource: "postgresql" | "static-fallback";
} | null> {
  const parsedSlug = PRODUCT_SLUG_SCHEMA.safeParse(rawSlug);
  if (!parsedSlug.success) {
    return null;
  }
  const slug = parsedSlug.data;

  if (!isDatabaseConfigured()) {
    warnDatabaseNotConfigured("getProductDetailWithRecommendations");
    const product = ALL_PRODUCTS.find((p) => p.slug === slug);
    if (!product) return null;
    const recommended = getRecommendedProducts(product, ALL_PRODUCTS, 4);
    return {
      product,
      recommended,
      dataSource: "static-fallback",
    };
  }

  const product = await findPublishedProductBySlug(slug);
  if (!product) return null;

  const candidatePool = await findRecommendedCandidatePool(product.id);
  const recommended = getRecommendedProducts(product, candidatePool, 4);
  return {
    product,
    recommended,
    dataSource: "postgresql",
  };
});

export async function getProductSlugsForStaticParams(): Promise<string[]> {
  if (!isDatabaseConfigured()) {
    return ALL_PRODUCTS.map((p) => p.slug);
  }
  return findAllPublishedSlugs();
}
