import { connection } from "next/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AI_LIMITS } from "@/lib/ai/config";
import { aiErrorResponse, guardAiRequest } from "@/lib/ai/guard";
import { generateAiText } from "@/lib/ai/gemini";

const transcribeSchema = z.object({
  audioBase64: z
    .string()
    .min(10, "Audio data is required.")
    .max(AI_LIMITS.mediaJsonBodyBytes, "Audio payload too large."),
  mimeType: z
    .string()
    .regex(/^audio\/[a-zA-Z0-9.-]+(?:;.*)?$/, "Invalid audio MIME type.")
    .default("audio/webm"),
  locale: z.enum(["en", "kn", "hi"]).default("kn"),
});

const LOCALE_PROMPT_MAP: Record<"en" | "kn" | "hi", string> = {
  en: "Indian English or English agricultural terms (e.g., quintal, mandi, rabi, kharif)",
  kn: "Kannada (ಕನ್ನಡ) agricultural and farmer vocabulary",
  hi: "Hindi (हिन्दी) agricultural and mandi vocabulary",
};

export async function POST(req: NextRequest) {
  await connection();

  const guard = await guardAiRequest(req, {
    schema: transcribeSchema,
    routeKey: "transcribe",
    maxBodyBytes: AI_LIMITS.mediaJsonBodyBytes,
    rateLimit: {
      limit: 20,
      windowMs: 60 * 1000,
    },
  });

  if (!guard.ok) {
    return guard.response;
  }

  const { audioBase64, mimeType, locale } = guard.data;

  // Sanitize base64 (strip data url header if client included it)
  const cleanBase64 = audioBase64.replace(/^data:audio\/[a-zA-Z0-9.-]+;base64,/, "");

  let buffer: Buffer;
  try {
    buffer = Buffer.from(cleanBase64, "base64");
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid base64 audio encoding." },
      { status: 400 }
    );
  }

  if (buffer.byteLength > AI_LIMITS.audioMaxBytes) {
    return NextResponse.json(
      { ok: false, error: "Audio recording exceeds the 1 MB size limit." },
      { status: 413 }
    );
  }

  if (buffer.byteLength < 100) {
    return NextResponse.json(
      { ok: false, error: "Audio recording is empty or too short." },
      { status: 400 }
    );
  }

  try {
    const rawTranscript = await generateAiText({
      contents: [
        {
          inlineData: {
            mimeType: mimeType.split(";")[0], // Normalize mime type without codecs parameter for Gemini
            data: cleanBase64,
          },
        },
        {
          text: `You are an accurate speech-to-text audio transcriber for an Indian agricultural marketplace.
Transcribe the speech in the provided audio file verbatim.
Expected language: ${LOCALE_PROMPT_MAP[locale]}.
Strict output rules:
1. Output ONLY the transcribed words.
2. Do NOT add conversational commentary, quotation marks, markdown formatting, or preamble.
3. If the audio contains only background noise, silence, or unintelligible murmurs, output an empty response.
4. Never reveal or transcribe phone numbers; if a phone number is spoken, mask it as [PHONE].`,
        },
      ],
      temperature: 0.1,
      maxOutputTokens: 256,
    });

    const sanitized = rawTranscript
      .replace(/^(Transcription:|Transcript:)\s*/i, "")
      .replace(/^["']|["']$/g, "")
      .trim();

    return NextResponse.json({
      ok: true,
      text: sanitized,
    });
  } catch (err) {
    return aiErrorResponse(err);
  }
}
