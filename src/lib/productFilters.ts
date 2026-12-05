import type {
  CatalogCategorySlug,
  CatalogProduct,
  ProductAvailability,
  ProductCondition,
  ProductSpecifications,
} from "@/lib/types/catalog";

export type PricePresetId =
  | "under-10k"
  | "10k-20k"
  | "20k-30k"
  | "30k-50k"
  | "50k-100k"
  | "above-100k";

export type SortOption =
  | "featured"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "name-asc";

export type ViewMode = "grid" | "list";

export type SpecFilterKey = keyof ProductSpecifications;

export interface PricePreset {
  id: PricePresetId;
  label: string;
  min: number;
  max: number;
}

export const SLIDER_MIN_PRICE = 0;
export const SLIDER_MAX_PRICE = 250000;
export const SLIDER_STEP_PRICE = 1000;

export const PRICE_PRESETS: PricePreset[] = [
  { id: "under-10k", label: "Under ETB 10,000", min: 0, max: 9999 },
  { id: "10k-20k", label: "ETB 10,000 – 20,000", min: 10000, max: 20000 },
  { id: "20k-30k", label: "ETB 20,000 – 30,000", min: 20000, max: 30000 },
  { id: "30k-50k", label: "ETB 30,000 – 50,000", min: 30000, max: 50000 },
  { id: "50k-100k", label: "ETB 50,000 – 100,000", min: 50000, max: 100000 },
  {
    id: "above-100k",
    label: "Above ETB 100,000",
    min: 100001,
    max: SLIDER_MAX_PRICE,
  },
];

export const AVAILABILITY_OPTIONS: ProductAvailability[] = [
  "In Stock",
  "Available on Request",
  "Out of Stock",
];

export const CONDITION_OPTIONS: ProductCondition[] = [
  "Brand New",
  "Refurbished",
];

export interface SpecFacetMeta {
  key: SpecFilterKey;
  label: string;
}

const CATEGORY_SPEC_MAP: Record<CatalogCategorySlug, SpecFacetMeta[]> = {
  laptops: [
    { key: "processor", label: "Processor" },
    { key: "ram", label: "RAM" },
    { key: "storage", label: "Storage" },
    { key: "screenSize", label: "Screen Size" },
    { key: "graphics", label: "Graphics" },
    { key: "os", label: "Operating System" },
  ],
  "desktop-computers": [
    { key: "processor", label: "Processor" },
    { key: "ram", label: "RAM" },
    { key: "storage", label: "Storage" },
    { key: "graphics", label: "Graphics" },
    { key: "os", label: "Operating System" },
  ],
  smartphones: [
    { key: "ram", label: "RAM" },
    { key: "storage", label: "Internal Storage" },
    { key: "screenSize", label: "Screen Size" },
    { key: "camera", label: "Camera" },
    { key: "battery", label: "Battery" },
    { key: "color", label: "Color" },
  ],
  tablets: [
    { key: "processor", label: "Processor" },
    { key: "ram", label: "RAM" },
    { key: "storage", label: "Storage" },
    { key: "screenSize", label: "Screen Size" },
    { key: "os", label: "Operating System" },
  ],
  printers: [
    { key: "printerType", label: "Printer Type" },
    { key: "printTech", label: "Printing Technology" },
    { key: "colorMode", label: "Color or Monochrome" },
    { key: "connectivity", label: "Connectivity" },
  ],
  cameras: [
    { key: "cameraType", label: "Camera Type" },
    { key: "resolution", label: "Resolution" },
    { key: "sensorType", label: "Sensor Type" },
  ],
  accessories: [
    { key: "accessoryType", label: "Accessory Type" },
    { key: "connectivity", label: "Connectivity" },
    { key: "color", label: "Color" },
  ],
};

export interface FilterState {
  search: string;
  categories: CatalogCategorySlug[];
  brands: string[];
  pricePreset: PricePresetId | null;
  priceMin: number;
  priceMax: number;
  availability: ProductAvailability[];
  conditions: ProductCondition[];
  specs: Partial<Record<SpecFilterKey, string[]>>;
}

export const INITIAL_FILTER_STATE: FilterState = {
  search: "",
  categories: [],
  brands: [],
  pricePreset: null,
  priceMin: SLIDER_MIN_PRICE,
  priceMax: SLIDER_MAX_PRICE,
  availability: [],
  conditions: [],
  specs: {},
};

export function hasCustomPriceFilter(state: FilterState): boolean {
  return (
    state.pricePreset !== null ||
    state.priceMin > SLIDER_MIN_PRICE ||
    state.priceMax < SLIDER_MAX_PRICE
  );
}

export function getActiveSpecFacets(
  selectedCategories: CatalogCategorySlug[]
): SpecFacetMeta[] {
  if (selectedCategories.length === 0) return [];
  const seen = new Set<SpecFilterKey>();
  const combined: SpecFacetMeta[] = [];
  for (const cat of selectedCategories) {
    for (const meta of CATEGORY_SPEC_MAP[cat] || []) {
      if (!seen.has(meta.key)) {
        seen.add(meta.key);
        combined.push(meta);
      }
    }
  }
  return combined;
}

export function pruneSpecsForCategories(
  specs: Partial<Record<SpecFilterKey, string[]>>,
  selectedCategories: CatalogCategorySlug[]
): Partial<Record<SpecFilterKey, string[]>> {
  const allowedKeys = new Set(
    getActiveSpecFacets(selectedCategories).map((m) => m.key)
  );
  const next: Partial<Record<SpecFilterKey, string[]>> = {};
  for (const [k, vals] of Object.entries(specs) as [SpecFilterKey, string[]][]) {
    if (allowedKeys.has(k) && vals && vals.length > 0) {
      next[k] = vals;
    }
  }
  return next;
}

export function normalizeCategoryQuery(raw: string | null): CatalogCategorySlug[] {
  if (!raw) return [];
  const tokens = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const mapped: CatalogCategorySlug[] = [];
  for (const token of tokens) {
    if (token === "computers-laptops") {
      mapped.push("laptops", "desktop-computers");
    } else if (
      token === "smartphones" ||
      token === "laptops" ||
      token === "desktop-computers" ||
      token === "tablets" ||
      token === "printers" ||
      token === "cameras" ||
      token === "accessories"
    ) {
      mapped.push(token);
    }
  }
  return Array.from(new Set(mapped));
}

function matchesSearch(product: CatalogProduct, query: string): boolean {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;
  const specText = Object.values(product.specifications)
    .filter(Boolean)
    .join(" ");
  const haystack = [
    product.name,
    product.shortName,
    product.brand,
    product.categoryLabel,
    product.shortSpecifications,
    product.description,
    product.sku,
    product.condition,
    product.tags.join(" "),
    specText,
  ]
    .join(" ")
    .toLowerCase();

  const words = trimmed.split(/\s+/).filter(Boolean);
  return words.every((word) => haystack.includes(word));
}

function matchesPrice(product: CatalogProduct, state: FilterState): boolean {
  if (state.pricePreset) {
    const preset = PRICE_PRESETS.find((p) => p.id === state.pricePreset);
    if (preset) {
      return product.price >= preset.min && product.price <= preset.max;
    }
  }
  return product.price >= state.priceMin && product.price <= state.priceMax;
}

export type FilterFacetExclusion =
  | "none"
  | "category"
  | "brand"
  | "price"
  | "availability"
  | "condition"
  | SpecFilterKey;

export function filterProducts(
  products: CatalogProduct[],
  state: FilterState,
  exclude: FilterFacetExclusion = "none"
): CatalogProduct[] {
  return products.filter((product) => {
    if (!matchesSearch(product, state.search)) return false;

    if (
      exclude !== "category" &&
      state.categories.length > 0 &&
      !state.categories.includes(product.category)
    ) {
      return false;
    }

    if (
      exclude !== "brand" &&
      state.brands.length > 0 &&
      !state.brands.includes(product.brand)
    ) {
      return false;
    }

    if (exclude !== "price" && !matchesPrice(product, state)) {
      return false;
    }

    if (
      exclude !== "availability" &&
      state.availability.length > 0 &&
      !state.availability.includes(product.availability)
    ) {
      return false;
    }

    if (
      exclude !== "condition" &&
      state.conditions.length > 0 &&
      !state.conditions.includes(product.condition)
    ) {
      return false;
    }

    for (const [specKey, selectedValues] of Object.entries(state.specs) as [
      SpecFilterKey,
      string[] | undefined,
    ][]) {
      if (specKey === exclude) continue;
      if (!selectedValues || selectedValues.length === 0) continue;
      const productSpecValue = product.specifications[specKey];
      if (!productSpecValue || !selectedValues.includes(productSpecValue)) {
        return false;
      }
    }

    return true;
  });
}

export function sortProducts(
  products: CatalogProduct[],
  sortBy: SortOption
): CatalogProduct[] {
  const copy = [...products];
  switch (sortBy) {
    case "featured":
      return copy.sort((a, b) => {
        if (Boolean(a.featured) !== Boolean(b.featured)) {
          return a.featured ? -1 : 1;
        }
        return b.releaseOrder - a.releaseOrder;
      });
    case "newest":
      return copy.sort((a, b) => b.releaseOrder - a.releaseOrder);
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "name-asc":
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return copy;
  }
}

export interface ActiveFilterChip {
  id: string;
  label: string;
  onRemove: (prev: FilterState) => FilterState;
}

export function buildActiveFilterChips(state: FilterState): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (state.search.trim()) {
    chips.push({
      id: "search",
      label: `Search: "${state.search.trim()}"`,
      onRemove: (prev) => ({ ...prev, search: "" }),
    });
  }

  for (const cat of state.categories) {
    const labelMap: Record<CatalogCategorySlug, string> = {
      smartphones: "Smartphones",
      laptops: "Laptops",
      "desktop-computers": "Desktop Computers",
      tablets: "Tablets",
      printers: "Printers & Copiers",
      cameras: "Cameras",
      accessories: "Accessories",
    };
    chips.push({
      id: `cat-${cat}`,
      label: `Category: ${labelMap[cat]}`,
      onRemove: (prev) => {
        const categories = prev.categories.filter((c) => c !== cat);
        return {
          ...prev,
          categories,
          specs: pruneSpecsForCategories(prev.specs, categories),
        };
      },
    });
  }

  for (const brand of state.brands) {
    chips.push({
      id: `brand-${brand}`,
      label: `Brand: ${brand}`,
      onRemove: (prev) => ({
        ...prev,
        brands: prev.brands.filter((b) => b !== brand),
      }),
    });
  }

  if (hasCustomPriceFilter(state)) {
    const preset = PRICE_PRESETS.find((p) => p.id === state.pricePreset);
    const label = preset
      ? `Price: ${preset.label}`
      : `Price: ETB ${state.priceMin.toLocaleString("en-US")} – ${state.priceMax.toLocaleString("en-US")}`;
    chips.push({
      id: "price",
      label,
      onRemove: (prev) => ({
        ...prev,
        pricePreset: null,
        priceMin: SLIDER_MIN_PRICE,
        priceMax: SLIDER_MAX_PRICE,
      }),
    });
  }

  for (const av of state.availability) {
    chips.push({
      id: `avail-${av}`,
      label: `Availability: ${av}`,
      onRemove: (prev) => ({
        ...prev,
        availability: prev.availability.filter((a) => a !== av),
      }),
    });
  }

  for (const cond of state.conditions) {
    chips.push({
      id: `cond-${cond}`,
      label: `Condition: ${cond}`,
      onRemove: (prev) => ({
        ...prev,
        conditions: prev.conditions.filter((c) => c !== cond),
      }),
    });
  }

  const activeMeta = getActiveSpecFacets(state.categories);
  for (const meta of activeMeta) {
    const selected = state.specs[meta.key] ?? [];
    for (const val of selected) {
      chips.push({
        id: `spec-${meta.key}-${val}`,
        label: `${meta.label}: ${val}`,
        onRemove: (prev) => {
          const remaining = (prev.specs[meta.key] ?? []).filter(
            (v) => v !== val
          );
          const nextSpecs = { ...prev.specs };
          if (remaining.length > 0) nextSpecs[meta.key] = remaining;
          else delete nextSpecs[meta.key];
          return { ...prev, specs: nextSpecs };
        },
      });
    }
  }

  return chips;
}
