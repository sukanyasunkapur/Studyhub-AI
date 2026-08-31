/**
 * app/api/study-plan/route.ts
 * POST { summary: string }
 * → { plan: { title: string, days: Day[] } }
 */

import { NextRequest, NextResponse } from "next/server";
import { groqChat, extractObject } from "@/lib/groq";
import { buildStudyPlanPrompt } from "@/lib/prompts";

export async function POST(req: NextRequest) {
  try {
    const { summary } = await req.json();

    if (!summary?.trim() || summary.trim().length < 30) {
      return NextResponse.json(
        { error: "Please provide your notes first to generate a study plan." },
        { status: 400 }
      );
    }

    const prompt = buildStudyPlanPrompt(summary);
    const raw = await groqChat([{ role: "user", content: prompt }], 1200);

    const plan = extractObject(raw);

    if (!plan.days || !Array.isArray(plan.days)) {
      throw new Error("Invalid study plan structure returned by model.");
    }

    return NextResponse.json({ plan });
  } catch (err: unknown) {
    console.error("Study Plan API error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
