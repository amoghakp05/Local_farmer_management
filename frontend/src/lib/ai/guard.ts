import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { AI_LIMITS, isAiEnabled } from "./config";
import { AiServiceError } from "./gemini";

export interface AiGuardOptions<T> {
  schema: z.ZodType<T>;
  routeKey: string;
  rateLimit?: {
    limit?: number;
    windowMs?: number;
  };
  maxBodyBytes?: number;
}

export type AiGuardResult<T> =
  | { ok: true; data: T; clientIp: string }
  | { ok: false; response: NextResponse };

/**
 * Shared security guard for /api/ai/* routes:
 * 1. Server feature flag check (AI_ENABLED)
 * 2. IP token-bucket rate limit (reusing src/lib/security/rate-limit.ts)
 * 3. Request body byte-size cap
 * 4. JSON parsing and Zod schema validation
 */
export async function guardAiRequest<T>(
  req: NextRequest,
  options: AiGuardOptions<T>
): Promise<AiGuardResult<T>> {
  if (!isAiEnabled()) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "AI features are currently disabled." },
        { status: 503 }
      ),
    };
  }

  const clientIp = getClientIp(req);
  const rateCheck = checkRateLimit(`ai_${options.routeKey}_${clientIp}`, {
    limit: options.rateLimit?.limit ?? 15,
    windowMs: options.rateLimit?.windowMs ?? 60 * 1000,
  });

  if (!rateCheck.success) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Too many AI requests. Please try again shortly." },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": rateCheck.limit.toString(),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": rateCheck.reset.toString(),
          },
        }
      ),
    };
  }

  const maxBytes = options.maxBodyBytes ?? AI_LIMITS.defaultJsonBodyBytes;
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (!Number.isNaN(declaredLength) && declaredLength > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json(
          { ok: false, error: "Request payload is too large." },
          { status: 413 }
        ),
      };
    }
  }

  let rawBody: string;
  try {
    rawBody = await req.text();
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Unable to read request payload." },
        { status: 400 }
      ),
    };
  }

  if (Buffer.byteLength(rawBody, "utf8") > maxBytes) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Request payload is too large." },
        { status: 413 }
      ),
    };
  }

  let parsedJson: unknown;
  try {
    parsedJson = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Invalid JSON payload." },
        { status: 400 }
      ),
    };
  }

  const parsed = options.schema.safeParse(parsedJson);
  if (!parsed.success) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Invalid request parameters." },
        { status: 400 }
      ),
    };
  }

  return { ok: true, data: parsed.data, clientIp };
}

/**
 * Converts AI errors into safe generic HTTP responses without leaking internals or keys.
 */
export function aiErrorResponse(err: unknown): NextResponse {
  if (err instanceof AiServiceError) {
    return NextResponse.json(
      { ok: false, error: err.message, code: err.code },
      { status: err.status }
    );
  }
  return NextResponse.json(
    { ok: false, error: "AI assistant is temporarily unavailable." },
    { status: 500 }
  );
}
