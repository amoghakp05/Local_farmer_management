export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const DEFAULT_GEMINI_VISION_MODEL = "gemini-3.5-flash-lite";

// Retired or unsupported Gemini model prefixes that return 404 for new keys
const RETIRED_MODEL_PATTERN = /^gemini-(?:1\.|2\.0|2\.5)/i;

function resolveValidModel(raw: string | undefined, fallback: string): string {
  const trimmed = raw?.trim();
  if (!trimmed || !/^gemini-/i.test(trimmed) || RETIRED_MODEL_PATTERN.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

export const AI_LIMITS = {
  textMaxChars: 2000,
  audioMaxBytes: 1024 * 1024, // 1 MB
  audioMaxSeconds: 30,
  imageMaxBytes: 4 * 1024 * 1024, // 4 MB
  defaultJsonBodyBytes: 16 * 1024, // 16 KB for standard text JSON payloads
  mediaJsonBodyBytes: 6 * 1024 * 1024, // 6 MB for base64 image/audio JSON payloads
  requestTimeoutMs: 20_000,
} as const;

export interface AiServerConfig {
  enabled: boolean;
  hasApiKey: boolean;
  model: string;
  visionModel: string;
}

/**
 * Server-side feature flag check (evaluated at request time).
 * Must only be trusted on the server; client UI uses NEXT_PUBLIC_AI_ENABLED.
 */
export function isAiEnabled(): boolean {
  return process.env.AI_ENABLED === "true";
}

/**
 * Reads the server-only GEMINI_API_KEY at request time without ever exposing or logging it.
 * Treats empty values and the .env.example placeholder as unconfigured.
 */
export function getGeminiApiKey(): string | null {
  if (typeof window !== "undefined") {
    return null;
  }
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw || raw === "your-gemini-key-here") {
    return null;
  }
  return raw;
}

/**
 * Returns non-sensitive server configuration evaluated at request time with valid model defaults.
 */
export function getAiConfig(): AiServerConfig {
  const model = resolveValidModel(process.env.GEMINI_MODEL, DEFAULT_GEMINI_MODEL);
  const visionModel = resolveValidModel(
    process.env.GEMINI_VISION_MODEL,
    DEFAULT_GEMINI_VISION_MODEL
  );

  return {
    enabled: isAiEnabled(),
    hasApiKey: getGeminiApiKey() !== null,
    model,
    visionModel,
  };
}
