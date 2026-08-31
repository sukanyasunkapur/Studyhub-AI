"use client";
import { useState } from "react";
import { TrendingUp, Loader2, AlertCircle, Search, BarChart3, ChevronDown, ChevronUp } from "lucide-react";

const QUICK_TOPICS = [
  "Data Structures", "Machine Learning", "Web Development",
  "Database Systems", "Computer Networks", "Operating Systems",
  "Python Programming", "React & JavaScript",
];

export default function PlacementPanel() {
  const [topic, setTopic] = useState("");
  const [tips, setTips] = useState<string[]>([]);
  const [stats, setStats] = useState<Record<string, string | number> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showStats, setShowStats] = useState(false);

  const fetch_ = async (t: string) => {
    const q = t.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    setTips([]);
    setStats(null);
    try {
      const res = await fetch("/api/placement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to get placement advice");
      setTips(data.tips ?? []);
      setStats(data.stats ?? null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 style={{ fontSize: 16, fontWeight: 600, color: "var(--text-primary)", marginBottom: 4 }}>
          Placement Advisor
        </h3>
        <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
          Data-backed tips from real campus recruitment data
        </p>
      </div>

      {/* Topic input */}
      <div style={{ display: "flex", gap: 10 }}>
        <input
          id="placement-topic-input"
          type="text"
          className="input-base"
          placeholder="e.g. Machine Learning, Data Structures…"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetch_(topic)}
          style={{ flex: 1 }}
        />
        <button
          id="placement-search-btn"
          className="btn-primary"
          onClick={() => fetch_(topic)}
          disabled={loading || !topic.trim()}
          style={{ flexShrink: 0, padding: "10px 16px" }}
        >
          {loading ? <Loader2 size={16} className="animate-spin-slow" /> : <Search size={16} />}
        </button>
      </div>

      {/* Quick Topics */}
      <div>
        <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>
          Quick Topics
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
          {QUICK_TOPICS.map((t) => (
            <button
              key={t}
              className="btn-ghost"
              onClick={() => { setTopic(t); fetch_(t); }}
              style={{ fontSize: 12, padding: "5px 12px" }}
            >
              {t}
            </button>
          ))}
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

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              <div className="skeleton" style={{ width: 28, height: 28, borderRadius: "var(--radius-sm)", flexShrink: 0 }} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                <div className="skeleton" style={{ height: 14, width: `${70 + i * 5}%` }} />
                <div className="skeleton" style={{ height: 12, width: "50%" }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && tips.length > 0 && (
        <div className="animate-fade-in-up space-y-4">
          {/* Stats toggle */}
          {stats && (
            <button
              onClick={() => setShowStats((s) => !s)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 14px",
                background: "rgba(6,182,212,0.06)",
                border: "1px solid rgba(6,182,212,0.2)",
                borderRadius: "var(--radius-md)",
                cursor: "pointer",
                color: "var(--cyan-bright)",
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <BarChart3 size={15} />
                View Campus Recruitment Data
              </div>
              {showStats ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
          )}

          {showStats && stats && (
            <div
              className="animate-fade-in-up"
              style={{
                background: "var(--bg-base)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)",
                padding: "16px",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                gap: 12,
              }}
            >
              {[
                { label: "Domain", value: String(stats.domain), color: "var(--violet-bright)" },
                { label: "Placement Rate", value: `${stats.rate}%`, color: "var(--emerald)" },
                { label: "Avg Salary", value: `₹${(Number(stats.avgSalary) / 100000).toFixed(1)} LPA`, color: "var(--cyan-bright)" },
                { label: "With Work Exp", value: `${stats.workexWithRate}%`, color: "var(--amber)" },
                { label: "Etest ≥70%", value: `${stats.etestAbove70Rate}%`, color: "var(--violet-bright)" },
              ].map((item) => (
                <div key={item.label} style={{ textAlign: "center", padding: "12px 8px", background: "var(--bg-card)", borderRadius: "var(--radius-sm)" }}>
                  <p style={{ fontSize: 18, fontWeight: 700, color: item.color }}>{item.value}</p>
                  <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>{item.label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Tips */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {tips.map((tip, i) => (
              <div
                key={i}
                className="animate-fade-in-up"
                style={{
                  display: "flex",
                  gap: 14,
                  padding: "14px 16px",
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-md)",
                  animationDelay: `${i * 0.08}s`,
                }}
              >
                <div style={{
                  flexShrink: 0,
                  width: 28,
                  height: 28,
                  borderRadius: "var(--radius-sm)",
                  background: "linear-gradient(135deg, var(--violet-dim), var(--violet))",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "white",
                }}>
                  {i + 1}
                </div>
                <p style={{ fontSize: 14, color: "var(--text-primary)", lineHeight: 1.6 }}>{tip}</p>
              </div>
            ))}
          </div>

          <div className="badge badge-cyan" style={{ display: "inline-flex" }}>
            <TrendingUp size={11} /> Data from Kaggle Campus Recruitment Dataset
          </div>
        </div>
      )}

      {!loading && tips.length === 0 && !error && (
        <div style={{
          padding: "36px 20px", textAlign: "center",
          color: "var(--text-muted)", fontSize: 13,
          border: "1px dashed var(--border)", borderRadius: "var(--radius-md)",
        }}>
          <TrendingUp size={30} style={{ margin: "0 auto 10px", opacity: 0.4 }} />
          <p>Enter a study topic to get data-backed placement tips</p>
        </div>
      )}
    </div>
  );
}
