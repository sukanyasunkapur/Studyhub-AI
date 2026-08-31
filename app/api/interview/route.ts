/**
 * app/api/interview/route.ts
 * POST { summary: string, history: {role, content}[] }
 * → { text: string }
 */

import { NextRequest, NextResponse } from "next/server";
import { groqChat } from "@/lib/groq";
import { buildInterviewQuestionPrompt } from "@/lib/prompts";

export async function POST(req: NextRequest) {
  try {
    const { summary, history } = await req.json();

    if (!summary?.trim()) {
      return NextResponse.json(
        { error: "Please provide notes to start an interview." },
        { status: 400 }
      );
    }

    const prompt = buildInterviewQuestionPrompt(summary, history || []);

    const text = await groqChat(
      [{ role: "user", content: prompt }],
      300
    );

    return NextResponse.json({ text });
  } catch (err: unknown) {
    console.error("Interview API error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
