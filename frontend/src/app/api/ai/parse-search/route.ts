import { connection } from "next/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AI_LIMITS } from "@/lib/ai/config";
import { aiErrorResponse, guardAiRequest } from "@/lib/ai/guard";
import { generateAiStructured } from "@/lib/ai/gemini";

const parseSearchRequestSchema = z.object({
  query: z
    .string()
    .trim()
    .min(2, "Please enter or speak a search query.")
    .max(AI_LIMITS.textMaxChars),
  locale: z.enum(["en", "kn", "hi"]).default("en"),
});

const parseSearchOutputSchema = z.object({
  q: z.string().trim().default(""),
  category: z
    .enum(["all", "vegetables", "grains", "pulses", "spices"])
    .default("all"),
  district: z
    .enum([
      "all",
      "kolar",
      "haveri",
      "dharwad",
      "mandya",
      "belagavi",
      "chitradurga",
      "kalaburagi",
    ])
    .default("all"),
  organic: z.boolean().default(false),
  grade: z
    .enum(["all", "Grade A+", "Grade A", "Grade B"])
    .default("all"),
  sort: z
    .enum(["freshness", "price_asc", "price_desc", "quantity"])
    .default("freshness"),
  maxPrice: z.number().positive().nullable().optional(),
});

const SYSTEM_INSTRUCTION = `You are a search query parser for KhetBazaar, a Karnataka farmer-to-consumer agricultural marketplace.
Convert a natural-language search query (in English, Kannada, or Hindi) into structured filter values.

RULES:
- q: The core crop or farmer keyword in English (e.g. "tomato", "onion", "ragi", "chilli", "capsicum"). Omit filter words like "organic", "in Kolar", "under 20 rupees", "Grade A+". If no specific crop/farmer keyword is given, return "".
- category: Map to "vegetables", "grains", "pulses", "spices", or "all".
- district: Map to lowercase Karnataka district ("kolar", "haveri", "dharwad", "mandya", "belagavi", "chitradurga", "kalaburagi") or "all".
- organic: true only if organic / ಸಾವಯವ / जैविक is requested.
- grade: Map to "Grade A+", "Grade A", "Grade B", or "all".
- sort: If user asks for cheap / under X rupees / lowest price, set "price_asc". If highest price, "price_desc". If bulk/largest stock, "quantity". Otherwise "freshness".
- maxPrice: Numeric price cap if mentioned (e.g. "under 20 rupees" -> 20), otherwise null.`;

export async function POST(req: NextRequest) {
  await connection();

  const guard = await guardAiRequest(req, {
    schema: parseSearchRequestSchema,
    routeKey: "parse_search",
    rateLimit: {
      limit: 30,
      windowMs: 60 * 1000,
    },
    maxBodyBytes: AI_LIMITS.defaultJsonBodyBytes,
  });

  if (!guard.ok) {
    return guard.response;
  }

  const { query, locale } = guard.data;

  try {
    const filters = await generateAiStructured({
      contents: `Locale: ${locale}\nSearch query: "${query}"`,
      systemInstruction: SYSTEM_INSTRUCTION,
      schema: parseSearchOutputSchema,
      temperature: 0.1,
      maxOutputTokens: 256,
    });

    return NextResponse.json({
      ok: true,
      filters,
    });
  } catch (err) {
    return aiErrorResponse(err);
  }
}
