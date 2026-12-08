import { GoogleGenAI, type ContentListUnion } from "@google/genai";
import { z } from "zod";
import { AI_LIMITS, getAiConfig, getGeminiApiKey, isAiEnabled } from "./config";

export type AiErrorCode =
  | "AI_DISABLED"
  | "MISSING_API_KEY"
  | "TIMEOUT"
  | "RATE_LIMITED"
  | "UPSTREAM_ERROR"
  | "INVALID_OUTPUT";

export class AiServiceError extends Error {
  readonly code: AiErrorCode;
  readonly status: number;
  readonly retryable: boolean;

  constructor(
    code: AiErrorCode,
    message: string,
    options: { status?: number; retryable?: boolean } = {}
  ) {
    super(message);
    this.name = "AiServiceError";
    this.code = code;
    this.status = options.status ?? 503;
    this.retryable = options.retryable ?? false;
  }
}

export interface GenerateTextOptions {
  contents: ContentListUnion;
  systemInstruction?: string;
  model?: string;
  vision?: boolean;
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
  responseMimeType?: string;
}

export interface GenerateStructuredOptions<T> extends GenerateTextOptions {
  schema: z.ZodType<T>;
}

function createGeminiClient(): GoogleGenAI {
  if (typeof window !== "undefined") {
    throw new AiServiceError("UPSTREAM_ERROR", "AI client is server-only.", {
      status: 500,
    });
  }
  if (!isAiEnabled()) {
    throw new AiServiceError("AI_DISABLED", "AI features are disabled.", {
      status: 503,
    });
  }
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new AiServiceError("MISSING_API_KEY", "AI service is not configured.", {
      status: 503,
    });
  }
  return new GoogleGenAI({ apiKey });
}

function classifySdkError(err: unknown): AiServiceError {
  if (err instanceof AiServiceError) {
    return err;
  }

  const rawMsg =
    err instanceof Error ? err.message : typeof err === "string" ? err : "";
  const lower = rawMsg.toLowerCase();

  if (lower.includes("abort") || lower.includes("timeout") || lower.includes("timed out")) {
    return new AiServiceError("TIMEOUT", "AI request timed out.", {
      status: 504,
      retryable: true,
    });
  }

  if (lower.includes("429") || lower.includes("resource_exhausted") || lower.includes("quota")) {
    return new AiServiceError("RATE_LIMITED", "AI service is temporarily busy.", {
      status: 429,
      retryable: true,
    });
  }

  if (
    lower.includes("500") ||
    lower.includes("502") ||
    lower.includes("503") ||
    lower.includes("504") ||
    lower.includes("network") ||
    lower.includes("fetch") ||
    lower.includes("econnreset")
  ) {
    return new AiServiceError("UPSTREAM_ERROR", "AI service is temporarily unavailable.", {
      status: 502,
      retryable: true,
    });
  }

  return new AiServiceError("UPSTREAM_ERROR", "AI request could not be completed.", {
    status: 502,
    retryable: false,
  });
}

async function runWithTimeout<T>(
  timeoutMs: number,
  fn: (signal: AbortSignal) => Promise<T>
): Promise<T> {
  const controller = new AbortController();
  let timerId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timerId = setTimeout(() => {
      controller.abort();
      reject(
        new AiServiceError("TIMEOUT", "AI request timed out.", {
          status: 504,
          retryable: true,
        })
      );
    }, timeoutMs);
  });

  try {
    return await Promise.race([fn(controller.signal), timeoutPromise]);
  } finally {
    if (timerId !== undefined) {
      clearTimeout(timerId);
    }
  }
}

/**
 * Invokes Gemini generateContent with a 15s timeout and a single retry for transient errors.
 */
export async function generateAiText(options: GenerateTextOptions): Promise<string> {
  const client = createGeminiClient();
  const cfg = getAiConfig();
  const model =
    options.model?.trim() || (options.vision ? cfg.visionModel : cfg.model);
  const timeoutMs = options.timeoutMs ?? AI_LIMITS.requestTimeoutMs;

  let lastError: AiServiceError | null = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await runWithTimeout(timeoutMs, (signal) =>
        client.models.generateContent({
          model,
          contents: options.contents,
          config: {
            abortSignal: signal,
            systemInstruction: options.systemInstruction,
            temperature: options.temperature ?? 0.3,
            maxOutputTokens: options.maxOutputTokens ?? 1024,
            responseMimeType: options.responseMimeType,
          },
        })
      );

      const text = response.text?.trim();
      if (!text) {
        throw new AiServiceError("INVALID_OUTPUT", "AI returned an empty response.", {
          status: 502,
          retryable: attempt === 0,
        });
      }
      return text;
    } catch (err) {
      const typed = classifySdkError(err);
      lastError = typed;
      if (attempt === 0 && typed.retryable) {
        continue;
      }
      throw typed;
    }
  }

  throw (
    lastError ??
    new AiServiceError("UPSTREAM_ERROR", "AI request failed.", { status: 502 })
  );
}

function extractJsonText(raw: string): string {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  return raw.trim();
}

/**
 * Requests JSON output from Gemini and validates it against a Zod schema before returning.
 */
export async function generateAiStructured<T>(
  options: GenerateStructuredOptions<T>
): Promise<T> {
  const rawText = await generateAiText({
    ...options,
    responseMimeType: options.responseMimeType ?? "application/json",
  });

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(extractJsonText(rawText));
  } catch {
    throw new AiServiceError("INVALID_OUTPUT", "AI returned malformed structured output.", {
      status: 502,
    });
  }

  const validated = options.schema.safeParse(parsedJson);
  if (!validated.success) {
    throw new AiServiceError("INVALID_OUTPUT", "AI output failed schema validation.", {
      status: 502,
    });
  }

  return validated.data;
}
