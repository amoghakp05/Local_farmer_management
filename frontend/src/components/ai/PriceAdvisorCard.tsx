"use client";

import React, { useEffect, useMemo, useState } from "react";
import { TrendingUp, TrendingDown, Minus, AlertTriangle, Info, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { getAiStrings } from "@/lib/ai/strings";
import { computePriceRange, type MandiHistoryPoint } from "@/lib/ai/price-range";

export interface PriceAdvisorCardProps {
  crop: string;
  cropId?: string;
  unit?: "kg" | "quintal";
  grade?: string;
  isOrganic?: boolean;
  askingPrice?: number;
  excludeListingId?: string;
  className?: string;
}

export function PriceAdvisorCard({
  crop,
  cropId,
  unit = "kg",
  grade = "Grade A",
  isOrganic = false,
  askingPrice,
  excludeListingId,
  className = "",
}: PriceAdvisorCardProps) {
  const isClientAiEnabled = process.env.NEXT_PUBLIC_AI_ENABLED === "true";
  const { locale } = useI18n();
  const strings = getAiStrings(locale);

  const [mandiHistory, setMandiHistory] = useState<MandiHistoryPoint[]>([]);
  const [explanation, setExplanation] = useState<string | null>(null);

  // Fetch recorded mandi history (zero-data safe: returns [] when none exist)
  useEffect(() => {
    if (!isClientAiEnabled || !cropId) return;
    let active = true;

    fetch(`/api/price-history?cropId=${encodeURIComponent(cropId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.history && Array.isArray(data.history)) {
          setMandiHistory(data.history);
        }
      })
      .catch(() => {
        // Ignore network errors; pure computation handles empty history
      });

    return () => {
      active = false;
    };
  }, [isClientAiEnabled, cropId]);

  const range = useMemo(
    () =>
      computePriceRange({
        crop,
        unit,
        grade,
        isOrganic,
        askingPrice,
        mandiHistory,
        excludeListingId,
      }),
    [crop, unit, grade, isOrganic, askingPrice, mandiHistory, excludeListingId]
  );

  // Request optional short explanation from Gemini; if it fails, numeric range still shows
  useEffect(() => {
    if (!isClientAiEnabled || !range.hasBenchmark) {
      return;
    }

    let active = true;
    const controller = new AbortController();

    fetch("/api/ai/price-advice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        crop,
        unit: range.unit,
        grade,
        isOrganic,
        modalPrice: range.modalPrice,
        minSuggested: range.minSuggested,
        maxSuggested: range.maxSuggested,
        trend: range.trend,
        askingPrice: askingPrice && askingPrice > 0 ? askingPrice : undefined,
        locale,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.ok && data?.explanation) {
          setExplanation(data.explanation);
        } else if (active) {
          setExplanation(null);
        }
      })
      .catch(() => {
        if (active) setExplanation(null);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    isClientAiEnabled,
    range,
    crop,
    grade,
    isOrganic,
    askingPrice,
    locale,
  ]);

  if (!isClientAiEnabled) {
    return null;
  }

  // Zero-data state: never invent numbers
  if (!range.hasBenchmark) {
    return (
      <div
        className={`khai-price-advisor rounded-2xl border border-stone-200 bg-stone-50/80 p-3.5 text-xs text-stone-600 flex items-center justify-between gap-3 ${className}`}
      >
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-stone-400 shrink-0" />
          <span>{strings.priceAdvisorNoBenchmark}</span>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 shrink-0">
          {strings.priceAdvisorDisclaimer}
        </span>
      </div>
    );
  }

  const TrendIcon =
    range.trend === "up"
      ? TrendingUp
      : range.trend === "down"
      ? TrendingDown
      : Minus;

  return (
    <div
      className={`khai-price-advisor rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2.5 text-[var(--earth-charcoal,#1e293b)] ${className}`}
    >
      {/* Header & Mandatory Disclaimer */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--forest-deep,#1b3b22)]">
          <Sparkles className="w-3.5 h-3.5 text-[var(--harvest-amber,#d97706)]" />
          <span>{strings.priceInsightTitle}</span>
        </div>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-emerald-200 text-emerald-900">
          {strings.priceAdvisorDisclaimer}
        </span>
      </div>

      {/* Computed Numeric Range */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 bg-white rounded-xl p-3 border border-emerald-100">
        <div>
          <span className="text-[11px] font-medium text-stone-500 block">
            {strings.priceAdvisorSuggestedRange} ({grade}
            {isOrganic ? " • Organic" : ""})
          </span>
          <span className="text-lg font-extrabold text-[var(--forest-deep,#1b3b22)]">
            ₹{range.minSuggested} – ₹{range.maxSuggested}
          </span>
          <span className="text-xs font-semibold text-stone-500 ml-1">
            / {range.unit}
          </span>
        </div>

        <div className="flex items-center gap-1 text-xs font-semibold text-stone-600">
          <TrendIcon
            className={`w-3.5 h-3.5 ${
              range.trend === "up"
                ? "text-emerald-600"
                : range.trend === "down"
                ? "text-amber-600"
                : "text-stone-400"
            }`}
          />
          <span>Modal: ₹{range.modalPrice}</span>
        </div>
      </div>

      {/* Soft Warning if Asking Price is Far Above Benchmark */}
      {range.isFarAboveBenchmark && (
        <div
          role="status"
          className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs"
        >
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{strings.priceAdvisorHighWarning}</span>
        </div>
      )}

      {/* Optional Gemini Explanation (hidden seamlessly if Gemini fails) */}
      {explanation && (
        <p className="text-xs text-stone-700 leading-relaxed">{explanation}</p>
      )}
    </div>
  );
}
