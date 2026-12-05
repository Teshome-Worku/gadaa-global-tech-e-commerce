import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  ProductCondition,
  ProductStatus,
} from "../src/generated/prisma/client";
import {
  ALL_PRODUCTS,
  CATALOG_CATEGORIES,
  type CatalogCategorySlug,
} from "../src/data/products";

const CATEGORY_META: Record<
  CatalogCategorySlug,
  { description: string; sortOrder: number }
> = {
  smartphones: {
    description: "Flagship and everyday 5G smartphones with local showroom inspection.",
    sortOrder: 1,
  },
  laptops: {
    description: "Business ultrabooks, workstations, and creator laptops.",
    sortOrder: 2,
  },
  "desktop-computers": {
    description: "All-in-one iMacs and corporate SFF/tower desktops.",
    sortOrder: 3,
  },
  tablets: {
    description: "Stylus-ready AMOLED and Liquid Retina tablets.",
    sortOrder: 4,
  },
  printers: {
    description: "Wireless multifunction inkjet, enterprise laser, and A3 copiers.",
    sortOrder: 5,
  },
  cameras: {
    description: "Full-frame and APS-C mirrorless cameras for commercial and studio work.",
    sortOrder: 6,
  },
  accessories: {
    description: "Audio, mechanical keyboards, mice, external NVMe SSDs, webcams, and hubs.",
    sortOrder: 7,
  },
};

function slugifyBrand(brandName: string): string {
  return brandName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function deriveInventorySeed(availability: string): {
  quantity: number;
  reservedQuantity: number;
  availableOnRequest: boolean;
} {
  if (availability === "In Stock") {
    return { quantity: 10, reservedQuantity: 0, availableOnRequest: false };
  }
  if (availability === "Available on Request") {
    return { quantity: 0, reservedQuantity: 0, availableOnRequest: true };
  }
  return { quantity: 0, reservedQuantity: 0, availableOnRequest: false };
}

async function main() {
  const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "Cannot run database seed: neither DIRECT_URL nor DATABASE_URL is configured in .env."
    );
  }

  const pool = new Pool({ connectionString, max: 3 });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  const errors: string[] = [];
  const missingImageRefs: string[] = [];
  const missingSpecsProducts: string[] = [];

  try {
    const publicRoot = path.resolve(process.cwd(), "public");

    // 1. Validate source assets and specifications before seeding
    for (const product of ALL_PRODUCTS) {
      const refs = [product.image, ...(product.additionalImages ?? [])];
      for (const ref of refs) {
        const diskPath = path.join(publicRoot, ref.replace(/^\//, ""));
        if (!fs.existsSync(diskPath)) {
          missingImageRefs.push(`${product.sku}: ${ref}`);
        }
      }
      if (!product.specifications || Object.keys(product.specifications).length === 0) {
        missingSpecsProducts.push(product.sku);
      }
    }

    // 2. Idempotent Category upsert (7 categories)
    const categoryIdBySlug = new Map<string, string>();
    for (const cat of CATALOG_CATEGORIES) {
      const meta = CATEGORY_META[cat.slug];
      const upserted = await prisma.category.upsert({
        where: { slug: cat.slug },
        update: {
          name: cat.name,
          shortName: cat.shortName,
          description: meta.description,
          sortOrder: meta.sortOrder,
        },
        create: {
          name: cat.name,
          slug: cat.slug,
          shortName: cat.shortName,
          description: meta.description,
          sortOrder: meta.sortOrder,
        },
      });
      categoryIdBySlug.set(upserted.slug, upserted.id);
    }

    // 3. Idempotent Brand upsert (16 brands)
    const uniqueBrandNames = Array.from(
      new Set(ALL_PRODUCTS.map((p) => p.brand.trim()))
    ).sort((a, b) => a.localeCompare(b));

    const brandIdByName = new Map<string, string>();
    for (const brandName of uniqueBrandNames) {
      const brandSlug = slugifyBrand(brandName);
      const upserted = await prisma.brand.upsert({
        where: { slug: brandSlug },
        update: {
          name: brandName,
        },
        create: {
          name: brandName,
          slug: brandSlug,
        },
      });
      brandIdByName.set(brandName, upserted.id);
    }

    // 4. Idempotent Product, ProductImage, and Inventory upsert (33 products)
    for (const product of ALL_PRODUCTS) {
      const categoryId = categoryIdBySlug.get(product.category);
      const brandId = brandIdByName.get(product.brand.trim());

      if (!categoryId || !brandId) {
        errors.push(`Missing foreign keys for SKU ${product.sku}`);
        continue;
      }

      const conditionEnum =
        product.condition === "Refurbished"
          ? ProductCondition.REFURBISHED
          : ProductCondition.BRAND_NEW;

      const allImages = Array.from(
        new Set([product.image, ...(product.additionalImages ?? [])].filter(Boolean))
      );

      const invSeed = deriveInventorySeed(product.availability);

      await prisma.$transaction(async (tx) => {
        const upsertedProduct = await tx.product.upsert({
          where: { sku: product.sku },
          update: {
            slug: product.slug,
            name: product.name,
            shortName: product.shortName,
            description: product.description,
            shortDescription: product.shortSpecifications,
            price: product.price,
            originalPrice: product.originalPrice ?? null,
            currency: "ETB",
            condition: conditionEnum,
            status: ProductStatus.PUBLISHED,
            specifications: product.specifications as object,
            tags: product.tags,
            imageFit: product.imageFit ?? "cover",
            featured: product.featured,
            isPopular: Boolean(product.isPopular),
            isHomeShowcase: Boolean(product.isHomeShowcase),
            releaseOrder: product.releaseOrder,
            categoryId,
            brandId,
          },
          create: {
            id: product.id,
            sku: product.sku,
            slug: product.slug,
            name: product.name,
            shortName: product.shortName,
            description: product.description,
            shortDescription: product.shortSpecifications,
            price: product.price,
            originalPrice: product.originalPrice ?? null,
            currency: "ETB",
            condition: conditionEnum,
            status: ProductStatus.PUBLISHED,
            specifications: product.specifications as object,
            tags: product.tags,
            imageFit: product.imageFit ?? "cover",
            featured: product.featured,
            isPopular: Boolean(product.isPopular),
            isHomeShowcase: Boolean(product.isHomeShowcase),
            releaseOrder: product.releaseOrder,
            categoryId,
            brandId,
          },
        });

        // Replace-sync product images preserving exact gallery order without duplicates
        await tx.productImage.deleteMany({
          where: { productId: upsertedProduct.id },
        });
        await tx.productImage.createMany({
          data: allImages.map((imageUrl, index) => ({
            productId: upsertedProduct.id,
            imageUrl,
            altText:
              index === 0
                ? product.imageAlt
                : `${product.name} alternate angle ${index + 1}`,
            sortOrder: index,
            isPrimary: index === 0,
          })),
        });

        await tx.inventory.upsert({
          where: { productId: upsertedProduct.id },
          update: {
            quantity: invSeed.quantity,
            reservedQuantity: invSeed.reservedQuantity,
            availableOnRequest: invSeed.availableOnRequest,
          },
          create: {
            productId: upsertedProduct.id,
            quantity: invSeed.quantity,
            reservedQuantity: invSeed.reservedQuantity,
            availableOnRequest: invSeed.availableOnRequest,
          },
        });
      });
    }

    // 5. Post-seed verification counts
    const [importedProducts, importedCategories, importedBrands, importedImages, importedInventory] =
      await Promise.all([
        prisma.product.count(),
        prisma.category.count(),
        prisma.brand.count(),
        prisma.productImage.count(),
        prisma.inventory.count(),
      ]);

    const summary = {
      expectedProducts: ALL_PRODUCTS.length,
      importedProducts,
      expectedCategories: CATALOG_CATEGORIES.length,
      importedCategories,
      expectedBrands: uniqueBrandNames.length,
      importedBrands,
      importedImages,
      importedInventory,
      productsWithMissingImageRefs: missingImageRefs,
      productsWithMissingSpecifications: missingSpecsProducts,
      errors,
    };

    console.log("Gadaa Global Technologies Migration Summary:");
    console.log(JSON.stringify(summary, null, 2));

    if (
      importedProducts !== ALL_PRODUCTS.length ||
      importedCategories !== CATALOG_CATEGORIES.length ||
      importedBrands !== uniqueBrandNames.length ||
      missingImageRefs.length > 0 ||
      errors.length > 0
    ) {
      throw new Error("Seed validation failed — see summary above.");
    }
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
