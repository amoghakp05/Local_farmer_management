import { connection } from "next/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AI_LIMITS } from "@/lib/ai/config";
import { aiErrorResponse, guardAiRequest } from "@/lib/ai/guard";
import { generateAiText } from "@/lib/ai/gemini";

const priceAdviceSchema = z.object({
  crop: z.string().trim().min(1).max(100),
  unit: z.enum(["kg", "quintal"]).default("kg"),
  grade: z.string().trim().max(40).default("Grade A"),
  isOrganic: z.boolean().default(false),
  modalPrice: z.number().positive(),
  minSuggested: z.number().positive(),
  maxSuggested: z.number().positive(),
  trend: z.enum(["up", "down", "stable"]).default("stable"),
  askingPrice: z.number().positive().optional(),
  locale: z.enum(["en", "kn", "hi"]).default("kn"),
});

const LOCALE_NAME_MAP: Record<"en" | "kn" | "hi", string> = {
  en: "English",
  kn: "Kannada (ಕನ್ನಡ)",
  hi: "Hindi (हिन्दी)",
};

export async function POST(req: NextRequest) {
  await connection();

  const guard = await guardAiRequest(req, {
    schema: priceAdviceSchema,
    routeKey: "price_advice",
    rateLimit: {
      limit: 30,
      windowMs: 60 * 1000,
    },
    maxBodyBytes: AI_LIMITS.defaultJsonBodyBytes,
  });

  if (!guard.ok) {
    return guard.response;
  }

  const d = guard.data;

  const systemInstruction = `You are a helpful agricultural market advisor for KhetBazaar.
Explain the pre-computed fair price range in 2 to 3 short, simple sentences in ${LOCALE_NAME_MAP[d.locale]}.
STRICT RULES:
- Use the EXACT numbers provided below. NEVER change, recalculate, round differently, or invent any price numbers.
- Remind the farmer gently that this is a suggestion only and they decide the final price.
- Do not include markdown headings or bullet lists; output plain, warm prose.`;

  const prompt = `Crop: ${d.crop} (${d.grade}${d.isOrganic ? ", Organic" : ""})
Benchmark modal price: ₹${d.modalPrice}/${d.unit}
Suggested fair range: ₹${d.minSuggested} to ₹${d.maxSuggested} per ${d.unit}
Recent market trend: ${d.trend}${
    d.askingPrice ? `\nFarmer asking price: ₹${d.askingPrice}/${d.unit}` : ""
  }`;

  try {
    const explanation = await generateAiText({
      contents: prompt,
      systemInstruction,
      temperature: 0.2,
      maxOutputTokens: 200,
    });

    return NextResponse.json({
      ok: true,
      explanation: explanation.trim(),
    });
  } catch (err) {
    return aiErrorResponse(err);
  }
}
