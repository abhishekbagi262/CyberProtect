import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { analyzeWithGemini, GeminiServiceError } from "@/lib/gemini-analyzer";
import { buildLocalFallbackAnalysis } from "@/lib/local-fallback";
import { ADVISORY_DISCLAIMER, AnalysisApiResponse } from "@/lib/schemas";
import { inspectUrlSafely } from "@/lib/url-analyzer";

const MAX_BODY_BYTES = 8_000;

export const maxDuration = 60;

const UrlRequestSchema = z.object({
  url: z
    .string()
    .trim()
    .min(3, "Please enter a website link to inspect.")
    .max(2048, "URL exceeds the 2,048-character limit."),
  useLocalFallback: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  let rawText = "";
  try {
    rawText = await req.text();
  } catch {
    return NextResponse.json(
      { error: "Unable to read request body.", code: "INVALID_BODY" },
      { status: 400 }
    );
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Request body exceeds size limit.", code: "PAYLOAD_TOO_LARGE" },
      { status: 413 }
    );
  }

  let json: unknown;
  try {
    json = JSON.parse(rawText);
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON.", code: "INVALID_JSON" },
      { status: 400 }
    );
  }

  const parsed = UrlRequestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid URL input.",
        code: "VALIDATION_ERROR",
      },
      { status: 400 }
    );
  }

  const { url, useLocalFallback } = parsed.data;
  const inspection = inspectUrlSafely(url);
  const analysisId = crypto.randomUUID();

  if (useLocalFallback) {
    return NextResponse.json(
      buildLocalFallbackAnalysis({
        id: analysisId,
        channel: "url",
        content: url,
        urlInspections: [inspection],
        errorReason:
          "You requested Limited Local Heuristic Mode. Structural URL checks ran locally without visiting the website; Gemini AI was not used.",
      }),
      { status: 200 }
    );
  }

  try {
    const { report, modelUsed } = await analyzeWithGemini({
      channel: "url",
      content: url,
      urlInspections: [inspection],
    });

    const responsePayload: AnalysisApiResponse = {
      id: analysisId,
      mode: "ai",
      model_used: modelUsed,
      input_channel: "url",
      analyzed_at: new Date().toISOString(),
      content_preview: url.slice(0, 140),
      report,
      url_inspections: [inspection],
      disclaimer: ADVISORY_DISCLAIMER,
    };

    return NextResponse.json(responsePayload, { status: 200 });
  } catch (err: unknown) {
    if (err instanceof GeminiServiceError) {
      return NextResponse.json(
        {
          error: err.message,
          code: err.code,
          can_use_local_fallback: true,
          url_inspections: [inspection],
        },
        { status: err.statusCode }
      );
    }

    return NextResponse.json(
      {
        error: "An unexpected server error occurred while analyzing the URL.",
        code: "INTERNAL_ERROR",
        can_use_local_fallback: true,
        url_inspections: [inspection],
      },
      { status: 500 }
    );
  }
}
