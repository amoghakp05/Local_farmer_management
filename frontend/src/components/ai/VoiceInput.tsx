"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactElement,
} from "react";
import { Mic, MicOff, Loader2, AlertCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useSpeechToText } from "@/lib/ai/useSpeechToText";
import { getAiStrings } from "@/lib/ai/strings";

export interface VoiceInputProps {
  children: ReactElement<
    React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement>
  >;
  /**
   * How new voice transcripts are combined with existing text.
   * "append": Appends with a space if text is already present.
   * "replace": Overwrites with new spoken text.
   * Default is "append".
   */
  mode?: "append" | "replace";
  /**
   * Optional custom callback fired whenever a transcript is recognized.
   */
  onTranscript?: (transcript: string) => void;
  /**
   * Placement of the microphone trigger:
   * "inside": floats inside the right edge of the input.
   * "beside": sits adjacent to the input in an inline-flex container.
   * Default is "inside".
   */
  buttonPlacement?: "inside" | "beside";
  className?: string;
}

export function VoiceInput({
  children,
  mode = "append",
  onTranscript,
  buttonPlacement = "inside",
  className = "",
}: VoiceInputProps) {
  const isAiClientEnabled = process.env.NEXT_PUBLIC_AI_ENABLED === "true";
  const { locale } = useI18n();
  const strings = getAiStrings(locale);

  const containerRef = useRef<HTMLDivElement>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const errorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearFloatingError = useCallback(() => {
    if (errorTimerRef.current) {
      clearTimeout(errorTimerRef.current);
      errorTimerRef.current = null;
    }
    setErrorMessage(null);
  }, []);

  const handleError = useCallback(
    (msg: string) => {
      clearFloatingError();
      setErrorMessage(msg);
      errorTimerRef.current = setTimeout(() => {
        setErrorMessage(null);
      }, 4500);
    },
    [clearFloatingError]
  );

  const handleTranscript = useCallback(
    (transcript: string) => {
      clearFloatingError();
      onTranscript?.(transcript);

      // Find the native input or textarea element inside our container
      const inputEl = containerRef.current?.querySelector<
        HTMLInputElement | HTMLTextAreaElement
      >("input, textarea");

      const existingValue =
        (children.props.value !== undefined
          ? String(children.props.value)
          : inputEl?.value) ?? "";

      const finalValue =
        mode === "append" && existingValue.trim().length > 0
          ? `${existingValue.trim()} ${transcript.trim()}`
          : transcript.trim();

      if (inputEl) {
        // Set native value via prototype descriptor so React state / form handlers detect the change
        const prototype =
          inputEl instanceof HTMLTextAreaElement
            ? window.HTMLTextAreaElement.prototype
            : window.HTMLInputElement.prototype;

        const nativeSetter = Object.getOwnPropertyDescriptor(
          prototype,
          "value"
        )?.set;

        if (nativeSetter) {
          nativeSetter.call(inputEl, finalValue);
        } else {
          inputEl.value = finalValue;
        }

        // Dispatch synthetic and DOM input/change events
        inputEl.dispatchEvent(new Event("input", { bubbles: true }));
        inputEl.dispatchEvent(new Event("change", { bubbles: true }));

        // Refocus the input so the user can immediately continue editing/typing
        inputEl.focus();
      }

      // Also invoke the child's explicit onChange prop if provided
      if (typeof children.props.onChange === "function") {
        const syntheticEvent = {
          target: {
            value: finalValue,
            name: (children.props as { name?: string }).name || "",
          },
          currentTarget: {
            value: finalValue,
            name: (children.props as { name?: string }).name || "",
          },
          bubbles: true,
        } as unknown as React.ChangeEvent<HTMLInputElement>;

        children.props.onChange(syntheticEvent);
      }
    },
    [children.props, clearFloatingError, mode, onTranscript]
  );

  const {
    isListening,
    isTranscribing,
    startListening,
    stopListening,
  } = useSpeechToText({
    onTranscript: handleTranscript,
    onError: handleError,
  });

  // Cleanup error timer on unmount
  useEffect(() => {
    return () => {
      if (errorTimerRef.current) {
        clearTimeout(errorTimerRef.current);
      }
    };
  }, []);

  // When AI is disabled, render child completely untouched
  if (!isAiClientEnabled) {
    return children;
  }

  const handleMicClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const getMicStatusTitle = () => {
    if (isListening) return strings.voiceStop;
    if (isTranscribing) return strings.voiceProcessing;
    return strings.voiceStart;
  };

  const micButton = (
    <button
      type="button"
      onClick={handleMicClick}
      disabled={isTranscribing}
      aria-label={getMicStatusTitle()}
      aria-pressed={isListening}
      title={getMicStatusTitle()}
      className={`khai-voice-btn relative flex items-center justify-center transition-all duration-200 select-none ${
        buttonPlacement === "inside"
          ? "absolute right-2.5 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-full"
          : "p-2 rounded-xl shrink-0 self-center"
      } ${
        isListening
          ? "bg-red-500 text-white shadow-md shadow-red-500/20 ring-2 ring-red-400/50"
          : isTranscribing
          ? "bg-[var(--forest-mist,#e2ebd8)] text-[var(--forest-deep,#1b3b22)] cursor-wait"
          : "text-[var(--earth-muted,#6b7280)] hover:text-[var(--forest-deep,#1b3b22)] hover:bg-[var(--forest-mist,#e2ebd8)]/60 bg-transparent"
      }`}
    >
      {/* Listening pulse wave indicator */}
      {isListening && (
        <span
          className="absolute -inset-1 rounded-full bg-red-400 opacity-60 animate-ping motion-reduce:animate-none pointer-events-none"
          aria-hidden="true"
        />
      )}

      {isTranscribing ? (
        <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none text-[var(--forest-deep,#1b3b22)]" />
      ) : isListening ? (
        <MicOff className="w-4 h-4 text-white animate-pulse motion-reduce:animate-none" />
      ) : (
        <Mic className="w-4 h-4" />
      )}
    </button>
  );

  return (
    <div
      ref={containerRef}
      className={`khai-voice-wrapper relative ${
        buttonPlacement === "beside" ? "flex items-center gap-2" : ""
      } ${className}`}
    >
      {children}
      {micButton}

      {/* Floating friendly error notification if mic fails */}
      {errorMessage && (
        <div
          data-lenis-prevent
          role="status"
          aria-live="polite"
          className="khai-voice-error absolute left-0 top-full mt-1.5 z-30 flex items-center gap-2 px-3 py-1.5 text-xs rounded-lg bg-amber-50 border border-amber-200 text-amber-900 shadow-md transition-opacity duration-200 animate-in fade-in"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
          <span className="leading-tight">{errorMessage}</span>
          <button
            type="button"
            onClick={clearFloatingError}
            aria-label="Dismiss error"
            className="ml-auto text-amber-600 hover:text-amber-900 font-bold px-1"
          >
            ×
          </button>
        </div>
      )}

      {/* Active listening indicator pill */}
      {isListening && (
        <div
          data-lenis-prevent
          role="status"
          aria-live="polite"
          className="khai-voice-status absolute right-0 bottom-full mb-1 z-30 flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full bg-red-600 text-white font-medium shadow-md transition-all animate-pulse motion-reduce:animate-none"
        >
          <span className="w-2 h-2 rounded-full bg-white animate-ping motion-reduce:animate-none" />
          <span>{strings.voiceListening}</span>
        </div>
      )}
    </div>
  );
}
