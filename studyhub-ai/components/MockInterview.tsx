"use client";
import { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Loader2, User, Brain, RotateCcw, CheckCircle2, ChevronRight, ShieldAlert } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface MockInterviewProps {
  summary: string;
}

export default function MockInterview({ summary }: MockInterviewProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const startInterview = async () => {
    setStarted(true);
    setLoading(true);
    setMessages([]);
    
    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary, history: [] }),
      });
      const data = await res.json();
      if (data.text) {
        setMessages([{ role: "assistant", content: data.text }]);
      }
    } catch (err) {
      console.error("Failed to start interview", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: Message = { role: "user", content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary, history: newMessages }),
      });
      const data = await res.json();
      if (data.text) {
        setMessages(prev => [...prev, { role: "assistant", content: data.text }]);
      }
    } catch (err) {
      console.error("Failed to get next question", err);
    } finally {
      setLoading(false);
    }
  };

  if (!started) {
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
          <MessageSquare size={32} style={{ color: "var(--violet-bright)", opacity: 0.7 }} />
        </div>
        <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 }}>AI Mock Interview</h3>
        <p style={{ fontSize: 14, color: "var(--text-muted)", maxWidth: 380, margin: "0 auto 32px", lineHeight: 1.6 }}>
          Practice your technical communication skills. The AI will interview you based on your material and provide professional feedback.
        </p>
        <button 
          className="btn-primary" 
          style={{ padding: "12px 32px" }}
          onClick={startInterview}
          disabled={!summary.trim()}
        >
          <Brain size={18} /> Start Practice Session
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up" style={{ display: "flex", flexDirection: "column", height: "500px", background: "var(--bg-card)", borderRadius: "var(--radius-xl)", border: "1px solid var(--border)", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(139,92,246,0.05)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--violet-dim)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Brain size={16} color="white" />
          </div>
          <div>
            <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>Technical Interviewer</p>
            <p style={{ fontSize: 11, color: "var(--text-muted)" }}>Simulating Recruitment Round</p>
          </div>
        </div>
        <button className="btn-ghost" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => setStarted(false)}>
          <RotateCcw size={12} /> End Session
        </button>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: 16 }}
      >
        {messages.map((msg, i) => (
          <div 
            key={i} 
            style={{ 
              display: "flex", 
              justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              gap: 12
            }}
          >
            {msg.role === "assistant" && (
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--bg-base)", border: "1px solid var(--border)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Brain size={16} style={{ color: "var(--violet-bright)" }} />
              </div>
            )}
            <div style={{
              maxWidth: "80%",
              padding: "12px 16px",
              borderRadius: "16px",
              borderTopRightRadius: msg.role === "user" ? "4px" : "16px",
              borderTopLeftRadius: msg.role === "assistant" ? "4px" : "16px",
              background: msg.role === "user" ? "var(--violet-dim)" : "var(--bg-base)",
              color: msg.role === "user" ? "white" : "var(--text-primary)",
              fontSize: 14,
              lineHeight: 1.5,
              border: msg.role === "assistant" ? "1px solid var(--border)" : "none",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
            }}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--bg-base)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Brain size={16} className="animate-spin-slow" style={{ color: "var(--violet-bright)" }} />
            </div>
            <div style={{ padding: "12px 16px", background: "var(--bg-base)", border: "1px solid var(--border)", borderRadius: "16px", borderTopLeftRadius: 4 }}>
              <Loader2 size={16} className="animate-spin" style={{ color: "var(--text-muted)" }} />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ padding: "16px", borderTop: "1px solid var(--border)", background: "rgba(255,255,255,0.02)" }}>
        <form onSubmit={handleSend} style={{ display: "flex", gap: 10 }}>
          <input 
            type="text" 
            placeholder="Type your answer here..."
            className="input-base"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button className="btn-primary" style={{ padding: "0 16px" }} disabled={loading || !input.trim()}>
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
