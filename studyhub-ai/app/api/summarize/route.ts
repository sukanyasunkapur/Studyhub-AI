/**
 * app/api/summarize/route.ts
 * POST { text: string }
 * → { summary: string, bullets: string[] }
 *
 * Model: sshleifer/distilbart-cnn-12-6
 * Fallback: facebook/bart-large-cnn
 */

import { NextRequest, NextResponse } from "next/server";
import { hfQuery } from "@/lib/hf";

const PRIMARY_MODEL = "sshleifer/distilbart-cnn-12-6";
const FALLBACK_MODEL = "facebook/bart-large-cnn";

interface HFSummarizationResult {
  summary_text: string;
}

function extractBullets(text: string): string[] {
  // Split on sentence boundaries and pick top 5
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
  return sentences.slice(0, 5);
}

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text || text.trim().length < 50) {
      return NextResponse.json(
        { error: "Please provide at least 50 characters of notes to summarize." },
        { status: 400 }
      );
    }

    const truncatedText = text.slice(0, 3000); // HF free tier limit

    let result: HFSummarizationResult[];
    try {
      result = await hfQuery<HFSummarizationResult[]>(PRIMARY_MODEL, {
        inputs: truncatedText,
        parameters: { max_length: 250, min_length: 80 },
      });
    } catch {
      // Fallback model
      result = await hfQuery<HFSummarizationResult[]>(FALLBACK_MODEL, {
        inputs: truncatedText,
        parameters: { max_length: 250, min_length: 80 },
      });
    }

    const summary = result[0]?.summary_text ?? "Could not generate summary.";
    const bullets = extractBullets(summary);

    return NextResponse.json({ summary, bullets });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
