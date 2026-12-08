"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const isClientAiEnabled = process.env.NEXT_PUBLIC_AI_ENABLED === "true";

// Dynamically loaded after browser idle (ssr: false) so 3D canvas and initial render are never impacted.
const LazyAiRoot = dynamic(() => import("./AiOverlayShell"), {
  ssr: false,
  loading: () => null,
});

export function AiMount() {
  const [isIdleReady, setIsIdleReady] = useState(false);

  useEffect(() => {
    if (!isClientAiEnabled) return;

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(
        () => {
          setIsIdleReady(true);
        },
        { timeout: 1000 }
      );
      return () => window.cancelIdleCallback(idleId);
    }

    const timeoutId = setTimeout(() => {
      setIsIdleReady(true);
    }, 250);
    return () => clearTimeout(timeoutId);
  }, []);

  if (!isClientAiEnabled || !isIdleReady) {
    return null;
  }

  return <LazyAiRoot />;
}
