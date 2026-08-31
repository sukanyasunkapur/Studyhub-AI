"use client";
import { useState, useRef, useCallback } from "react";
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2, CloudUpload } from "lucide-react";

interface NoteInputProps {
  onTextReady: (text: string) => void;
}

export default function NoteInput({ onTextReady }: NoteInputProps) {
  const [text, setText] = useState("");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    setUploading(true);
    setUploadStatus(null);

    // ── Step 1: Extract text client-side (txt/md) or server-side (pdf) ──────
    if (file.type === "text/plain" || file.type === "text/markdown") {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = (e.target?.result as string) ?? "";
        const sliced = content.slice(0, 8000);
        setText(sliced);
        onTextReady(sliced);
      };
      reader.readAsText(file);
    } else if (file.type === "application/pdf") {
      try {
        const pdfForm = new FormData();
        pdfForm.append("file", file);
        const pdfRes = await fetch("/api/parse-pdf", { method: "POST", body: pdfForm });
        const pdfData = await pdfRes.json();
        if (!pdfRes.ok) throw new Error(pdfData.error || "PDF parse failed");
        const extracted = pdfData.text ?? "";
        setText(extracted);
        onTextReady(extracted);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "PDF text extraction failed";
        setUploadStatus({ type: "error", message: msg });
        setUploading(false);
        return; // Don't attempt cloud upload if parsing failed
      }
    }

    // ── Step 2: Upload file to Supabase cloud storage ────────────────────────
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setUploadedFile(file.name);
      setUploadStatus({ type: "success", message: `"${file.name}" loaded & saved to cloud ✓` });
    } catch {
      // Text was already extracted successfully — cloud save is optional
      // Show as a neutral info message, not a red error
      setUploadedFile(file.name);
      setUploadStatus({ type: "success", message: `"${file.name}" loaded ✓  (cloud save unavailable — check Supabase config)` });
    } finally {
      setUploading(false);
    }
  }, [onTextReady]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleTextChange = (val: string) => {
    setText(val);
    onTextReady(val);
  };

  return (
    <div className="space-y-4">
      {/* Textarea */}
      <div className="relative">
        <textarea
          id="note-input-textarea"
          className="input-base"
          style={{ minHeight: 180, fontFamily: "monospace", fontSize: 13 }}
          placeholder="Paste your study notes here…&#10;&#10;Tip: The more detailed your notes, the better the AI results."
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
        />
        {text && (
          <button
            onClick={() => { setText(""); onTextReady(""); setUploadedFile(null); setUploadStatus(null); }}
            className="btn-ghost"
            style={{ position: "absolute", top: 10, right: 10, padding: "4px 8px", fontSize: 12 }}
          >
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Divider */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, color: "var(--text-muted)", fontSize: 12 }}>
        <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
        or upload a file
        <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        id="note-input-dropzone"
        style={{
          border: `2px dashed ${dragging ? "var(--violet)" : "var(--border)"}`,
          borderRadius: "var(--radius-lg)",
          padding: "28px",
          textAlign: "center",
          cursor: "pointer",
          transition: "all 0.2s ease",
          background: dragging ? "rgba(139,92,246,0.06)" : "transparent",
        }}
      >
        <input
          ref={fileRef}
          type="file"
          accept=".txt,.md,.pdf"
          style={{ display: "none" }}
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
        />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <CloudUpload size={32} style={{ color: dragging ? "var(--violet-bright)" : "var(--text-muted)" }} />
          <p style={{ color: "var(--text-secondary)", fontSize: 14, fontWeight: 500 }}>
            {uploadedFile ? (
              <span style={{ color: "var(--violet-bright)" }}>
                <FileText size={14} style={{ display: "inline", marginRight: 4 }} />
                {uploadedFile}
              </span>
            ) : (
              "Drop .txt, .md, or .pdf"
            )}
          </p>
          <p style={{ color: "var(--text-muted)", fontSize: 12 }}>Max 5 MB</p>
        </div>
      </div>

      {/* Upload Status */}
      {uploading && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-secondary)", fontSize: 13 }}>
          <Loader2 size={14} className="animate-spin-slow" />
          Uploading to cloud storage…
        </div>
      )}
      {uploadStatus && !uploading && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13,
            color: uploadStatus.type === "success" ? "var(--emerald)" : "#f87171",
            padding: "10px 14px",
            borderRadius: "var(--radius-sm)",
            background: uploadStatus.type === "success" ? "rgba(16,185,129,0.08)" : "rgba(248,113,113,0.08)",
            border: `1px solid ${uploadStatus.type === "success" ? "rgba(16,185,129,0.2)" : "rgba(248,113,113,0.2)"}`,
          }}
        >
          {uploadStatus.type === "success" ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
          {uploadStatus.message}
        </div>
      )}

      {/* Char count */}
      {text && (
        <div style={{ fontSize: 12, color: "var(--text-muted)", textAlign: "right" }}>
          {text.length.toLocaleString()} characters
        </div>
      )}
    </div>
  );
}
