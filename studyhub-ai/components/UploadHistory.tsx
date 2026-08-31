"use client";
import { useState, useEffect } from "react";
import { FileText, RefreshCw, ExternalLink, Folder, CloudOff } from "lucide-react";

interface UploadedFile {
  name: string;
  size: number;
  createdAt: string;
  publicUrl: string;
}

export default function UploadHistory() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [storageAvailable, setStorageAvailable] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/upload");
      const data = await res.json();
      if (!res.ok) {
        // Treat any error as "storage not configured" — show empty state, not a crash
        setStorageAvailable(false);
        setFiles([]);
      } else {
        setStorageAvailable(true);
        setFiles(data.files ?? []);
      }
    } catch {
      setStorageAvailable(false);
      setFiles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit",
      });
    } catch {
      return iso;
    }
  };

  const extColor = (name: string) => {
    if (name.endsWith(".pdf")) return "var(--pink)";
    if (name.endsWith(".md")) return "var(--cyan-bright)";
    return "var(--violet-bright)";
  };

  return (
    <div className="space-y-4">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: "var(--text-primary)", marginBottom: 4 }}>
            Upload History
          </h3>
          <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
            Files saved to your Supabase notes bucket
          </p>
        </div>
        <button id="refresh-uploads-btn" className="btn-ghost" onClick={load} disabled={loading}>
          <RefreshCw size={13} className={loading ? "animate-spin-slow" : ""} />
          Refresh
        </button>
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div className="skeleton" style={{ width: 36, height: 36, borderRadius: "var(--radius-sm)", flexShrink: 0 }} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                <div className="skeleton" style={{ height: 14, width: "60%" }} />
                <div className="skeleton" style={{ height: 11, width: "35%" }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !storageAvailable && (
        <div style={{
          padding: "36px 20px", textAlign: "center",
          border: "1px dashed var(--border)", borderRadius: "var(--radius-lg)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 12,
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: "50%",
            background: "rgba(139,92,246,0.08)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <CloudOff size={26} style={{ color: "var(--violet-bright)", opacity: 0.7 }} />
          </div>
          <div>
            <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)", marginBottom: 4 }}>
              Cloud Storage Unavailable
            </p>
            <p style={{ fontSize: 13, color: "var(--text-muted)", maxWidth: 340, lineHeight: 1.6 }}>
              Add a valid <code style={{ color: "var(--violet-bright)" }}>SUPABASE_SERVICE_ROLE_KEY</code> to your{" "}
              <code style={{ color: "var(--cyan-bright)" }}>.env.local</code> to enable cloud file history.
            </p>
          </div>
        </div>
      )}

      {!loading && storageAvailable && files.length === 0 && (
        <div style={{
          padding: "36px 20px", textAlign: "center",
          color: "var(--text-muted)", fontSize: 13,
          border: "1px dashed var(--border)", borderRadius: "var(--radius-md)",
        }}>
          <Folder size={30} style={{ margin: "0 auto 10px", opacity: 0.4 }} />
          <p>No files uploaded yet. Upload a note to see it here.</p>
        </div>
      )}

      {!loading && storageAvailable && files.length > 0 && (
        <div className="animate-fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {files.map((f, i) => {
            const displayName = f.name.replace(/^\d+_/, "");
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 14px",
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-md)",
                  transition: "border-color 0.2s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--border-bright)")}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
              >
                <div style={{
                  width: 36, height: 36, flexShrink: 0,
                  background: `${extColor(f.name)}18`,
                  border: `1px solid ${extColor(f.name)}30`,
                  borderRadius: "var(--radius-sm)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <FileText size={16} style={{ color: extColor(f.name) }} />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {displayName}
                  </p>
                  <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                    {formatSize(f.size)} · {formatDate(f.createdAt)}
                  </p>
                </div>

                {f.publicUrl && (
                  <a
                    href={f.publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost"
                    style={{ flexShrink: 0, padding: "5px 10px", fontSize: 12 }}
                  >
                    <ExternalLink size={12} /> Open
                  </a>
                )}
              </div>
            );
          })}
          <p style={{ fontSize: 11, color: "var(--text-muted)", textAlign: "center" }}>
            {files.length} file{files.length !== 1 ? "s" : ""} in notes bucket
          </p>
        </div>
      )}
    </div>
  );
}
