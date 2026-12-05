import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { analyzeWithGemini, GeminiServiceError } from "@/lib/gemini-analyzer";
import { buildLocalFallbackAnalysis } from "@/lib/local-fallback";
import {
  ADVISORY_DISCLAIMER,
  AnalysisApiResponse,
  AnalyzeRequestSchema,
} from "@/lib/schemas";
import { extractUrlsFromText, inspectUrlSafely } from "@/lib/url-analyzer";

const MAX_BODY_BYTES = 24_000;

export const maxDuration = 60;

const ExtendedAnalyzeRequestSchema = AnalyzeRequestSchema.extend({
  useLocalFallback: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader && Number(contentLengthHeader) > MAX_BODY_BYTES) {
    return NextResponse.json(
      {
        error: "Request body is too large. Maximum allowed size is 24 KB.",
        code: "PAYLOAD_TOO_LARGE",
      },
      { status: 413 }
    );
  }

  let rawBodyText = "";
  try {
    rawBodyText = await req.text();
  } catch {
    return NextResponse.json(
      { error: "Unable to read request body.", code: "INVALID_BODY" },
      { status: 400 }
    );
  }

  if (Buffer.byteLength(rawBodyText, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json(
      {
        error: "Request body exceeds the 24 KB limit.",
        code: "PAYLOAD_TOO_LARGE",
      },
      { status: 413 }
    );
  }

  let rawJson: unknown;
  try {
    rawJson = JSON.parse(rawBodyText);
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON.", code: "INVALID_JSON" },
      { status: 400 }
    );
  }

  const parsed = ExtendedAnalyzeRequestSchema.safeParse(rawJson);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid input.";
    return NextResponse.json(
      { error: firstIssue, code: "VALIDATION_ERROR" },
      { status: 400 }
    );
  }

  const { channel, content, contextNote, useLocalFallback } = parsed.data;
  const analysisId = crypto.randomUUID();

  // Safely inspect any URLs structurally (never fetches or visits URLs)
  const urlsToInspect =
    channel === "url" ? [content.trim()] : extractUrlsFromText(content);
  const urlInspections = urlsToInspect.map((u) => inspectUrlSafely(u));

  if (useLocalFallback) {
    const fallbackResult = buildLocalFallbackAnalysis({
      id: analysisId,
      channel,
      content,
      urlInspections,
      errorReason:
        "You requested Limited Local Heuristic Mode. This is a pattern-based check only and NOT a Gemini AI assessment.",
    });
    return NextResponse.json(fallbackResult, { status: 200 });
  }

  try {
    const { report, modelUsed } = await analyzeWithGemini({
      channel,
      content,
      contextNote,
      urlInspections,
    });

    const responsePayload: AnalysisApiResponse = {
      id: analysisId,
      mode: "ai",
      model_used: modelUsed,
      input_channel: channel,
      analyzed_at: new Date().toISOString(),
      content_preview: content.slice(0, 140),
      report,
      url_inspections: urlInspections.length > 0 ? urlInspections : undefined,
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
          url_inspections: urlInspections.length > 0 ? urlInspections : undefined,
        },
        { status: err.statusCode }
      );
    }

    return NextResponse.json(
      {
        error: "An unexpected server error occurred during analysis.",
        code: "INTERNAL_ERROR",
        can_use_local_fallback: true,
        url_inspections: urlInspections.length > 0 ? urlInspections : undefined,
      },
      { status: 500 }
    );
  }
}
