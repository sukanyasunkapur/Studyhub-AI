"use client";
import { useState } from "react";
import { MessageCircle, Loader2, Send, AlertCircle, ThumbsUp, ThumbsDown } from "lucide-react";

interface AskNotesProps {
  notes: string;
}

interface QAResult {
  answer: string;
  score: number;
  start: number;
  end: number;
}

export default function AskNotes({ notes }: AskNotesProps) {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<QAResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<Array<{ q: string; a: string; score: number }>>([]);

  const ask = async () => {
    if (!question.trim() || !notes.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, context: notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "QA failed");
      setResult(data);
      setHistory((prev) => [{ q: question, a: data.answer, score: data.score }, ...prev.slice(0, 4)]);
      setQuestion("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const confidenceColor = (score: number) => {
    if (score >= 0.7) return "var(--emerald)";
    if (score >= 0.4) return "var(--amber)";
    return "#f87171";
  };

  const confidenceLabel = (score: number) => {
    if (score >= 0.7) return "High confidence";
    if (score >= 0.4) return "Moderate confidence";
    return "Low confidence";
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 style={{ fontSize: 16, fontWeight: 600, color: "var(--text-primary)", marginBottom: 4 }}>
          Ask Your Notes
        </h3>
        <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
          Ask any question — the AI finds the answer from your material
        </p>
      </div>

      {/* Input row */}
      <div style={{ display: "flex", gap: 10 }}>
        <input
          id="ask-notes-input"
          type="text"
          className="input-base"
          placeholder="e.g. What is the main idea of section 2?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask()}
          disabled={loading || !notes.trim()}
          style={{ flex: 1 }}
        />
        <button
          id="ask-notes-btn"
          className="btn-primary"
          onClick={ask}
          disabled={loading || !question.trim() || !notes.trim()}
          style={{ flexShrink: 0, padding: "10px 16px" }}
        >
          {loading ? <Loader2 size={16} className="animate-spin-slow" /> : <Send size={16} />}
        </button>
      </div>

      {!notes.trim() && (
        <p style={{ fontSize: 13, color: "var(--text-muted)", fontStyle: "italic" }}>
          ↑ Add your notes first to enable QA
        </p>
      )}

      {notes.trim() && !result && !loading && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {["What is the main summary?", "Key takeaways?", "Main definitions?"].map((q) => (
            <button
              key={q}
              className="btn-ghost"
              onClick={() => { setQuestion(q); }}
              style={{ fontSize: 11, padding: "4px 10px" }}
            >
              {q}
            </button>
          ))}
        </div>
      )}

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

      {/* Current answer */}
      {result && (
        <div
          className="animate-fade-in-up"
          style={{
            background: "linear-gradient(135deg, rgba(139,92,246,0.08), rgba(6,182,212,0.06))",
            border: "1px solid var(--border-bright)",
            borderRadius: "var(--radius-lg)",
            padding: "18px 20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
            <MessageCircle size={15} style={{ color: "var(--violet-bright)" }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--violet-bright)" }}>Answer</span>
            <span
              className="badge"
              style={{
                marginLeft: "auto",
                background: `${confidenceColor(result.score)}22`,
                color: confidenceColor(result.score),
                border: `1px solid ${confidenceColor(result.score)}44`,
              }}
            >
              {confidenceLabel(result.score)} — {Math.round(result.score * 100)}%
            </span>
          </div>
          <p style={{ fontSize: 15, color: "var(--text-primary)", lineHeight: 1.65 }}>{result.answer}</p>

          {/* Confidence bar */}
          <div style={{ marginTop: 12 }}>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.round(result.score * 100)}%`,
                  background: `linear-gradient(90deg, ${confidenceColor(result.score)}, ${confidenceColor(result.score)}88)`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 1 && (
        <div>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 10 }}>Recent questions</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {history.slice(1).map((item, i) => (
              <div
                key={i}
                style={{
                  padding: "12px 14px",
                  background: "var(--bg-base)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-sm)",
                }}
              >
                <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Q: {item.q}</p>
                <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && !result && !error && (
        <div style={{
          padding: "28px 20px", textAlign: "center",
          color: "var(--text-muted)", fontSize: 13,
          border: "1px dashed var(--border)", borderRadius: "var(--radius-md)",
        }}>
          <MessageCircle size={28} style={{ margin: "0 auto 10px", opacity: 0.4 }} />
          <p>Type a question and press Enter or click the send button</p>
        </div>
      )}
    </div>
  );
}
