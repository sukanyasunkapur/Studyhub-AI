/**
 * app/api/quiz/route.ts
 * POST { summary: string }
 * → { questions: { question: string, options: string[], answer: number, explanation: string }[] }
 */

import { NextRequest, NextResponse } from "next/server";
import { groqChat, extractArray } from "@/lib/groq";
import { buildQuizPrompt } from "@/lib/prompts";

export async function POST(req: NextRequest) {
  try {
    const { summary } = await req.json();

    if (!summary?.trim() || summary.trim().length < 30) {
      return NextResponse.json(
        { error: "Please provide your notes first before generating a quiz." },
        { status: 400 }
      );
    }

    const prompt = buildQuizPrompt(summary);
    const raw = await groqChat([{ role: "user", content: prompt }], 1200);

    const questions = extractArray(raw) as {
      question: string;
      options: string[];
      answer: number;
      explanation: string;
    }[];

    const valid = questions
      .filter(
        (q) =>
          q.question &&
          Array.isArray(q.options) &&
          q.options.length === 4 &&
          typeof q.answer === "number"
      )
      .slice(0, 5);

    if (valid.length === 0) {
      throw new Error("No valid questions were generated. Please try again.");
    }

    return NextResponse.json({ questions: valid });
  } catch (err: unknown) {
    console.error("Quiz API error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
