import { getAllListings, type ApiListing } from "@/lib/data/listings-repository";

export interface MandiHistoryPoint {
  recordedDate: string;
  modalPrice: number;
  minPrice?: number;
  maxPrice?: number;
}

export interface PriceRangeInput {
  crop: string;
  unit?: "kg" | "quintal";
  grade?: string;
  isOrganic?: boolean;
  askingPrice?: number;
  mandiHistory?: MandiHistoryPoint[];
  /**
   * Optional explicit listings list (e.g., excluding current listing ID when viewing /crops/[id])
   */
  excludeListingId?: string;
}

export type PriceTrend = "up" | "down" | "stable";

export type PriceRangeResult =
  | {
      hasBenchmark: false;
      status: "no_benchmark";
      message: "no benchmark available";
    }
  | {
      hasBenchmark: true;
      status: "ok";
      unit: "kg" | "quintal";
      modalPrice: number;
      minSuggested: number;
      maxSuggested: number;
      trend: PriceTrend;
      trendPercent: number;
      sampleCount: number;
      isFarAboveBenchmark: boolean;
      isBelowBenchmark: boolean;
    };

const GRADE_MULTIPLIER: Record<string, number> = {
  "Grade A+": 1.12,
  "Grade A": 1.0,
  "Grade B": 0.88,
  Standard: 1.0,
};

function normalizeToUnit(
  price: number,
  sourceUnit: string,
  targetUnit: "kg" | "quintal"
): number {
  const src = sourceUnit.toLowerCase();
  if (src === targetUnit) return price;
  if (src === "quintal" && targetUnit === "kg") {
    return price / 100;
  }
  if (src === "kg" && targetUnit === "quintal") {
    return price * 100;
  }
  return price;
}

/**
 * Pure deterministic calculator (zero AI) for mandi price benchmarks.
 * Computes modal price, grade adjustment, organic premium, and trend strictly from real records.
 * Returns "no benchmark available" when no real mandi or listing data exists for the crop.
 */
export function computePriceRange(input: PriceRangeInput): PriceRangeResult {
  const targetUnit: "kg" | "quintal" = input.unit === "quintal" ? "quintal" : "kg";
  const cropQuery = input.crop.trim().toLowerCase();

  if (!cropQuery) {
    return {
      hasBenchmark: false,
      status: "no_benchmark",
      message: "no benchmark available",
    };
  }

  const normalizedPrices: number[] = [];
  let trend: PriceTrend = "stable";
  let trendPercent = 0;

  // 1. Real mandi arrival history records (if recorded via /api/price-history)
  if (input.mandiHistory && input.mandiHistory.length > 0) {
    const sorted = [...input.mandiHistory].sort((a, b) =>
      a.recordedDate.localeCompare(b.recordedDate)
    );
    for (const pt of sorted) {
      if (pt.modalPrice > 0) {
        normalizedPrices.push(normalizeToUnit(pt.modalPrice, "kg", targetUnit));
      }
    }
    if (sorted.length >= 2) {
      const first = sorted[0].modalPrice;
      const last = sorted[sorted.length - 1].modalPrice;
      if (first > 0) {
        trendPercent = Number((((last - first) / first) * 100).toFixed(1));
        if (trendPercent >= 3) trend = "up";
        else if (trendPercent <= -3) trend = "down";
      }
    }
  }

  // 2. Real active farmer listings for the same crop
  const allListings: ApiListing[] = getAllListings();
  const matchingListings = allListings.filter((l) => {
    if (input.excludeListingId && l.id === input.excludeListingId) {
      return false;
    }
    if (l.pricePerUnit <= 0) return false;
    const nameMatch =
      l.cropName.toLowerCase().includes(cropQuery) ||
      cropQuery.includes(l.cropName.toLowerCase()) ||
      (l.cropNameKn && l.cropNameKn.includes(input.crop.trim()));
    return nameMatch;
  });

  for (const l of matchingListings) {
    normalizedPrices.push(normalizeToUnit(l.pricePerUnit, l.unit, targetUnit));
  }

  // Zero-data rule: never invent numbers when no real benchmark exists
  if (normalizedPrices.length === 0) {
    return {
      hasBenchmark: false,
      status: "no_benchmark",
      message: "no benchmark available",
    };
  }

  // Compute median modal price
  const sortedPrices = [...normalizedPrices].sort((a, b) => a - b);
  const mid = Math.floor(sortedPrices.length / 2);
  const rawModal =
    sortedPrices.length % 2 !== 0
      ? sortedPrices[mid]
      : (sortedPrices[mid - 1] + sortedPrices[mid]) / 2;

  const gradeFactor = GRADE_MULTIPLIER[input.grade || "Grade A"] ?? 1.0;
  const organicFactor = input.isOrganic ? 1.1 : 1.0;

  const adjustedModal = rawModal * gradeFactor * organicFactor;
  const minSuggested = Number((adjustedModal * 0.92).toFixed(2));
  const maxSuggested = Number((adjustedModal * 1.08).toFixed(2));
  const modalPrice = Number(rawModal.toFixed(2));

  const asking = input.askingPrice;
  const isFarAboveBenchmark =
    typeof asking === "number" && asking > 0 && asking > maxSuggested * 1.25;
  const isBelowBenchmark =
    typeof asking === "number" && asking > 0 && asking < minSuggested * 0.75;

  return {
    hasBenchmark: true,
    status: "ok",
    unit: targetUnit,
    modalPrice,
    minSuggested,
    maxSuggested,
    trend,
    trendPercent,
    sampleCount: normalizedPrices.length,
    isFarAboveBenchmark,
    isBelowBenchmark,
  };
}
