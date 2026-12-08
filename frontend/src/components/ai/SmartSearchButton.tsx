"use client";

import React, { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { getAiStrings } from "@/lib/ai/strings";

export interface ParsedSearchFilters {
  q: string;
  category: string;
  district: string;
  organic: boolean;
  grade: string;
  sort: string;
  maxPrice?: number | null;
}

export interface SmartSearchButtonProps {
  query: string;
  onApplyFilters: (filters: ParsedSearchFilters) => void;
  className?: string;
}

export function SmartSearchButton({
  query,
  onApplyFilters,
  className = "",
}: SmartSearchButtonProps) {
  const isClientAiEnabled = process.env.NEXT_PUBLIC_AI_ENABLED === "true";
  const { locale } = useI18n();
  const strings = getAiStrings(locale);

  const [isParsing, setIsParsing] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  if (!isClientAiEnabled || query.trim().length < 3) {
    return null;
  }

  const handleSmartParse = async () => {
    setIsParsing(true);
    setHint(null);

    try {
      const res = await fetch("/api/ai/parse-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: query.trim(),
          locale,
        }),
      });

      const json = await res.json();
      if (res.ok && json.ok && json.filters) {
        onApplyFilters(json.filters as ParsedSearchFilters);
        if (json.filters.maxPrice) {
          setHint(`Sorted lowest price first (target ≤ ₹${json.filters.maxPrice})`);
        }
      }
    } catch {
      // Failure isolation: normal search & filters remain active
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div className={`khai-smart-search space-y-1 ${className}`}>
      <button
        type="button"
        onClick={handleSmartParse}
        disabled={isParsing}
        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold text-[var(--forest-deep,#1b3b22)] transition-colors disabled:opacity-50"
      >
        {isParsing ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" />
        ) : (
          <Sparkles className="w-3.5 h-3.5 text-[var(--harvest-amber,#d97706)]" />
        )}
        <span>{strings.smartSearchLabel}</span>
      </button>
      {hint && (
        <p className="text-[11px] text-emerald-800 font-medium px-1">{hint}</p>
      )}
    </div>
  );
}
