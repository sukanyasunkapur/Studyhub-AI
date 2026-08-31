/**
 * app/api/ask/route.ts
 * POST { question: string, context: string }
 * → { answer: string, score: number }
 *
 * Model: distilbert/distilbert-base-cased-distilled-squad
 * Extractive QA — answer is always from the context, no hallucination.
 */

import { NextRequest, NextResponse } from "next/server";
import { hfQuery } from "@/lib/hf";

const MODEL = "distilbert/distilbert-base-cased-distilled-squad";

interface HFQAResult {
  answer: string;
  score: number;
  start: number;
  end: number;
}

export async function POST(req: NextRequest) {
  try {
    const { question, context } = await req.json();

    if (!question?.trim()) {
      return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
    }
    if (!context?.trim() || context.trim().length < 30) {
      return NextResponse.json(
        { error: "Please paste your notes first before asking a question." },
        { status: 400 }
      );
    }

    const result = await hfQuery<HFQAResult>(MODEL, {
      inputs: {
        question: question.trim(),
        context: context.slice(0, 3000),
      },
    });

    if (!result.answer || result.answer === "") {
      return NextResponse.json({
        answer: "The answer could not be found in your notes. Try rephrasing the question.",
        score: 0,
      });
    }

    return NextResponse.json({
      answer: result.answer,
      score: parseFloat(result.score.toFixed(3)),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
