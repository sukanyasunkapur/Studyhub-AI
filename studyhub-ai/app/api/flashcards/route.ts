/**
 * app/api/flashcards/route.ts
 * POST { summary: string }
 * → { cards: { question: string, answer: string }[] }
 */

import { NextRequest, NextResponse } from "next/server";
import { groqChat, extractArray } from "@/lib/groq";
import { buildFlashcardPrompt } from "@/lib/prompts";

export async function POST(req: NextRequest) {
  try {
    const { summary } = await req.json();

    if (!summary?.trim() || summary.trim().length < 30) {
      return NextResponse.json(
        { error: "Please provide your notes first before generating flashcards." },
        { status: 400 }
      );
    }

    const prompt = buildFlashcardPrompt(summary);
    const raw = await groqChat([{ role: "user", content: prompt }], 800);

    const cards = extractArray(raw) as { question: string; answer: string }[];

    const valid = cards
      .filter((c) => c.question && c.answer)
      .slice(0, 5);

    if (valid.length === 0) {
      throw new Error("No valid flashcards were generated. Please try again.");
    }

    return NextResponse.json({ cards: valid });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
