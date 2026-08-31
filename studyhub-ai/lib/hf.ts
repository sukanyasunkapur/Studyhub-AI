/**
 * lib/hf.ts
 * Hugging Face Inference API helper
 */

const HF_BASE = "https://api-inference.huggingface.co/models";
const HF_KEY = process.env.HUGGINGFACE_API_KEY!;

export async function hfQuery<T = unknown>(
  model: string,
  payload: Record<string, unknown>,
  retries = 3
): Promise<T> {
  for (let i = 0; i < retries; i++) {
    const res = await fetch(`${HF_BASE}/${model}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HF_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (res.status === 503) {
      // Model loading — wait and retry
      const wait = (i + 1) * 4000;
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`HF API error ${res.status}: ${err}`);
    }

    return res.json() as T;
  }
  throw new Error("HF model timed out after retries. Try again in a few seconds.");
}
