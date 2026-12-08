import { connection } from "next/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AI_LIMITS } from "@/lib/ai/config";
import { aiErrorResponse, guardAiRequest } from "@/lib/ai/guard";
import { generateAiStructured } from "@/lib/ai/gemini";
import { listingCreateSchema } from "@/lib/validations";

const extractListingRequestSchema = z.object({
  transcript: z
    .string()
    .trim()
    .min(2, "Please speak or type your crop details.")
    .max(AI_LIMITS.textMaxChars),
  locale: z.enum(["en", "kn", "hi"]).default("kn"),
});

// Structured extraction schema returned by Gemini
const extractedRawSchema = z.object({
  crop: z.string().trim().nullable().optional(),
  quantity: z.number().positive().nullable().optional(),
  unit: z.enum(["kg", "quintal"]).nullable().optional(),
  district: z.string().trim().nullable().optional(),
  price: z.number().positive().nullable().optional(),
  grade: z.enum(["Grade A+", "Grade A", "Grade B"]).nullable().optional(),
  organic: z.boolean().nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
  ambiguousUnit: z.boolean().default(false),
  unitQuestion: z.string().trim().nullable().optional(),
  kgOption: z
    .object({
      quantity: z.number().positive(),
      price: z.number().positive(),
    })
    .nullable()
    .optional(),
  quintalOption: z
    .object({
      quantity: z.number().positive(),
      price: z.number().positive(),
    })
    .nullable()
    .optional(),
});

// Partial listing schema imported directly from the app's canonical Zod validations
const listingFieldValidator = listingCreateSchema.partial();

const SYSTEM_INSTRUCTION = `You are a structured agricultural listing extractor for KhetBazaar (Karnataka, India).
Extract crop listing details from the farmer's spoken or typed text (which may be in English, Kannada, Hindi, or mixed).

RULES:
1. Crop matching:
   - Map spoken crop names to the closest KhetBazaar standard option when applicable:
     * Tomato / ನಾಟಿ ಟೊಮೆಟೊ / ಟೊಮೆಟೊ / टमाटर -> "Country Tomatoes"
     * Byadgi chilli / ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ / ಮೆಣಸಿನಕಾಯಿ / मिर्च -> "Byadgi Red Chillies"
     * Capsicum / shimla mirch / ದೊಣ್ಣೆ ಮೆಣಸಿನಕಾಯಿ / शिमला मिर्च -> "Green Capsicum"
     * Onion / ಈರುಳ್ಳಿ / प्याज -> "Red Onions"
     * Ragi / finger millet / ರಾಗಿ / रागी -> "Native Ragi"
   - If another crop is mentioned, return its clean English name. If no crop is mentioned, return null.

2. Numbers & Currency:
   - Parse Kannada number words (ಒಂದು=1, ಎರಡು=2, ಮೂರು=3, ನಾಲ್ಕು=4, ಐದು=5, ಹತ್ತು=10, ಇಪ್ಪತ್ತು=20, ಐವತ್ತು=50, ನೂರು=100, ಐನೂರು=500, ಸಾವಿರ=1000).
   - Parse Hindi number words (एक=1, दो=2, पांच=5, दस=10, बीस=20, पचास=50, सौ=100, हजार=1000).
   - Strip ₹, Rs, rupees, ರೂಪಾಯಿ, रुपये symbols when extracting numeric price.

3. Units & Quintal/Kg Conversion (1 quintal = 100 kg):
   - Only "kg" or "quintal" are valid units.
   - If the farmer mixes units (e.g., "10 quintal tomato, 18 rupees per kg"), set ambiguousUnit: true, provide a short clear unitQuestion in the user's locale asking whether they want to list per kg or per quintal, and compute both:
     * kgOption: { quantity: 1000, price: 18 }
     * quintalOption: { quantity: 10, price: 1800 }
     * Default quantity/unit/price to the price's unit (e.g. unit: "kg", quantity: 1000, price: 18) OR null if completely unclear.
   - If unit is completely omitted (e.g., "10 tomato 25"), set unit: null, ambiguousUnit: true, and ask in unitQuestion.
   - If units are consistent and clear (e.g., "500 kg tomato at 20 per kg" or "5 quintal onion at 2200 per quintal"), set ambiguousUnit: false.

4. Missing or Uncertain Fields:
   - NEVER guess or invent missing values. Return null for any field not explicitly stated (crop, quantity, unit, district, price, grade, organic, notes).
   - Only set organic: true if the farmer mentions organic / ಸಾವಯವ / जैविक / natural.
   - Only set grade if A+, A, or B / premium / export / first quality is mentioned.
   - Put any extra details (like harvest time, district if not mapped, packaging) into notes, or keep notes null if nothing extra was said.
   - Never include phone numbers in notes.`;

export async function POST(req: NextRequest) {
  await connection();

  const guard = await guardAiRequest(req, {
    schema: extractListingRequestSchema,
    routeKey: "extract_listing",
    rateLimit: {
      limit: 20,
      windowMs: 60 * 1000,
    },
    maxBodyBytes: AI_LIMITS.defaultJsonBodyBytes,
  });

  if (!guard.ok) {
    return guard.response;
  }

  const { transcript, locale } = guard.data;

  try {
    const extracted = await generateAiStructured({
      contents: `Locale: ${locale}\nFarmer input: "${transcript}"`,
      systemInstruction: SYSTEM_INSTRUCTION,
      schema: extractedRawSchema,
      temperature: 0.1,
      maxOutputTokens: 512,
    });

    // Validate extracted listing fields against the app's canonical listingCreateSchema
    const validationPayload: Record<string, unknown> = {};
    if (extracted.crop) validationPayload.title = extracted.crop;
    if (extracted.price !== null && extracted.price !== undefined) {
      validationPayload.pricePerUnit = extracted.price;
    }
    if (extracted.unit) validationPayload.unit = extracted.unit;
    if (extracted.quantity !== null && extracted.quantity !== undefined) {
      validationPayload.totalQuantity = extracted.quantity;
      validationPayload.availableQuantity = extracted.quantity;
    }
    if (extracted.grade) validationPayload.qualityGrade = extracted.grade;
    if (extracted.organic !== null && extracted.organic !== undefined) {
      validationPayload.isOrganic = extracted.organic;
    }
    if (extracted.notes) validationPayload.description = extracted.notes;

    const schemaCheck = listingFieldValidator.safeParse(validationPayload);
    if (!schemaCheck.success) {
      return NextResponse.json(
        { ok: false, error: "Could not validate extracted listing values." },
        { status: 422 }
      );
    }

    // Scrub any accidental phone numbers from notes
    const cleanNotes = extracted.notes
      ? extracted.notes.replace(/(?:\+91[\s-]?)?[6-9]\d{9}/g, "[PHONE]")
      : null;

    return NextResponse.json({
      ok: true,
      data: {
        crop: extracted.crop ?? null,
        quantity: extracted.quantity ?? null,
        unit: extracted.unit ?? null,
        district: extracted.district ?? null,
        price: extracted.price ?? null,
        grade: extracted.grade ?? null,
        organic: extracted.organic ?? null,
        notes: cleanNotes,
        ambiguousUnit: Boolean(extracted.ambiguousUnit),
        unitQuestion: extracted.unitQuestion ?? null,
        kgOption: extracted.kgOption ?? null,
        quintalOption: extracted.quintalOption ?? null,
      },
    });
  } catch (err) {
    return aiErrorResponse(err);
  }
}
