"use client";

import React, { useRef, useState } from "react";
import {
  Camera,
  Upload,
  Loader2,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { getAiStrings } from "@/lib/ai/strings";

export type GradedTier = "A+" | "A" | "B";

export interface PhotoGradeResult {
  isCrop: boolean;
  grade: GradedTier;
  defects: string[];
  confidence: number;
}

export interface PhotoGradeButtonProps {
  crop?: string;
  currentGrade?: string;
  onApplyGrade: (grade: GradedTier) => void;
  className?: string;
}

const MAX_IMAGE_DIM = 1280;

/**
 * Resizes an image file client-side to max 1280px on the longest side and encodes as JPEG.
 * Never persists the image anywhere.
 */
async function resizeImageToJpegBase64(file: File): Promise<{
  base64: string;
  previewUrl: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > MAX_IMAGE_DIM || height > MAX_IMAGE_DIM) {
          if (width >= height) {
            height = Math.round((height * MAX_IMAGE_DIM) / width);
            width = MAX_IMAGE_DIM;
          } else {
            width = Math.round((width * MAX_IMAGE_DIM) / height);
            height = MAX_IMAGE_DIM;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        const base64 = dataUrl.split(",")[1] || "";
        resolve({ base64, previewUrl: dataUrl });
      };
      img.onerror = () => reject(new Error("Invalid image file"));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

export function PhotoGradeButton({
  crop,
  currentGrade,
  onApplyGrade,
  className = "",
}: PhotoGradeButtonProps) {
  const isClientAiEnabled = process.env.NEXT_PUBLIC_AI_ENABLED === "true";
  const { locale } = useI18n();
  const strings = getAiStrings(locale);

  const uploadInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<PhotoGradeResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isClientAiEnabled) {
    return null;
  }

  const handleFileSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    // Reset input value so the same file can be re-selected if needed
    e.target.value = "";
    if (!file) return;

    setIsAnalyzing(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const { base64, previewUrl: thumb } = await resizeImageToJpegBase64(file);
      setPreviewUrl(thumb);

      const res = await fetch("/api/ai/grade-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: "image/jpeg",
          crop,
          locale,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.ok || !json.data) {
        setErrorMsg(json.error || strings.unavailable);
        return;
      }

      const graded = json.data as PhotoGradeResult;
      setResult(graded);

      if (graded.isCrop && graded.confidence >= 0.5) {
        onApplyGrade(graded.grade);
      }
    } catch {
      setErrorMsg(strings.unavailable);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const isUnclear = result && (!result.isCrop || result.confidence < 0.5);

  return (
    <div
      className={`khai-photo-grade rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5 space-y-3 text-[var(--earth-charcoal,#1e293b)] ${className}`}
    >
      {/* Hidden file inputs */}
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelected}
        className="hidden"
        aria-hidden="true"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileSelected}
        className="hidden"
        aria-hidden="true"
      />

      {/* Trigger Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--harvest-amber,#d97706)] shrink-0" />
          <span className="text-xs font-bold text-[var(--forest-deep,#1b3b22)]">
            {strings.photoGradeTitle}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => uploadInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-emerald-300 text-xs font-semibold text-[var(--forest-deep,#1b3b22)] hover:bg-emerald-50 disabled:opacity-50 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{strings.photoGradeUpload}</span>
          </button>
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => cameraInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--forest-deep,#1b3b22)] text-white text-xs font-semibold hover:bg-[var(--forest-charcoal,#132b18)] disabled:opacity-50 transition-colors"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>{strings.photoGradeCamera}</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isAnalyzing && (
        <div className="flex items-center gap-2 text-xs font-medium text-emerald-800">
          <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" />
          <span>{strings.photoGradeAnalyzing}</span>
        </div>
      )}

      {/* Error State */}
      {errorMsg && (
        <div
          role="status"
          className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs"
        >
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Low Confidence / Not a Crop Prompt */}
      {isUnclear && (
        <div
          role="status"
          className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs"
        >
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{strings.photoGradeLowConfidence}</span>
        </div>
      )}

      {/* Graded Result with One-Tap Override */}
      {result && !isUnclear && (
        <div className="bg-white rounded-xl border border-emerald-200 p-3 space-y-2.5 text-xs">
          <div className="flex items-start gap-3">
            {previewUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Temporary crop quality preview"
                className="w-12 h-12 rounded-lg object-cover border border-stone-200 shrink-0"
              />
            )}
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[var(--forest-deep,#1b3b22)] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {strings.photoGradeSuggestedLabel}: Grade {result.grade}
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                  {Math.round(result.confidence * 100)}% confidence
                </span>
              </div>

              {result.defects.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {result.defects.map((defect, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900"
                    >
                      {defect}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-emerald-700">
                  {strings.photoGradeNoDefects}
                </p>
              )}
            </div>
          </div>

          {/* One-Tap Override Controls */}
          <div className="flex items-center justify-between pt-2 border-t border-stone-100">
            <span className="text-[10px] text-stone-500 font-medium">
              One-tap override (photo not stored):
            </span>
            <div className="flex items-center gap-1">
              {(["A+", "A", "B"] as GradedTier[]).map((tier) => {
                const isSelected = currentGrade === `Grade ${tier}`;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => onApplyGrade(tier)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-colors ${
                      isSelected
                        ? "bg-[var(--forest-deep,#1b3b22)] text-white"
                        : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                    }`}
                  >
                    {tier}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
