import "server-only";
import {
  Prisma,
  ProductCondition as PrismaProductCondition,
  ProductStatus,
} from "@/generated/prisma/client";
import { getPrismaClient } from "@/lib/db/prisma";
import type {
  CatalogCategoryMeta,
  CatalogCategorySlug,
  CatalogProduct,
  ProductAvailability,
  ProductCondition,
  ProductSpecifications,
} from "@/lib/types/catalog";
import type { ValidatedCatalogQuery } from "@/lib/validation/productQuery";

const productCardSelect = {
  id: true,
  sku: true,
  slug: true,
  name: true,
  shortName: true,
  description: true,
  shortDescription: true,
  price: true,
  originalPrice: true,
  condition: true,
  status: true,
  specifications: true,
  tags: true,
  imageFit: true,
  featured: true,
  isPopular: true,
  isHomeShowcase: true,
  releaseOrder: true,
  category: {
    select: {
      slug: true,
      name: true,
      shortName: true,
    },
  },
  brand: {
    select: {
      name: true,
      slug: true,
    },
  },
  inventory: {
    select: {
      quantity: true,
      reservedQuantity: true,
      availableOnRequest: true,
    },
  },
  images: {
    select: {
      imageUrl: true,
      altText: true,
      isPrimary: true,
      sortOrder: true,
    },
    orderBy: { sortOrder: "asc" as const },
  },
} satisfies Prisma.ProductSelect;

type ProductCardRow = Prisma.ProductGetPayload<{
  select: typeof productCardSelect;
}>;

export function deriveAvailability(
  status: ProductStatus,
  inventory: {
    quantity: number;
    reservedQuantity: number;
    availableOnRequest: boolean;
  } | null
): ProductAvailability {
  if (status !== ProductStatus.PUBLISHED || !inventory) {
    return "Out of Stock";
  }
  const availableUnits = inventory.quantity - inventory.reservedQuantity;
  if (availableUnits > 0) {
    return "In Stock";
  }
  if (inventory.availableOnRequest) {
    return "Available on Request";
  }
  return "Out of Stock";
}

function mapRowToCatalogProduct(row: ProductCardRow): CatalogProduct {
  const orderedImages = row.images;
  const primary = orderedImages.find((img) => img.isPrimary) ?? orderedImages[0];
  const extras = orderedImages
    .filter((img) => img.imageUrl !== primary?.imageUrl)
    .map((img) => img.imageUrl);

  const condition: ProductCondition =
    row.condition === PrismaProductCondition.REFURBISHED
      ? "Refurbished"
      : "Brand New";

  const availableUnits = row.inventory
    ? Math.max(0, row.inventory.quantity - row.inventory.reservedQuantity)
    : 0;

  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    name: row.name,
    shortName: row.shortName,
    brand: row.brand.name,
    category: row.category.slug as CatalogCategorySlug,
    categoryLabel: row.category.name,
    price: Number(row.price),
    originalPrice: row.originalPrice ? Number(row.originalPrice) : undefined,
    description: row.description,
    shortSpecifications: row.shortDescription,
    specifications: (row.specifications ?? {}) as ProductSpecifications,
    availability: deriveAvailability(row.status, row.inventory),
    stockQuantity: availableUnits,
    condition,
    image: primary?.imageUrl ?? "/images/gadaa-logo.png",
    imageAlt: primary?.altText ?? row.name,
    imageFit: row.imageFit === "contain" ? "contain" : "cover",
    additionalImages: extras.length > 0 ? extras : undefined,
    featured: row.featured,
    isPopular: row.isPopular,
    isHomeShowcase: row.isHomeShowcase,
    releaseOrder: row.releaseOrder,
    tags: row.tags,
  };
}

function buildWhereClause(
  query: ValidatedCatalogQuery
): Prisma.ProductWhereInput {
  const andConditions: Prisma.ProductWhereInput[] = [
    { status: ProductStatus.PUBLISHED },
  ];

  if (query.categories.length > 0) {
    andConditions.push({
      category: {
        slug: { in: query.categories },
      },
    });
  }

  if (query.brands.length > 0) {
    andConditions.push({
      brand: {
        name: { in: query.brands },
      },
    });
  }

  if (query.priceMin !== undefined || query.priceMax !== undefined) {
    andConditions.push({
      price: {
        ...(query.priceMin !== undefined ? { gte: query.priceMin } : {}),
        ...(query.priceMax !== undefined ? { lte: query.priceMax } : {}),
      },
    });
  }

  if (query.conditions.length > 0) {
    const mappedConditions = query.conditions.map((c) =>
      c === "Refurbished"
        ? PrismaProductCondition.REFURBISHED
        : PrismaProductCondition.BRAND_NEW
    );
    andConditions.push({ condition: { in: mappedConditions } });
  }

  if (query.availability.length > 0) {
    const availFilters: Prisma.ProductWhereInput[] = [];
    if (query.availability.includes("In Stock")) {
      availFilters.push({ inventory: { quantity: { gt: 0 } } });
    }
    if (query.availability.includes("Available on Request")) {
      availFilters.push({
        inventory: {
          quantity: { lte: 0 },
          availableOnRequest: true,
        },
      });
    }
    if (query.availability.includes("Out of Stock")) {
      availFilters.push({
        inventory: {
          quantity: { lte: 0 },
          availableOnRequest: false,
        },
      });
    }
    if (availFilters.length > 0) {
      andConditions.push({ OR: availFilters });
    }
  }

  const trimmed = query.q.trim();
  if (trimmed.length > 0) {
    const tokens = trimmed.split(/\s+/).filter(Boolean);
    for (const token of tokens) {
      andConditions.push({
        OR: [
          { name: { contains: token, mode: "insensitive" } },
          { shortName: { contains: token, mode: "insensitive" } },
          { sku: { contains: token, mode: "insensitive" } },
          { shortDescription: { contains: token, mode: "insensitive" } },
          { brand: { name: { contains: token, mode: "insensitive" } } },
          { category: { name: { contains: token, mode: "insensitive" } } },
          { tags: { has: token.toLowerCase() } },
        ],
      });
    }
  }

  return { AND: andConditions };
}

function buildOrderByClause(
  sort: ValidatedCatalogQuery["sort"]
): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "newest":
      return [{ releaseOrder: "desc" }];
    case "price-asc":
      return [{ price: "asc" }];
    case "price-desc":
      return [{ price: "desc" }];
    case "name-asc":
      return [{ name: "asc" }];
    case "featured":
    default:
      return [{ featured: "desc" }, { releaseOrder: "desc" }];
  }
}

export async function findPublishedProducts(query: ValidatedCatalogQuery): Promise<{
  items: CatalogProduct[];
  total: number;
  page: number;
  limit: number;
}> {
  const prisma = getPrismaClient();
  const where = buildWhereClause(query);
  const orderBy = buildOrderByClause(query.sort);
  const skip = (query.page - 1) * query.limit;

  const [total, rows] = await prisma.$transaction([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: query.limit,
      select: {
        ...productCardSelect,
        images: {
          where: { isPrimary: true },
          take: 1,
          select: {
            imageUrl: true,
            altText: true,
            isPrimary: true,
            sortOrder: true,
          },
          orderBy: { sortOrder: "asc" },
        },
      },
    }),
  ]);

  return {
    items: rows.map(mapRowToCatalogProduct),
    total,
    page: query.page,
    limit: query.limit,
  };
}

export async function findAllPublishedCatalog(): Promise<{
  products: CatalogProduct[];
  categories: CatalogCategoryMeta[];
  brands: string[];
}> {
  const prisma = getPrismaClient();

  const [productRows, categoryRows, brandRows] = await Promise.all([
    prisma.product.findMany({
      where: { status: ProductStatus.PUBLISHED },
      orderBy: [{ featured: "desc" }, { releaseOrder: "desc" }],
      select: {
        ...productCardSelect,
        images: {
          where: { isPrimary: true },
          take: 1,
          select: {
            imageUrl: true,
            altText: true,
            isPrimary: true,
            sortOrder: true,
          },
          orderBy: { sortOrder: "asc" },
        },
      },
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: {
        slug: true,
        name: true,
        shortName: true,
      },
    }),
    prisma.brand.findMany({
      orderBy: { name: "asc" },
      select: {
        name: true,
      },
    }),
  ]);

  return {
    products: productRows.map(mapRowToCatalogProduct),
    categories: categoryRows.map((c) => ({
      slug: c.slug as CatalogCategorySlug,
      name: c.name,
      shortName: c.shortName,
    })),
    brands: brandRows.map((b) => b.name),
  };
}

export async function findHomepageCatalogRows(): Promise<CatalogProduct[]> {
  const prisma = getPrismaClient();
  const rows = await prisma.product.findMany({
    where: {
      status: ProductStatus.PUBLISHED,
      OR: [
        { isPopular: true },
        { isHomeShowcase: true },
        { featured: true },
      ],
    },
    orderBy: [{ releaseOrder: "desc" }],
    select: {
      ...productCardSelect,
      images: {
        where: { isPrimary: true },
        take: 1,
        select: {
          imageUrl: true,
          altText: true,
          isPrimary: true,
          sortOrder: true,
        },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  return rows.map(mapRowToCatalogProduct);
}

export async function findPublishedProductBySlug(
  slug: string
): Promise<CatalogProduct | null> {
  const prisma = getPrismaClient();
  const row = await prisma.product.findFirst({
    where: {
      slug,
      status: ProductStatus.PUBLISHED,
    },
    select: productCardSelect,
  });

  if (!row) return null;
  return mapRowToCatalogProduct(row);
}

export async function findRecommendedCandidatePool(
  excludeProductId: string
): Promise<CatalogProduct[]> {
  const prisma = getPrismaClient();
  const rows = await prisma.product.findMany({
    where: {
      status: ProductStatus.PUBLISHED,
      id: { not: excludeProductId },
    },
    orderBy: [{ featured: "desc" }, { releaseOrder: "desc" }],
    select: {
      ...productCardSelect,
      images: {
        where: { isPrimary: true },
        take: 1,
        select: {
          imageUrl: true,
          altText: true,
          isPrimary: true,
          sortOrder: true,
        },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  return rows.map(mapRowToCatalogProduct);
}

export async function findAllPublishedSlugs(): Promise<string[]> {
  const prisma = getPrismaClient();
  const rows = await prisma.product.findMany({
    where: { status: ProductStatus.PUBLISHED },
    select: { slug: true },
    orderBy: { releaseOrder: "desc" },
  });
  return rows.map((r) => r.slug);
}

export async function findProductsByIds(
  ids: string[]
): Promise<Map<string, { product: CatalogProduct; isPublished: boolean }>> {
  const result = new Map<
    string,
    { product: CatalogProduct; isPublished: boolean }
  >();
  if (ids.length === 0) return result;

  const prisma = getPrismaClient();
  const rows = await prisma.product.findMany({
    where: { id: { in: ids } },
    select: {
      ...productCardSelect,
      images: {
        where: { isPrimary: true },
        take: 1,
        select: {
          imageUrl: true,
          altText: true,
          isPrimary: true,
          sortOrder: true,
        },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  for (const row of rows) {
    result.set(row.id, {
      product: mapRowToCatalogProduct(row),
      isPublished: row.status === ProductStatus.PUBLISHED,
    });
  }
  return result;
}
