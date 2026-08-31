"use client";
import { useState } from "react";
import { Calendar, Clock, Target, CheckCircle2, Circle, Loader2, Sparkles, ChevronRight, AlertCircle, BookOpen } from "lucide-react";

interface Session {
  time: string;
  topic: string;
  activity: string;
}

interface Day {
  day: number;
  goal: string;
  sessions: Session[];
  focus: string[];
}

interface StudyPlanData {
  title: string;
  days: Day[];
}

interface StudyPlanProps {
  summary: string;
}

export default function StudyPlan({ summary }: StudyPlanProps) {
  const [plan, setPlan] = useState<StudyPlanData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedDays, setCompletedDays] = useState<Set<number>>(new Set());

  const generate = async () => {
    if (!summary.trim()) return;
    setLoading(true);
    setError(null);
    setPlan(null);
    setCompletedDays(new Set());

    try {
      const res = await fetch("/api/study-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate plan");
      setPlan(data.plan);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = (dayNum: number) => {
    setCompletedDays((prev) => {
      const next = new Set(prev);
      if (next.has(dayNum)) next.delete(dayNum);
      else next.add(dayNum);
      return next;
    });
  };

  if (loading) {
    return (
      <div style={{ padding: "40px 0", textAlign: "center", display: "flex", flexDirection: "column", gap: 24 }}>
        <Loader2 size={40} className="animate-spin-slow" style={{ margin: "0 auto", color: "var(--cyan-bright)" }} />
        <div>
          <p style={{ fontSize: 16, fontWeight: 600, color: "var(--text-primary)" }}>Designing Your Study Schedule...</p>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>Optimizing sessions for maximum retention</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 500, margin: "0 auto", width: "100%" }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ height: 120, borderRadius: "var(--radius-lg)" }} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        padding: "24px", borderRadius: "var(--radius-lg)",
        background: "rgba(6,182,212,0.06)", border: "1px solid rgba(6,182,212,0.2)",
        textAlign: "center"
      }}>
        <AlertCircle size={32} style={{ margin: "0 auto 12px", color: "var(--cyan-bright)" }} />
        <p style={{ color: "var(--cyan-bright)", fontWeight: 500, marginBottom: 16 }}>{error}</p>
        <button className="btn-primary" onClick={generate}>Try Again</button>
      </div>
    );
  }

  if (plan) {
    return (
      <div className="animate-fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: "var(--text-primary)" }}>{plan.title || "Intensive Study Plan"}</h3>
            <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}>A custom 3-day roadmap for your material</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <span className="badge badge-cyan">
              <Calendar size={12} /> 3 Days
            </span>
            <span className="badge badge-violet">
              <Clock size={12} /> {completedDays.size}/3 Complete
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {plan.days.map((day) => {
            const isDone = completedDays.has(day.day);
            return (
              <div 
                key={day.day} 
                className="card" 
                style={{ 
                  padding: 0, 
                  overflow: "hidden",
                  opacity: isDone ? 0.7 : 1,
                  transition: "all 0.3s ease",
                  borderColor: isDone ? "var(--emerald)" : "var(--border)"
                }}
              >
                {/* Day Header */}
                <div style={{ 
                  padding: "16px 20px", 
                  background: isDone ? "rgba(16,185,129,0.08)" : "rgba(139,92,246,0.05)",
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  borderBottom: "1px solid var(--border)"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: "var(--radius-sm)",
                      background: isDone ? "var(--emerald)" : "var(--violet-dim)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "white", fontWeight: 800, fontSize: 14
                    }}>
                      D{day.day}
                    </div>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 700, color: isDone ? "var(--emerald)" : "var(--text-primary)" }}>{day.goal}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => toggleDay(day.day)}
                    style={{
                      background: "none", border: "none", cursor: "pointer",
                      color: isDone ? "var(--emerald)" : "var(--text-muted)",
                      display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600
                    }}
                  >
                    {isDone ? <><CheckCircle2 size={16} /> Completed</> : <><Circle size={16} /> Mark Done</>}
                  </button>
                </div>

                {/* Day Content */}
                <div style={{ padding: "20px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
                    {/* Sessions */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      <p style={{ fontSize: 11, fontWeight: 800, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Sessions</p>
                      {day.sessions.map((s, idx) => (
                        <div key={idx} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                          <div style={{ flexShrink: 0, marginTop: 2 }}>
                            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--cyan)" }} />
                            <div style={{ width: 1, height: 40, background: "var(--border)", margin: "4px auto" }} />
                          </div>
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ fontSize: 12, fontWeight: 600, color: "var(--cyan-bright)" }}>{s.time}</span>
                              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>{s.topic}</span>
                            </div>
                            <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{s.activity}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Focus Points */}
                    <div style={{ 
                      padding: "16px", borderRadius: "var(--radius-md)", 
                      background: "var(--bg-base)", border: "1px solid var(--border)" 
                    }}>
                      <p style={{ fontSize: 11, fontWeight: 800, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>
                        Key Focus Points
                      </p>
                      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                        {day.focus.map((f, idx) => (
                          <li key={idx} style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: 12, color: "var(--text-secondary)" }}>
                            <Target size={14} style={{ color: "var(--violet-bright)", flexShrink: 0, marginTop: 1 }} />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button 
          className="btn-ghost" 
          onClick={() => setPlan(null)}
          style={{ width: "fit-content", margin: "0 auto" }}
        >
          <Sparkles size={14} /> Regenerate Different Plan
        </button>
      </div>
    );
  }

  return (
    <div style={{
      textAlign: "center", padding: "48px 24px",
      border: "2px dashed var(--border)", borderRadius: "var(--radius-xl)"
    }}>
      <div style={{
        width: 64, height: 64, background: "rgba(6,182,212,0.08)",
        borderRadius: "50%", display: "flex", alignItems: "center",
        justifyContent: "center", margin: "0 auto 16px"
      }}>
        <Calendar size={32} style={{ color: "var(--cyan-bright)", opacity: 0.7 }} />
      </div>
      <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 }}>Smart Study Planner</h3>
      <p style={{ fontSize: 14, color: "var(--text-muted)", maxWidth: 380, margin: "0 auto 32px", lineHeight: 1.6 }}>
        Don't know where to start? Let AI organize your notes into an intensive 3-day study schedule.
      </p>
      <button 
        id="generate-plan-btn"
        className="btn-primary" 
        style={{ padding: "12px 32px", background: "linear-gradient(135deg, var(--cyan), var(--violet))" }}
        onClick={generate}
        disabled={loading || !summary.trim()}
      >
        <Sparkles size={18} /> Create Study Plan
      </button>
    </div>
  );
}
