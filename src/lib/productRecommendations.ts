import type { CatalogCategorySlug, CatalogProduct } from "@/lib/types/catalog";

const COMPLEMENTARY_CATEGORIES: Record<CatalogCategorySlug, CatalogCategorySlug[]> = {
  laptops: ["accessories", "printers", "desktop-computers", "tablets"],
  "desktop-computers": ["accessories", "printers", "laptops"],
  smartphones: ["accessories", "tablets", "cameras"],
  tablets: ["accessories", "smartphones", "laptops"],
  printers: ["accessories", "laptops", "desktop-computers"],
  cameras: ["accessories", "laptops", "tablets"],
  accessories: ["laptops", "smartphones", "cameras", "desktop-computers"],
};

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length >= 2)
  );
}

function scoreRecommendation(
  current: CatalogProduct,
  candidate: CatalogProduct
): number {
  let score = 0;

  if (candidate.category === current.category) {
    score += 50;
  } else {
    const complementary = COMPLEMENTARY_CATEGORIES[current.category] ?? [];
    const compIndex = complementary.indexOf(candidate.category);
    if (compIndex !== -1) {
      score += 30 - compIndex * 6;
    }
  }

  if (candidate.brand.toLowerCase() === current.brand.toLowerCase()) {
    score += 18;
  }

  // Complementary accessory keyword matching for richer cross-selling
  if (candidate.category === "accessories" && current.category !== "accessories") {
    const accText = `${candidate.name} ${candidate.tags.join(" ")}`.toLowerCase();
    if (current.category === "laptops" || current.category === "desktop-computers") {
      if (/(mouse|keyboard|dock|usb|ssd|hub|headphone)/.test(accText)) {
        score += 16;
      }
    } else if (current.category === "smartphones" || current.category === "tablets") {
      if (/(buds|headphone|ssd|usb|cable|ear)/.test(accText)) {
        score += 16;
      }
    } else if (current.category === "cameras") {
      if (/(ssd|storage|usb|dock)/.test(accText)) {
        score += 18;
      }
    } else if (current.category === "printers") {
      if (/(usb|dock|ssd|cable)/.test(accText)) {
        score += 12;
      }
    }
  }

  // Shared tag & specification affinity
  const currentTags = new Set(current.tags.map((t) => t.toLowerCase()));
  for (const tag of candidate.tags) {
    if (currentTags.has(tag.toLowerCase())) {
      score += 5;
    }
  }

  const currentTokens = tokenize(
    `${current.shortSpecifications} ${current.specifications.processor ?? ""} ${current.specifications.ram ?? ""}`
  );
  const candidateTokens = tokenize(
    `${candidate.shortSpecifications} ${candidate.specifications.processor ?? ""} ${candidate.specifications.ram ?? ""}`
  );
  for (const token of candidateTokens) {
    if (currentTokens.has(token)) {
      score += 2;
    }
  }

  // Price proximity bonus within the same category
  if (candidate.category === current.category && current.price > 0) {
    const ratio = Math.abs(candidate.price - current.price) / current.price;
    if (ratio <= 0.35) {
      score += 8;
    } else if (ratio <= 0.65) {
      score += 4;
    }
  }

  // Prefer in-stock and featured items slightly so recommendations stay actionable
  if (candidate.availability === "In Stock") {
    score += 6;
  } else if (candidate.availability === "Out of Stock") {
    score -= 10;
  }

  if (candidate.featured) {
    score += 3;
  }

  return score;
}

/**
 * Selects up to `limit` recommended products related to `currentProduct`.
 * Prioritizes same-category alternatives, shared brand/tag matches, and
 * category-complementary accessories while excluding the active product.
 */
export function getRecommendedProducts(
  currentProduct: CatalogProduct,
  catalog: CatalogProduct[],
  limit = 4
): CatalogProduct[] {
  const candidates = catalog
    .filter((item) => item.id !== currentProduct.id)
    .map((item) => ({
      item,
      score: scoreRecommendation(currentProduct, item),
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.item.releaseOrder - b.item.releaseOrder;
    });

  // Ensure a mix: up to 3 same-category + 1 complementary accessory when available
  const selected: CatalogProduct[] = [];
  const usedIds = new Set<string>();

  const sameCat = candidates.filter((c) => c.item.category === currentProduct.category);
  const crossCat = candidates.filter((c) => c.item.category !== currentProduct.category);

  const primaryCap = Math.max(1, limit - 1);
  for (const entry of sameCat) {
    if (selected.length >= primaryCap) break;
    selected.push(entry.item);
    usedIds.add(entry.item.id);
  }

  for (const entry of crossCat) {
    if (selected.length >= limit) break;
    if (!usedIds.has(entry.item.id)) {
      selected.push(entry.item);
      usedIds.add(entry.item.id);
    }
  }

  for (const entry of candidates) {
    if (selected.length >= limit) break;
    if (!usedIds.has(entry.item.id)) {
      selected.push(entry.item);
      usedIds.add(entry.item.id);
    }
  }

  return selected.slice(0, limit);
}
