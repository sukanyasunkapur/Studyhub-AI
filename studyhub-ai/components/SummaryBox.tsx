"use client";
import { useState } from "react";
import { Sparkles, Loader2, Copy, CheckCheck, AlertCircle, List } from "lucide-react";

interface SummaryBoxProps {
  notes: string;
  onSummary?: (summary: string) => void;
}

export default function SummaryBox({ notes, onSummary }: SummaryBoxProps) {
  const [bullets, setBullets] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const summarize = async () => {
    if (!notes.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Summarization failed");
      setBullets(data.bullets ?? []);
      if (onSummary) onSummary(data.bullets?.join(". ") ?? "");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const copy = () => {
    navigator.clipboard.writeText(bullets.map((b, i) => `${i + 1}. ${b}`).join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: "var(--text-primary)", marginBottom: 4 }}>
            AI Summarizer
          </h3>
          <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
            Distills your notes into key bullet points
          </p>
        </div>
        <button
          id="summarize-btn"
          className="btn-primary"
          onClick={summarize}
          disabled={loading || !notes.trim()}
        >
          {loading ? (
            <><Loader2 size={15} className="animate-spin-slow" /> Summarizing…</>
          ) : (
            <><Sparkles size={15} /> Summarize</>
          )}
        </button>
      </div>

      {error && (
        <div style={{
          display: "flex", alignItems: "flex-start", gap: 8,
          padding: "12px 14px", borderRadius: "var(--radius-sm)",
          background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.2)",
          color: "#f87171", fontSize: 13,
        }}>
          <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
          {error}
        </div>
      )}

      {loading && (
        <div className="space-y-3">
          {[90, 75, 85, 60].map((w, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div className="skeleton" style={{ width: 20, height: 20, borderRadius: "50%", flexShrink: 0 }} />
              <div className="skeleton" style={{ width: `${w}%`, height: 16 }} />
            </div>
          ))}
        </div>
      )}

      {!loading && bullets.length > 0 && (
        <div
          className="animate-fade-in-up"
          style={{
            background: "var(--bg-base)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "18px 20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-muted)", fontSize: 12 }}>
              <List size={13} />
              {bullets.length} key points
            </div>
            <button className="btn-ghost" onClick={copy} style={{ fontSize: 12, padding: "4px 10px" }}>
              {copied ? <><CheckCheck size={13} /> Copied!</> : <><Copy size={13} /> Copy</>}
            </button>
          </div>
          <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            {bullets.map((bullet, i) => (
              <li
                key={i}
                className="animate-fade-in-up"
                style={{
                  display: "flex",
                  gap: 12,
                  fontSize: 14,
                  color: "var(--text-primary)",
                  animationDelay: `${i * 0.06}s`,
                }}
              >
                <span style={{
                  flexShrink: 0,
                  width: 22,
                  height: 22,
                  background: "linear-gradient(135deg, var(--violet-dim), var(--violet))",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 10,
                  fontWeight: 700,
                  color: "white",
                  marginTop: 1,
                }}>
                  {i + 1}
                </span>
                <span style={{ lineHeight: 1.6 }}>{bullet}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {!loading && bullets.length === 0 && !error && (
        <div style={{
          padding: "32px 20px",
          textAlign: "center",
          color: "var(--text-muted)",
          fontSize: 14,
          border: "1px dashed var(--border)",
          borderRadius: "var(--radius-md)",
        }}>
          <Sparkles size={28} style={{ margin: "0 auto 10px", opacity: 0.4 }} />
          <p>Paste your notes above, then click <strong style={{ color: "var(--text-secondary)" }}>Summarize</strong></p>
        </div>
      )}
    </div>
  );
}
