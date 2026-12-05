/**
 * Integer santim (1 ETB = 100 santim) financial calculation utilities.
 * Prevents IEEE-754 floating-point precision drift across line items and cart totals.
 */

export function toSantim(amount: number | string): number {
  if (typeof amount === "number") {
    if (!Number.isFinite(amount)) return 0;
    return Math.round(amount * 100);
  }

  const trimmed = amount.trim();
  if (!trimmed) return 0;

  const negative = trimmed.startsWith("-");
  const unsigned = negative ? trimmed.slice(1) : trimmed;
  const [wholePart = "0", fracPart = ""] = unsigned.split(".");
  const cleanWhole = wholePart.replace(/[^0-9]/g, "") || "0";
  const cleanFrac = (fracPart.replace(/[^0-9]/g, "") + "00").slice(0, 2);

  const santim = Number(cleanWhole) * 100 + Number(cleanFrac);
  if (!Number.isFinite(santim)) return 0;
  return negative ? -santim : santim;
}

export function fromSantim(santim: number): number {
  if (!Number.isFinite(santim)) return 0;
  return Math.round(santim) / 100;
}

export function santimToDecimalString(santim: number): string {
  if (!Number.isFinite(santim)) return "0.00";
  const rounded = Math.round(santim);
  const sign = rounded < 0 ? "-" : "";
  const abs = Math.abs(rounded);
  const whole = Math.floor(abs / 100);
  const frac = abs % 100;
  return `${sign}${whole}.${String(frac).padStart(2, "0")}`;
}

export function multiplyPriceSantim(
  unitPrice: number | string,
  quantity: number
): number {
  const safeQty = Math.max(0, Math.floor(quantity));
  return toSantim(unitPrice) * safeQty;
}

export function multiplyPriceEtb(
  unitPrice: number | string,
  quantity: number
): number {
  return fromSantim(multiplyPriceSantim(unitPrice, quantity));
}

export function sumSantim(values: readonly number[]): number {
  let total = 0;
  for (const val of values) {
    if (Number.isFinite(val)) {
      total += Math.round(val);
    }
  }
  return total;
}

export function formatEtbExact(amount: number | string): string {
  const santim = toSantim(amount);
  const whole = Math.trunc(santim / 100);
  const frac = Math.abs(santim % 100);
  const formattedWhole = whole.toLocaleString("en-US");
  if (frac === 0) {
    return `ETB ${formattedWhole}`;
  }
  return `ETB ${formattedWhole}.${String(frac).padStart(2, "0")}`;
}
