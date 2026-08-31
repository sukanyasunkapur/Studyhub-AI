"use client";
import { useState } from "react";
import { Zap, Loader2, ChevronLeft, ChevronRight, RefreshCw, AlertCircle, RotateCcw } from "lucide-react";

interface Flashcard {
  question: string;
  answer: string;
}

interface FlashcardsProps {
  summary: string;
}

export default function Flashcards({ summary }: FlashcardsProps) {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<number>>(new Set());

  const generate = async () => {
    if (!summary.trim()) return;
    setLoading(true);
    setError(null);
    setCards([]);
    setCurrentIndex(0);
    setFlipped(false);
    setKnown(new Set());
    try {
      const res = await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setCards(data.cards ?? []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const go = (dir: number) => {
    setFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + dir + cards.length) % cards.length);
    }, 150);
  };

  const card = cards[currentIndex];
  const progress = cards.length ? ((currentIndex + 1) / cards.length) * 100 : 0;
  const knownCount = known.size;

  return (
    <div className="space-y-5">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: "var(--text-primary)", marginBottom: 4 }}>
            AI Flashcards
          </h3>
          <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
            {cards.length > 0 ? `${knownCount} / ${cards.length} marked as known` : "Auto-generated from your summary"}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {cards.length > 0 && (
            <button className="btn-ghost" onClick={generate} disabled={loading}>
              <RefreshCw size={13} /> Regenerate
            </button>
          )}
          <button
            id="generate-flashcards-btn"
            className="btn-primary"
            onClick={generate}
            disabled={loading || !summary.trim()}
          >
            {loading ? (
              <><Loader2 size={15} className="animate-spin-slow" /> Generating…</>
            ) : (
              <><Zap size={15} /> Generate</>
            )}
          </button>
        </div>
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

      {!loading && cards.length > 0 && card && (
        <div className="animate-fade-in-up space-y-4">
          {/* Progress */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="progress-bar" style={{ flex: 1 }}>
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <span style={{ fontSize: 12, color: "var(--text-muted)", flexShrink: 0 }}>
              {currentIndex + 1} / {cards.length}
            </span>
          </div>

          {/* Card */}
          <div
            className="perspective"
            style={{ cursor: "pointer" }}
            onClick={() => setFlipped((f) => !f)}
            role="button"
            aria-label="Flip flashcard"
            id={`flashcard-${currentIndex}`}
          >
            <div className={`flip-card ${flipped ? "flipped" : ""}`}>
              {/* Front */}
              <div
                className="flip-face"
                style={{
                  background: "linear-gradient(135deg, rgba(139,92,246,0.12), rgba(109,40,217,0.08))",
                  border: "1px solid var(--border-bright)",
                }}
              >
                <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", color: "var(--violet-bright)", marginBottom: 10, textTransform: "uppercase" }}>
                  Question
                </span>
                <p style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)", lineHeight: 1.5 }}>
                  {card.question}
                </p>
                <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 12 }}>Click to reveal answer</p>
              </div>
              {/* Back */}
              <div
                className="flip-face back"
                style={{
                  background: "linear-gradient(135deg, rgba(6,182,212,0.1), rgba(16,185,129,0.08))",
                  border: "1px solid rgba(6,182,212,0.3)",
                }}
              >
                <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", color: "var(--cyan-bright)", marginBottom: 10, textTransform: "uppercase" }}>
                  Answer
                </span>
                <p style={{ fontSize: 14, color: "var(--text-primary)", lineHeight: 1.6 }}>
                  {card.answer}
                </p>
              </div>
            </div>
          </div>

          {/* Nav buttons */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <button className="btn-ghost" onClick={() => go(-1)} disabled={cards.length <= 1}>
              <ChevronLeft size={16} /> Prev
            </button>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => { setKnown((prev) => { const n = new Set(prev); if (n.has(currentIndex)) n.delete(currentIndex); else n.add(currentIndex); return n; }); go(1); }}
                style={{
                  padding: "8px 16px",
                  borderRadius: "var(--radius-sm)",
                  fontSize: 13,
                  fontWeight: 500,
                  border: "1px solid",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  background: known.has(currentIndex) ? "rgba(16,185,129,0.15)" : "transparent",
                  borderColor: known.has(currentIndex) ? "var(--emerald)" : "var(--border)",
                  color: known.has(currentIndex) ? "var(--emerald)" : "var(--text-muted)",
                }}
              >
                {known.has(currentIndex) ? "✓ Known" : "Mark as Known"}
              </button>
            </div>
            <button className="btn-ghost" onClick={() => go(1)} disabled={cards.length <= 1}>
              Next <ChevronRight size={16} />
            </button>
          </div>

          {/* Dots */}
          <div style={{ display: "flex", justifyContent: "center", gap: 6 }}>
            {cards.map((_, i) => (
              <button
                key={i}
                onClick={() => { setFlipped(false); setCurrentIndex(i); }}
                style={{
                  width: known.has(i) ? 10 : 8,
                  height: known.has(i) ? 10 : 8,
                  borderRadius: "50%",
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  background: i === currentIndex ? "var(--violet)" : known.has(i) ? "var(--emerald)" : "var(--border)",
                }}
              />
            ))}
          </div>
        </div>
      )}

      {!loading && cards.length === 0 && !error && (
        <div style={{
          padding: "36px 20px", textAlign: "center",
          color: "var(--text-muted)", fontSize: 13,
          border: "1px dashed var(--border)", borderRadius: "var(--radius-md)",
        }}>
          <Zap size={30} style={{ margin: "0 auto 10px", opacity: 0.4 }} />
          <p>Generate a summary first, then click <strong style={{ color: "var(--text-secondary)" }}>Generate Flashcards</strong></p>
        </div>
      )}
    </div>
  );
}
