"use client";

import React from "react";
import { MessageSquare, X, Sparkles } from "lucide-react";
import { useAi } from "./AiProvider";

export function AssistantFab() {
  const { isOpen, setIsOpen, strings } = useAi();

  return (
    <div className="khai-fab-container fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 pointer-events-auto">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={isOpen ? strings.closeAssistant : strings.openAssistant}
        title={isOpen ? strings.closeAssistant : strings.openAssistant}
        className={`khai-fab group relative flex items-center justify-center p-3.5 sm:p-4 rounded-full bg-[var(--forest-700,#1b5e20)] text-white shadow-lg shadow-emerald-950/30 transition-all duration-300 select-none outline-none focus-visible:ring-4 focus-visible:ring-[var(--forest-sage,#8ca37d)] hover:brightness-110 ${
          isOpen ? "rotate-90" : "hover:scale-105 active:scale-95"
        }`}
      >
        {/* Subtle ambient pulse ring when closed */}
        {!isOpen && (
          <span
            className="absolute -inset-1 rounded-full bg-[var(--forest-700,#1b5e20)] opacity-35 animate-ping motion-reduce:animate-none pointer-events-none"
            aria-hidden="true"
          />
        )}

        {isOpen ? (
          <X className="w-6 h-6 text-white transition-transform" />
        ) : (
          <div className="relative flex items-center justify-center">
            <MessageSquare className="w-6 h-6 text-white" />
            <Sparkles className="w-3.5 h-3.5 text-white absolute -top-1.5 -right-2 animate-bounce motion-reduce:animate-none" />
          </div>
        )}

        {/* Hover tooltip badge on larger screens */}
        {!isOpen && (
          <span className="hidden sm:inline-flex absolute right-full mr-3 top-1/2 -translate-y-1/2 px-3 py-1 text-xs font-semibold rounded-full bg-[var(--forest-700,#1b5e20)] text-white shadow-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            {strings.openAssistant}
          </span>
        )}
      </button>
    </div>
  );
}
