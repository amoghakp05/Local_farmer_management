"use client";

import React from "react";
import { AiProvider } from "./AiProvider";
import { AssistantFab } from "./AssistantFab";
import { AssistantPanel } from "./AssistantPanel";

export default function AiOverlayShell() {
  return (
    <AiProvider>
      <div
        data-lenis-prevent
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 60,
          pointerEvents: "none",
        }}
      >
        <AssistantPanel />
        <AssistantFab />
      </div>
    </AiProvider>
  );
}
