/**
 * lib/groq.ts
 * Groq API helper (OpenAI-compatible, free tier)
 */

const GROQ_BASE = "https://api.groq.com/openai/v1";
const GROQ_KEY = process.env.GROQ_API_KEY!;
const GROQ_MODEL = "openai/gpt-oss-20b";

export interface GroqMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function groqChat(
  messages: GroqMessage[],
  maxTokens = 400
): Promise<string> {
  const res = await fetch(`${GROQ_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${GROQ_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages,
      max_tokens: maxTokens,
      temperature: 0.4,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

/**
 * Strips markdown code fences from a model response.
 */
function stripFences(raw: string): string {
  return raw
    .replace(/^```(?:json)?\s*/im, "")
    .replace(/\s*```\s*$/im, "")
    .trim();
}

/**
 * Attempts to fix common JSON issues like trailing commas before ] or }
 */
function fixCommonJsonIssues(s: string): string {
  // Remove trailing commas before closing brackets
  return s
    .replace(/,\s*]/g, "]")
    .replace(/,\s*}/g, "}");
}

/**
 * Robustly extracts the first JSON array from a string.
 * Handles: markdown fences, extra text, trailing commas, nested objects.
 */
export function extractArray(raw: string): unknown[] {
  const stripped = stripFences(raw);

  // Strategy 1: find the outermost array using bracket matching
  const start = stripped.indexOf("[");
  if (start !== -1) {
    let depth = 0;
    for (let i = start; i < stripped.length; i++) {
      if (stripped[i] === "[") depth++;
      else if (stripped[i] === "]") {
        depth--;
        if (depth === 0) {
          const candidate = fixCommonJsonIssues(stripped.slice(start, i + 1));
          try {
            const parsed = JSON.parse(candidate);
            if (Array.isArray(parsed)) return parsed;
          } catch {
            // try next strategy
          }
          break;
        }
      }
    }
  }

  // Strategy 2: model may have returned an object wrapping the array
  // e.g. {"cards": [...]} or {"questions": [...]}
  const objStart = stripped.indexOf("{");
  if (objStart !== -1) {
    let depth = 0;
    for (let i = objStart; i < stripped.length; i++) {
      if (stripped[i] === "{") depth++;
      else if (stripped[i] === "}") {
        depth--;
        if (depth === 0) {
          const candidate = fixCommonJsonIssues(stripped.slice(objStart, i + 1));
          try {
            const parsed = JSON.parse(candidate);
            if (parsed && typeof parsed === "object") {
              // Return the first array value found in the object
              for (const val of Object.values(parsed)) {
                if (Array.isArray(val)) return val;
              }
            }
          } catch {
            // fall through
          }
          break;
        }
      }
    }
  }

  console.error("[extractArray] Could not extract JSON. Raw response:\n", raw);
  throw new Error("Model did not return a valid JSON array. Please try again.");
}

/**
 * Robustly extracts the first JSON object from a string.
 */
export function extractObject(raw: string): Record<string, unknown> {
  const stripped = stripFences(raw);

  const start = stripped.indexOf("{");
  if (start !== -1) {
    let depth = 0;
    for (let i = start; i < stripped.length; i++) {
      if (stripped[i] === "{") depth++;
      else if (stripped[i] === "}") {
        depth--;
        if (depth === 0) {
          const candidate = fixCommonJsonIssues(stripped.slice(start, i + 1));
          try {
            const parsed = JSON.parse(candidate);
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
              return parsed as Record<string, unknown>;
            }
          } catch {
            // fall through
          }
          break;
        }
      }
    }
  }

  console.error("[extractObject] Could not extract JSON. Raw response:\n", raw);
  throw new Error("Model did not return a valid JSON object. Please try again.");
}
