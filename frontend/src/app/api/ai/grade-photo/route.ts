import { connection } from "next/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AI_LIMITS } from "@/lib/ai/config";
import { aiErrorResponse, guardAiRequest } from "@/lib/ai/guard";
import { generateAiStructured } from "@/lib/ai/gemini";

const gradePhotoRequestSchema = z.object({
  imageBase64: z
    .string()
    .min(20, "Image data is required.")
    .max(AI_LIMITS.mediaJsonBodyBytes, "Image payload too large."),
  mimeType: z
    .string()
    .regex(/^image\/(jpeg|jpg|png|webp)$/i, "Unsupported image format.")
    .default("image/jpeg"),
  crop: z.string().trim().max(100).optional(),
  locale: z.enum(["en", "kn", "hi"]).default("kn"),
});

const gradePhotoOutputSchema = z.object({
  isCrop: z.boolean().default(true),
  grade: z.enum(["A+", "A", "B"]),
  defects: z.array(z.string().trim().max(120)).max(6).default([]),
  confidence: z.number().min(0).max(1),
});

const LOCALE_NAME_MAP: Record<"en" | "kn" | "hi", string> = {
  en: "English",
  kn: "Kannada (ಕನ್ನಡ)",
  hi: "Hindi (हिन्दी)",
};

export async function POST(req: NextRequest) {
  await connection();

  const guard = await guardAiRequest(req, {
    schema: gradePhotoRequestSchema,
    routeKey: "grade_photo",
    rateLimit: {
      limit: 15,
      windowMs: 60 * 1000,
    },
    maxBodyBytes: AI_LIMITS.mediaJsonBodyBytes,
  });

  if (!guard.ok) {
    return guard.response;
  }

  const { imageBase64, mimeType, crop, locale } = guard.data;
  const cleanBase64 = imageBase64.replace(
    /^data:image\/[a-zA-Z0-9.+-]+;base64,/,
    ""
  );

  let buffer: Buffer;
  try {
    buffer = Buffer.from(cleanBase64, "base64");
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid base64 image encoding." },
      { status: 400 }
    );
  }

  if (buffer.byteLength > AI_LIMITS.imageMaxBytes) {
    return NextResponse.json(
      { ok: false, error: "Image exceeds the 4 MB size limit." },
      { status: 413 }
    );
  }

  if (buffer.byteLength < 200) {
    return NextResponse.json(
      { ok: false, error: "Image file is empty or corrupted." },
      { status: 400 }
    );
  }

  const systemInstruction = `You are an agricultural produce quality inspector for KhetBazaar.
Inspect the uploaded image and classify the crop quality grade.

RULES:
1. First check whether the photo actually depicts an agricultural crop, vegetable, fruit, grain, or spice.
   - If the photo is NOT a crop (e.g., selfie, blank wall, vehicle, random text), set isCrop: false, confidence: 0.1, grade: "B", defects: [].
2. If it IS a crop (set isCrop: true):
   - "A+": Uniform size and vibrant natural color, fresh, zero visible blemishes, bruising, mold, or pest holes.
   - "A": Good commercial APMC quality, clean and fresh, minor natural size/shape variation.
   - "B": Visible surface blemishes, spots, uneven sizing, or slight bruising suitable for bulk/processing.
3. List up to 4 short, specific visual defects in ${LOCALE_NAME_MAP[locale]} (empty array [] if clean).
4. Set confidence between 0.0 and 1.0 based on lighting, focus, and clarity (set < 0.5 if blurry, dark, or too far away).`;

  try {
    const result = await generateAiStructured({
      vision: true,
      contents: [
        {
          inlineData: {
            mimeType: mimeType.toLowerCase() === "image/jpg" ? "image/jpeg" : mimeType,
            data: cleanBase64,
          },
        },
        {
          text: crop
            ? `Expected crop: ${crop}. Inspect visual quality and return JSON.`
            : "Inspect visual crop quality and return JSON.",
        },
      ],
      systemInstruction,
      schema: gradePhotoOutputSchema,
      temperature: 0.1,
      maxOutputTokens: 300,
    });

    return NextResponse.json({
      ok: true,
      data: result,
    });
  } catch (err) {
    return aiErrorResponse(err);
  }
}
