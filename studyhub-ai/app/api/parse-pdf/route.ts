/**
 * app/api/parse-pdf/route.ts
 * Extracts raw text from an uploaded PDF file server-side using pdf-parse.
 */

import { NextRequest, NextResponse } from "next/server";
// pdf-parse v2 is ESM-only; use require() to get the default export safely
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PDFParse } = require("pdf-parse");

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "Only PDF files are supported here." }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "File size must be under 5 MB." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    // v2 of pdf-parse uses a class instance and requires Uint8Array
    const parser = new PDFParse(uint8Array);
    const parsed = await parser.getText();
    
    const text = parsed.text?.trim() ?? "";

    if (!text) {
      return NextResponse.json(
        { error: "No readable text found in this PDF. It may be a scanned/image-only PDF." },
        { status: 422 }
      );
    }

    // Return up to 8000 chars to stay within AI model limits
    return NextResponse.json({ text: text.slice(0, 8000), pages: parsed.total });
  } catch (err: unknown) {
    console.error("PDF parse error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: "Failed to parse PDF: " + message }, { status: 500 });
  }
}
