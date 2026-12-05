export type CatalogCategorySlug =
  | "smartphones"
  | "laptops"
  | "desktop-computers"
  | "tablets"
  | "printers"
  | "cameras"
  | "accessories";

export type ProductAvailability =
  | "In Stock"
  | "Out of Stock"
  | "Available on Request";

export type ProductCondition = "Brand New" | "Refurbished";

export interface ProductSpecifications {
  processor?: string;
  ram?: string;
  storage?: string;
  screenSize?: string;
  graphics?: string;
  os?: string;
  camera?: string;
  battery?: string;
  color?: string;
  printerType?: string;
  printTech?: string;
  colorMode?: "Color" | "Monochrome";
  connectivity?: string;
  cameraType?: string;
  resolution?: string;
  sensorType?: string;
  accessoryType?: string;
}

export interface CatalogProduct {
  id: string;
  sku: string;
  slug: string;
  name: string;
  shortName: string;
  brand: string;
  category: CatalogCategorySlug;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  description: string;
  shortSpecifications: string;
  specifications: ProductSpecifications;
  availability: ProductAvailability;
  stockQuantity?: number;
  condition: ProductCondition;
  image: string;
  imageAlt: string;
  imageFit?: "cover" | "contain";
  additionalImages?: string[];
  featured: boolean;
  isPopular?: boolean;
  isHomeShowcase?: boolean;
  releaseOrder: number;
  tags: string[];
}

export const MAX_REQUEST_ORDER_QUANTITY = 10;
export const MAX_CART_LINE_QUANTITY = 99;

export function getMaxOrderQuantity(product: {
  availability: ProductAvailability;
  stockQuantity?: number;
}): number {
  if (product.availability === "Out of Stock") {
    return 0;
  }
  if (product.availability === "Available on Request") {
    return MAX_REQUEST_ORDER_QUANTITY;
  }
  if (typeof product.stockQuantity === "number") {
    return Math.min(MAX_CART_LINE_QUANTITY, Math.max(0, Math.floor(product.stockQuantity)));
  }
  return MAX_CART_LINE_QUANTITY;
}

export interface CartItemInput {
  productId: string;
  quantity: number;
}

export interface ResolvedCartLine {
  productId: string;
  requestedQuantity: number;
  quantity: number;
  maxOrderQuantity: number;
  isAvailableForCheckout: boolean;
  isRemoved: boolean;
  adjustmentReason?: string;
  lineSubtotal: number;
  lineSavings: number;
  product: CatalogProduct | null;
}

export interface ResolvedWishlistItem {
  productId: string;
  isRemoved: boolean;
  isAvailableForCart: boolean;
  maxOrderQuantity: number;
  product: CatalogProduct | null;
}

export interface ResolvedCartSummary {
  totalUnits: number;
  checkoutUnits: number;
  validItemCount: number;
  unavailableItemCount: number;
  subtotalEtb: number;
  savingsEtb: number;
  hasAdjustments: boolean;
  canProceedToCheckout: boolean;
}

export interface ResolvedStoreResponse {
  cartLines: ResolvedCartLine[];
  wishlistItems: ResolvedWishlistItem[];
  summary: ResolvedCartSummary;
  notices: string[];
  dataSource: "postgresql" | "static-fallback";
}

export interface CatalogCategoryMeta {
  slug: CatalogCategorySlug;
  name: string;
  shortName: string;
}

export const STORE_INFO = {
  name: "Gadaa Global Technologies",
  shortName: "GADAA GLOBAL",
  code: "|GGT| Addis Ababa",
  address: "Bole, Oromia Building, Ground Floor, Addis Ababa",
  shortAddress: "Bole, Oromia Building, Ground Floor",
  city: "Bole, Addis Ababa",
  phones: ["0900 011 333", "0917 669 119"],
  phoneDisplay: "0900 011 333 | 0917 669 119",
  whatsappHref:
    "https://wa.me/251900011333?text=Hello%20Gadaa%20Global%20Technologies%2C%20I%20would%20like%20to%20inquire%20about%20a%20product.",
  totalCatalogCount: 248,
} as const;

export function formatEtb(amount: number): string {
  return `ETB ${amount.toLocaleString("en-US")}`;
}
