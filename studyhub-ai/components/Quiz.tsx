"use client";
import { useState } from "react";
import { ListChecks, Loader2, CheckCircle2, XCircle, ChevronRight, RotateCcw, AlertCircle, Trophy } from "lucide-react";

interface Question {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

interface QuizProps {
  summary: string;
}

export default function Quiz({ summary }: QuizProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const generate = async () => {
    if (!summary.trim()) return;
    setLoading(true);
    setError(null);
    setQuestions([]);
    setCurrentIndex(0);
    setScore(0);
    setQuizFinished(false);
    setSelectedOption(null);
    setIsAnswered(false);
    
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate quiz");
      setQuestions(data.questions ?? []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
  };

  const submitAnswer = () => {
    if (selectedOption === null || isAnswered) return;
    setIsAnswered(true);
    if (selectedOption === questions[currentIndex].answer) {
      setScore((s) => s + 1);
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setQuizFinished(true);
    }
  };

  const q = questions[currentIndex];
  const progress = questions.length ? ((currentIndex + 1) / questions.length) * 100 : 0;

  if (loading) {
    return (
      <div style={{ padding: "32px 0", textAlign: "center", display: "flex", flexDirection: "column", gap: 24 }}>
        <Loader2 size={40} className="animate-spin-slow" style={{ margin: "0 auto", color: "var(--violet-bright)" }} />
        <div>
          <p style={{ color: "var(--text-primary)", fontWeight: 600 }}>Generating Your Quiz...</p>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>Analyzing your notes to create custom questions</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 400, margin: "0 auto", width: "100%" }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton" style={{ height: 48, width: "100%", borderRadius: "var(--radius-md)" }} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        padding: "24px", borderRadius: "var(--radius-lg)",
        background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.2)",
        textAlign: "center"
      }}>
        <AlertCircle size={32} style={{ margin: "0 auto 12px", color: "#f87171" }} />
        <p style={{ color: "#f87171", fontWeight: 500, marginBottom: 16 }}>{error}</p>
        <button className="btn-primary" onClick={generate}>Try Again</button>
      </div>
    );
  }

  if (quizFinished) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="animate-fade-in-up" style={{ textAlign: "center", padding: "24px 0", display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ position: "relative", display: "inline-block", margin: "0 auto" }}>
          <div className="animate-pulse-ring" style={{ position: "absolute", inset: 0, borderRadius: "50%" }} />
          <div style={{
            position: "relative", width: 96, height: 96, borderRadius: "50%",
            background: "rgba(139,92,246,0.1)", display: "flex", alignItems: "center",
            justifyContent: "center", border: "2px solid var(--violet-bright)"
          }}>
            <Trophy size={40} style={{ color: "var(--violet-bright)" }} />
          </div>
        </div>
        
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: "var(--text-primary)" }}>Quiz Completed!</h2>
          <p style={{ color: "var(--text-muted)", marginTop: 4 }}>Great job testing your knowledge.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, maxWidth: 320, margin: "0 auto", width: "100%" }}>
          <div style={{ padding: "16px", background: "var(--bg-card)", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)" }}>
            <p style={{ fontSize: 30, fontWeight: 800, color: "var(--violet-bright)" }}>{score}/{questions.length}</p>
            <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>Score</p>
          </div>
          <div style={{ padding: "16px", background: "var(--bg-card)", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)" }}>
            <p style={{ fontSize: 30, fontWeight: 800, color: "var(--cyan-bright)" }}>{percentage}%</p>
            <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>Accuracy</p>
          </div>
        </div>

        <div style={{ display: "flex", gap: 16, justifyContent: "center", paddingTop: 16 }}>
          <button className="btn-secondary" onClick={() => { setQuestions([]); generate(); }}>
            <RotateCcw size={15} /> Retake Quiz
          </button>
          <button className="btn-primary" onClick={() => { setQuestions([]); setQuizFinished(false); }}>
            Finish
          </button>
        </div>
      </div>
    );
  }

  if (questions.length > 0 && q) {
    return (
      <div className="animate-fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {/* Progress */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <div className="progress-bar" style={{ flex: 1 }}>
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span style={{ fontSize: 12, fontWeight: 500, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
            Question {currentIndex + 1} of {questions.length}
          </span>
        </div>

        {/* Question */}
        <div className="card" style={{ background: "rgba(26,26,38,0.5)", padding: "24px" }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.4 }}>
            {q.question}
          </h3>
        </div>

        {/* Options */}
        <div style={{ display: "grid", gap: 12 }}>
          {q.options.map((option, idx) => {
            let bgColor = "var(--bg-base)";
            let borderColor = "var(--border)";
            let textColor = "var(--text-secondary)";
            let badgeBg = "var(--bg-card)";
            let badgeText = "var(--text-muted)";

            if (isAnswered) {
              if (idx === q.answer) {
                bgColor = "rgba(16,185,129,0.08)";
                borderColor = "var(--emerald)";
                textColor = "var(--emerald)";
                badgeBg = "var(--emerald)";
                badgeText = "white";
              } else if (idx === selectedOption) {
                bgColor = "rgba(248,113,113,0.08)";
                borderColor = "#f87171";
                textColor = "#f87171";
                badgeBg = "#f87171";
                badgeText = "white";
              }
            } else if (idx === selectedOption) {
              bgColor = "rgba(139,92,246,0.08)";
              borderColor = "var(--violet)";
              textColor = "var(--violet-bright)";
              badgeBg = "var(--violet)";
              badgeText = "white";
            }

            return (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                disabled={isAnswered}
                style={{
                  width: "100%", textAlign: "left", padding: "16px",
                  borderRadius: "var(--radius-lg)", border: "1px solid",
                  borderColor, background: bgColor, color: textColor,
                  transition: "all 0.2s ease", cursor: isAnswered ? "default" : "pointer",
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{
                    width: 32, height: 32, borderRadius: "var(--radius-sm)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 14, fontWeight: 700, background: badgeBg, color: badgeText
                  }}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{option}</span>
                </div>
                
                {isAnswered && idx === q.answer && <CheckCircle2 size={18} />}
                {isAnswered && idx === selectedOption && idx !== q.answer && <XCircle size={18} />}
              </button>
            );
          })}
        </div>

        {/* Action / Explanation */}
        <div style={{ minHeight: 80 }}>
          {!isAnswered ? (
            <button
              className="btn-primary"
              style={{ width: "100%", padding: "16px", justifyContent: "center" }}
              disabled={selectedOption === null}
              onClick={submitAnswer}
            >
              Submit Answer
            </button>
          ) : (
            <div className="animate-fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{
                padding: "16px", borderRadius: "var(--radius-lg)",
                background: "rgba(139,92,246,0.04)", border: "1px solid rgba(139,92,246,0.1)"
              }}>
                <p style={{ fontSize: 10, fontWeight: 800, color: "var(--violet-bright)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Explanation</p>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>{q.explanation}</p>
              </div>
              <button
                className="btn-primary"
                style={{ width: "100%", padding: "16px", justifyContent: "center", gap: 8 }}
                onClick={nextQuestion}
              >
                {currentIndex === questions.length - 1 ? "Finish Quiz" : "Next Question"}
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{
      textAlign: "center", padding: "48px 24px",
      border: "2px dashed var(--border)", borderRadius: "var(--radius-xl)"
    }}>
      <div style={{
        width: 64, height: 64, background: "rgba(139,92,246,0.08)",
        borderRadius: "50%", display: "flex", alignItems: "center",
        justifyContent: "center", margin: "0 auto 16px"
      }}>
        <ListChecks size={32} style={{ color: "var(--violet-bright)", opacity: 0.7 }} />
      </div>
      <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 }}>Test Your Knowledge</h3>
      <p style={{ fontSize: 14, color: "var(--text-muted)", maxWidth: 380, margin: "0 auto 32px", lineHeight: 1.6 }}>
        Generate a 5-question multiple choice quiz based on your study material to see how much you've learned.
      </p>
      <button 
        id="generate-quiz-btn"
        className="btn-primary" 
        style={{ padding: "12px 32px" }}
        onClick={generate}
        disabled={loading || !summary.trim()}
      >
        <ListChecks size={18} /> Generate Quiz
      </button>
    </div>
  );
}
