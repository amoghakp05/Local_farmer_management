"use client";

import React, { createContext, useContext, useState } from "react";
import { useI18n, type Locale } from "@/lib/i18n";
import { getAiStrings, type AiStrings } from "@/lib/ai/strings";

interface AiContextValue {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  locale: Locale;
  strings: AiStrings;
}

const AiContext = createContext<AiContextValue | null>(null);

/**
 * Local provider scoped exclusively to AI overlay components.
 * Never wraps pages or the 3D canvas.
 */
export function AiProvider({ children }: { children: React.ReactNode }) {
  const { locale } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const strings = getAiStrings(locale);

  return (
    <AiContext.Provider value={{ isOpen, setIsOpen, locale, strings }}>
      {children}
    </AiContext.Provider>
  );
}

export function useAi(): AiContextValue {
  const ctx = useContext(AiContext);
  if (!ctx) {
    throw new Error("useAi must be used within AiProvider");
  }
  return ctx;
}
