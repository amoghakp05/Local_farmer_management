"use client";

import React, { useState, useCallback } from "react";
import {
  Mic,
  MicOff,
  Loader2,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Scale,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { getAiStrings } from "@/lib/ai/strings";
import { useSpeechToText } from "@/lib/ai/useSpeechToText";

export interface ExtractedListingFields {
  crop: string | null;
  quantity: number | null;
  unit: "kg" | "quintal" | null;
  district: string | null;
  price: number | null;
  grade: "Grade A+" | "Grade A" | "Grade B" | null;
  organic: boolean | null;
  notes: string | null;
  ambiguousUnit?: boolean;
  unitQuestion?: string | null;
  kgOption?: { quantity: number; price: number } | null;
  quintalOption?: { quantity: number; price: number } | null;
}

export interface VoiceListingAssistProps {
  onApply: (fields: ExtractedListingFields) => void;
  className?: string;
}

export function VoiceListingAssist({
  onApply,
  className = "",
}: VoiceListingAssistProps) {
  const isClientAiEnabled = process.env.NEXT_PUBLIC_AI_ENABLED === "true";
  const { locale } = useI18n();
  const strings = getAiStrings(locale);

  const [transcript, setTranscript] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [extractedResult, setExtractedResult] =
    useState<ExtractedListingFields | null>(null);
  const [unitResolved, setUnitResolved] = useState(false);

  const extractFields = useCallback(
    async (textToParse: string) => {
      const cleaned = textToParse.trim();
      if (!cleaned) return;

      setIsExtracting(true);
      setErrorMsg(null);
      setUnitResolved(false);

      try {
        const res = await fetch("/api/ai/extract-listing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            transcript: cleaned,
            locale,
          }),
        });

        const json = await res.json();
        if (!res.ok || !json.ok || !json.data) {
          setErrorMsg(json.error || strings.unavailable);
          return;
        }

        const data = json.data as ExtractedListingFields;
        setExtractedResult(data);

        // Pre-fill existing form fields via the form's state setters
        onApply(data);
      } catch {
        setErrorMsg(strings.unavailable);
      } finally {
        setIsExtracting(false);
      }
    },
    [locale, onApply, strings.unavailable]
  );

  const {
    isListening,
    isTranscribing,
    error: speechError,
    startListening,
    stopListening,
  } = useSpeechToText({
    onTranscript: (spokenText) => {
      setTranscript(spokenText);
      extractFields(spokenText);
    },
    onError: (err) => {
      setErrorMsg(err);
    },
  });

  if (!isClientAiEnabled) {
    return null;
  }

  const handleUnitChoice = (
    chosenUnit: "kg" | "quintal",
    option?: { quantity: number; price: number } | null
  ) => {
    if (!extractedResult) return;
    const updated: ExtractedListingFields = {
      ...extractedResult,
      unit: chosenUnit,
      quantity: option ? option.quantity : extractedResult.quantity,
      price: option ? option.price : extractedResult.price,
      ambiguousUnit: false,
    };
    setExtractedResult(updated);
    setUnitResolved(true);
    onApply(updated);
  };

  // Compute missing/uncertain fields to highlight for farmer review
  const missingFields: string[] = [];
  if (extractedResult) {
    if (!extractedResult.crop) missingFields.push("Crop");
    if (extractedResult.price === null) missingFields.push("Price");
    if (extractedResult.quantity === null) missingFields.push("Quantity");
    if (!extractedResult.unit) missingFields.push("Unit");
    if (!extractedResult.grade) missingFields.push("Grade");
  }

  const activeError = errorMsg || speechError;

  return (
    <div
      className={`khai-voice-listing mb-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-2.5 text-[var(--earth-charcoal,#1e293b)] ${className}`}
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[var(--forest-deep,#1b3b22)] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-[var(--harvest-amber,#d97706)]" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[var(--forest-deep,#1b3b22)] leading-tight">
              {strings.voiceListingTitle}
            </h4>
            <p className="text-[11px] text-stone-600 leading-tight">
              {strings.voiceListingHint}
            </p>
          </div>
        </div>

        {/* Mic Trigger Button */}
        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          disabled={isTranscribing || isExtracting}
          aria-pressed={isListening}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 shadow-xs ${
            isListening
              ? "bg-red-600 text-white animate-pulse motion-reduce:animate-none"
              : "bg-[var(--forest-deep,#1b3b22)] text-white hover:bg-[var(--forest-charcoal,#132b18)] disabled:opacity-50"
          }`}
        >
          {isTranscribing || isExtracting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" />
              <span>{isTranscribing ? strings.voiceProcessing : "..."}</span>
            </>
          ) : isListening ? (
            <>
              <MicOff className="w-3.5 h-3.5" />
              <span>{strings.voiceStop}</span>
            </>
          ) : (
            <>
              <Mic className="w-3.5 h-3.5" />
              <span>{strings.voiceStart}</span>
            </>
          )}
        </button>
      </div>

      {/* Editable Transcript Bar */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder="Or type harvest details here..."
          disabled={isExtracting}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              extractFields(transcript);
            }
          }}
          className="flex-1 h-9 px-3 text-xs rounded-xl bg-white border border-emerald-200 focus:border-[var(--forest-deep,#1b3b22)] outline-none"
        />
        <button
          type="button"
          disabled={!transcript.trim() || isExtracting}
          onClick={() => extractFields(transcript)}
          aria-label="Fill form fields"
          className="h-9 px-3 rounded-xl bg-white border border-emerald-300 text-[var(--forest-deep,#1b3b22)] hover:bg-emerald-100 text-xs font-bold disabled:opacity-40 flex items-center gap-1 shrink-0 transition-colors"
        >
          {isExtracting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" />
          ) : (
            <ArrowRight className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Loading Status */}
      {isExtracting && (
        <p className="text-[11px] font-medium text-emerald-800">
          {strings.voiceListingExtracting}
        </p>
      )}

      {/* Friendly Error Message */}
      {activeError && (
        <div
          role="status"
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs"
        >
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span>{activeError}</span>
        </div>
      )}

      {/* Ambiguous Unit Clarification Prompt */}
      {extractedResult?.ambiguousUnit && !unitResolved && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 space-y-2 text-xs">
          <div className="flex items-start gap-2 font-semibold text-amber-900">
            <Scale className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              {extractedResult.unitQuestion ||
                "Your quantity and price units look mixed. Please confirm how you want to list:"}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {extractedResult.kgOption ? (
              <button
                type="button"
                onClick={() =>
                  handleUnitChoice("kg", extractedResult.kgOption)
                }
                className="px-2.5 py-1 rounded-lg bg-white border border-amber-400 text-amber-950 font-semibold hover:bg-amber-100 transition-colors"
              >
                Use Kg: {extractedResult.kgOption.quantity} kg @ ₹
                {extractedResult.kgOption.price}/kg
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleUnitChoice("kg")}
                className="px-2.5 py-1 rounded-lg bg-white border border-amber-400 text-amber-950 font-semibold hover:bg-amber-100 transition-colors"
              >
                Per Kg
              </button>
            )}

            {extractedResult.quintalOption ? (
              <button
                type="button"
                onClick={() =>
                  handleUnitChoice("quintal", extractedResult.quintalOption)
                }
                className="px-2.5 py-1 rounded-lg bg-white border border-amber-400 text-amber-950 font-semibold hover:bg-amber-100 transition-colors"
              >
                Use Quintal: {extractedResult.quintalOption.quantity} quintal @ ₹
                {extractedResult.quintalOption.price}/quintal
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleUnitChoice("quintal")}
                className="px-2.5 py-1 rounded-lg bg-white border border-amber-400 text-amber-950 font-semibold hover:bg-amber-100 transition-colors"
              >
                Per Quintal
              </button>
            )}
          </div>
        </div>
      )}

      {/* Review Before Submitting & Highlighted Missing Fields */}
      {extractedResult && (
        <div className="p-2.5 rounded-xl bg-white border border-emerald-200 space-y-1.5 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-emerald-900">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>{strings.voiceListingReviewNotice}</span>
          </div>

          {missingFields.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-amber-800 bg-amber-50/80 px-2.5 py-1.5 rounded-lg border border-amber-200">
              <span className="font-semibold">
                {strings.voiceListingMissingLabel}
              </span>
              {missingFields.map((field) => (
                <span
                  key={field}
                  className="px-1.5 py-0.5 rounded bg-amber-200/70 text-amber-950 font-bold"
                >
                  {field}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
