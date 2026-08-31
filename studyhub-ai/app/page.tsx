"use client";
import { useState, useCallback, useEffect } from "react";
import {

  BookOpen, Sparkles, MessageCircle, Zap, TrendingUp,
  History, Brain, Star, List, Copy, CheckCheck, AlertCircle, Loader2,
  Calendar, LogIn, MessageSquare
} from "lucide-react";
import NoteInput from "@/components/NoteInput";
import AskNotes from "@/components/AskNotes";
import SummaryBox from "@/components/SummaryBox";
import Flashcards from "@/components/Flashcards";
import Quiz from "@/components/Quiz";
import StudyPlan from "@/components/StudyPlan";
import MockInterview from "@/components/MockInterview";
import PlacementPanel from "@/components/PlacementPanel";
import UploadHistory from "@/components/UploadHistory";

const TABS = [
  { id: "notes",     label: "My Notes",    icon: BookOpen    },
  { id: "summary",   label: "Summarize",   icon: Sparkles    },
  { id: "ask",       label: "Ask",         icon: MessageCircle },
  { id: "flashcards",label: "Flashcards",  icon: Zap         },
  { id: "quiz",      label: "Quiz",        icon: List        },
  { id: "plan",      label: "Study Plan",  icon: Calendar    },
  { id: "interview", label: "Mock Interview", icon: MessageSquare },
  { id: "placement", label: "Placement",   icon: TrendingUp  },
  { id: "history",   label: "History",     icon: History     },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("notes");
  const [notes, setNotes] = useState("");
  const [summary, setSummary] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleNotesReady = useCallback((text: string) => {
    setNotes(text);
  }, []);


  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header
        className="glass"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          padding: "0 20px",
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            className="animate-pulse-ring"
            style={{
              width: 38,
              height: 38,
              borderRadius: "var(--radius-md)",
              background: "linear-gradient(135deg, var(--violet-dim), var(--cyan))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "var(--shadow-glow)"
            }}
          >
            <Brain size={20} color="white" />
          </div>
          <div className="hide-mobile">
            <h1
              className="gradient-text"
              style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}
            >
              StudyHub AI
            </h1>
            <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
              AI Study Companion
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        </div>
      </header>

      {/* ── Hero Banner ─────────────────────────────────────────────────────── */}
      <section
        style={{
          padding: "40px 24px 32px",
          textAlign: "center",
          maxWidth: 680,
          margin: "0 auto",
          width: "100%",
        }}
      >
        <div className="badge badge-violet" style={{ margin: "0 auto 16px", display: "inline-flex" }}>
          <Sparkles size={10} /> Powered by HuggingFace · Groq · Supabase
        </div>
        <h2
          style={{
            fontSize: "clamp(26px, 5vw, 40px)",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            lineHeight: 1.15,
            marginBottom: 12,
          }}
        >
          Study Smarter,{" "}
          <span className="gradient-text">Not Harder</span>
        </h2>
        <p style={{ fontSize: 15, color: "var(--text-secondary)", lineHeight: 1.7 }}>
          Paste or upload your notes. Get AI summaries, answer your questions,
          generate flashcards, and receive data-backed placement advice — all in seconds.
        </p>
      </section>

      {/* ── Main Content ────────────────────────────────────────────────────── */}
      <main
        style={{
          flex: 1,
          padding: "0 16px 48px",
          maxWidth: 900,
          margin: "0 auto",
          width: "100%",
        }}
      >
        {/* Tab bar with scroll-fade hint */}
        <div style={{ position: "relative", marginBottom: 24 }}>
          <nav
            className="glass"
            style={{
              display: "flex",
              gap: 4,
              padding: "6px",
              borderRadius: "var(--radius-lg)",
              overflowX: "auto",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                id={`tab-${id}`}
                className={`tab-btn ${activeTab === id ? "active" : ""}`}
                onClick={() => setActiveTab(id)}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </nav>
          {/* Scroll fade hint — indicates more tabs to the right */}
          <div
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              bottom: 0,
              width: 48,
              borderRadius: "0 var(--radius-lg) var(--radius-lg) 0",
              background: "linear-gradient(to right, transparent, rgba(10,10,15,0.7))",
              pointerEvents: "none",
            }}
          />
        </div>

        {/* Tab panels */}
        <div className="card animate-fade-in-up" key={activeTab}>
          {activeTab === "notes" && (
            <div className="space-y-6">
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <BookOpen size={18} style={{ color: "var(--violet-bright)" }} />
                  <h2 style={{ fontSize: 17, fontWeight: 700, color: "var(--text-primary)" }}>
                    Your Notes
                  </h2>
                </div>
                <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
                  Start by pasting your notes or uploading a file. All AI features use this content.
                </p>
              </div>
              <div className="divider" />
              <NoteInput onTextReady={handleNotesReady} />
              {notes && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, paddingTop: 4 }}>
                  {(["summary", "ask", "flashcards", "quiz", "plan", "interview"] as TabId[]).map((id) => {
                    const tab = TABS.find((t) => t.id === id)!;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={id}
                        className="btn-secondary"
                        onClick={() => setActiveTab(id)}
                        style={{ fontSize: 13 }}
                      >
                        <Icon size={14} /> Go to {tab.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "summary" && (
            <SummaryBox notes={notes} onSummary={setSummary} />
          )}

          {activeTab === "ask" && <AskNotes notes={notes} />}

          {activeTab === "flashcards" && <Flashcards summary={summary || notes} />}

          {activeTab === "quiz" && <Quiz summary={summary || notes} />}

          {activeTab === "plan" && <StudyPlan summary={summary || notes} />}

          {activeTab === "interview" && <MockInterview summary={summary || notes} />}

          {activeTab === "placement" && <PlacementPanel />}

          {activeTab === "history" && <UploadHistory />}
        </div>

        {/* Feature Cards */}
        {activeTab === "notes" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 12,
              marginTop: 20,
            }}
          >
            {[
              { icon: Sparkles, label: "AI Summarizer", desc: "Bullet-point notes", color: "var(--violet-bright)" },
              { icon: MessageCircle, label: "Ask Anything", desc: "QA over your notes", color: "var(--cyan-bright)" },
              { icon: Zap, label: "Flashcards", desc: "Auto-generated cards", color: "var(--amber)" },
              { icon: TrendingUp, label: "Placement Advice", desc: "Data-backed tips", color: "var(--emerald)" },
            ].map(({ icon: Icon, label, desc, color }) => (
              <div
                key={label}
                className="card"
                style={{ padding: "16px", display: "flex", alignItems: "flex-start", gap: 12 }}
              >
                <div style={{
                  width: 32, height: 32, flexShrink: 0,
                  background: `${color}18`,
                  border: `1px solid ${color}30`,
                  borderRadius: "var(--radius-sm)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <Icon size={15} style={{ color }} />
                </div>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{label}</p>
                  <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer style={{ padding: "20px 24px", textAlign: "center", borderTop: "1px solid var(--border)" }}>
        <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
          StudyHub AI · Free APIs: HuggingFace · Groq · Supabase ·{" "}
          <span style={{ color: "var(--violet-bright)" }}>Made for students ♥</span>
        </p>
      </footer>
    </div>
  );
}

