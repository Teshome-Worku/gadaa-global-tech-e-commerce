import {
  ALL_PRODUCTS,
  STORE_INFO,
  formatEtb,
  type ProductAvailability,
} from "./products";

export type CategorySlug =
  | "smartphones"
  | "computers-laptops"
  | "tablets"
  | "printers"
  | "cameras"
  | "accessories";

export interface CategoryInfo {
  slug: CategorySlug;
  name: string;
  shortName: string;
  count: number;
  iconName:
    | "smartphone"
    | "laptop"
    | "tablet"
    | "printer"
    | "camera"
    | "headphones";
  description: string;
}

export type StockStatus = Extract<
  ProductAvailability,
  "In Stock" | "Available on Request"
>;

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  shortName: string;
  brand: string;
  category: CategorySlug;
  categoryLabel: string;
  priceEtb: number;
  specs: string;
  status: StockStatus;
  image: string;
  imageAlt: string;
  isPopular?: boolean;
}

export { STORE_INFO, formatEtb };

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: "smartphones",
    name: "Smartphones",
    shortName: "Smartphones",
    count: 64,
    iconName: "smartphone",
    description: "Flagship and everyday 5G phones",
  },
  {
    slug: "computers-laptops",
    name: "Computers & Laptops",
    shortName: "Laptops",
    count: 76,
    iconName: "laptop",
    description: "Convertibles, workstations & desktops",
  },
  {
    slug: "tablets",
    name: "Tablets",
    shortName: "Tablets",
    count: 18,
    iconName: "tablet",
    description: "Stylus-ready and pro displays",
  },
  {
    slug: "printers",
    name: "Printers & Copiers",
    shortName: "Printers",
    count: 26,
    iconName: "printer",
    description: "Office laser & wireless all-in-ones",
  },
  {
    slug: "cameras",
    name: "Cameras",
    shortName: "Cameras",
    count: 19,
    iconName: "camera",
    description: "Full-frame mirrorless & lenses",
  },
  {
    slug: "accessories",
    name: "Accessories",
    shortName: "Accessories",
    count: 45,
    iconName: "headphones",
    description: "Audio, keyboards, mice & SSDs",
  },
];

const HOMEPAGE_PRODUCT_IDS = [
  "ggt-sm-01",
  "ggt-lp-01",
  "ggt-sm-02",
  "ggt-pr-01",
  "ggt-lp-02",
  "ggt-pc-01",
  "ggt-tb-01",
  "ggt-cm-01",
  "ggt-pr-02",
  "ggt-ac-01",
  "ggt-ac-02",
  "ggt-ac-03",
  "ggt-ac-04",
];

function mapCategoryToHome(cat: string): CategorySlug {
  if (cat === "laptops" || cat === "desktop-computers") {
    return "computers-laptops";
  }
  return cat as CategorySlug;
}

export const PRODUCTS: Product[] = HOMEPAGE_PRODUCT_IDS.map((id) => {
  const found = ALL_PRODUCTS.find((p) => p.id === id);
  if (!found) {
    throw new Error(`Missing homepage product: ${id}`);
  }
  const homeCategory = mapCategoryToHome(found.category);
  const categoryInfo = CATEGORIES.find((c) => c.slug === homeCategory);
  return {
    id: found.id,
    sku: found.sku,
    slug: found.slug,
    name: found.name,
    shortName: found.shortName,
    brand: found.brand,
    category: homeCategory,
    categoryLabel: categoryInfo?.name ?? found.categoryLabel,
    priceEtb: found.price,
    specs: found.shortSpecifications,
    status:
      found.availability === "Out of Stock"
        ? "Available on Request"
        : found.availability,
    image: found.image,
    imageAlt: found.imageAlt,
    isPopular: found.isPopular,
  };
});
