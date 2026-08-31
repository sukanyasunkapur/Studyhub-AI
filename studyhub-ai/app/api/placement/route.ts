/**
 * app/api/placement/route.ts
 * POST { topic: string, summary: string }
 * → { tip: string, stats: DomainStats }
 *
 * Gets domain stats from placement-stats.json, builds a data-rich prompt,
 * calls Groq llama3, returns a 5-line placement suggestion.
 */

import { NextRequest, NextResponse } from "next/server";
import { groqChat } from "@/lib/groq";
import { buildPlacementPrompt } from "@/lib/prompts";
import { getDomainForTopic, getStatsForDomain } from "@/lib/placement-lookup";

export async function POST(req: NextRequest) {
  try {
    const { topic, summary } = await req.json();

    if (!topic?.trim()) {
      return NextResponse.json(
        { error: "Please provide a topic for placement analysis." },
        { status: 400 }
      );
    }

    const domain = getDomainForTopic(topic);
    const stats = getStatsForDomain(domain);
    const prompt = buildPlacementPrompt(topic, stats);

    const rawTip = await groqChat(
      [
        {
          role: "system",
          content:
            "You are a concise placement advisor for Indian engineering students. Always reference the actual numbers from the data provided. Do not add disclaimers.",
        },
        { role: "user", content: prompt },
      ],
      350
    );

    // Split by lines, remove numbers and dots, filter empty lines
    const tips = rawTip
      .split(/\n+/)
      .map((line) => line.replace(/^\d+\.\s*/, "").trim())
      .filter((line) => line.length > 5);

    return NextResponse.json({ tips, stats, domain });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
