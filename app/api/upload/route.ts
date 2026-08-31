/**
 * app/api/upload/route.ts
 * Uploads a file to the Supabase "notes" storage bucket.
 */

import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase, NOTES_BUCKET } from "@/lib/supabase";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const allowedTypes = ["text/plain", "application/pdf", "text/markdown"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Only .txt, .md, and .pdf files are supported." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size must be under 5 MB." },
        { status: 400 }
      );
    }

    const supabase = createServerSupabase();

    const timestamp = Date.now();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `uploads/public/${timestamp}_${safeName}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from(NOTES_BUCKET)
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Supabase upload error:", uploadError);
      return NextResponse.json(
        { error: "Upload failed: " + uploadError.message },
        { status: 500 }
      );
    }

    const { data: urlData } = supabase.storage
      .from(NOTES_BUCKET)
      .getPublicUrl(storagePath);

    return NextResponse.json({
      success: true,
      path: storagePath,
      publicUrl: urlData.publicUrl,
      fileName: file.name,
      uploadedAt: new Date().toISOString(),
    });
  } catch (err: unknown) {
    console.error("Upload route error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const supabase = createServerSupabase();

    const { data, error } = await supabase.storage
      .from(NOTES_BUCKET)
      .list(`uploads/public`, {
        limit: 50,
        offset: 0,
        sortBy: { column: "created_at", order: "desc" },
      });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const files = (data ?? []).map((f) => {
      const { data: urlData } = supabase.storage
        .from(NOTES_BUCKET)
        .getPublicUrl(`uploads/public/${f.name}`);
      return {
        name: f.name,
        size: f.metadata?.size ?? 0,
        createdAt: f.created_at,
        publicUrl: urlData.publicUrl,
      };
    });

    return NextResponse.json({ files });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
