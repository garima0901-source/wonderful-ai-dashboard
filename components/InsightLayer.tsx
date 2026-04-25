"use client";

import { Sparkles, RefreshCw } from "lucide-react";

type Props = {
  insight: string;
  loading: boolean;
  lastUpdated: Date | null;
  countdown: number;
  compact?: boolean;
};

export default function InsightLayer({ insight, loading, lastUpdated, countdown, compact }: Props) {
  const bullets = insight
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("•"));

  return (
    <div style={{ height: "100%", background: "linear-gradient(135deg, #1e0a3c 0%, #0f172a 100%)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: 14, padding: "14px 16px", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(139,92,246,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Sparkles style={{ width: 14, height: 14, color: "#a78bfa" }} />
          </div>
          <div>
            <div style={{ color: "white", fontWeight: 600, fontSize: compact ? 12 : 14 }}>Claude Insight Layer</div>
            <div style={{ color: "#64748b", fontSize: 10 }}>AI-generated attention summary</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, textAlign: "right" }}>
          {loading && <RefreshCw style={{ width: 12, height: 12, color: "#a78bfa", animation: "spin 1s linear infinite" }} />}
          <div>
            <div style={{ color: "#64748b", fontSize: 9 }}>Next refresh</div>
            <div style={{ color: "#a78bfa", fontFamily: "monospace", fontSize: 13, fontWeight: 700 }}>{countdown}s</div>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8, minHeight: 0, overflow: "hidden" }}>
        {loading && bullets.length === 0 ? (
          [1, 2, 3].map((i) => (
            <div key={i} style={{ background: "rgba(30,41,59,0.6)", borderRadius: 8, height: 40, animation: "pulse 1.5s infinite" }} />
          ))
        ) : bullets.length > 0 ? (
          bullets.slice(0, 3).map((b, i) => (
            <div key={i} style={{ display: "flex", gap: 10, background: "rgba(15,23,42,0.6)", borderRadius: 10, padding: "10px 12px", border: "1px solid rgba(71,85,105,0.3)", flex: 1 }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: "rgba(139,92,246,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <span style={{ color: "#a78bfa", fontSize: 10, fontWeight: 700 }}>{i + 1}</span>
              </div>
              <p style={{ color: "#cbd5e1", fontSize: 11, lineHeight: 1.5, margin: 0 }}>{b.replace(/^•\s*/, "")}</p>
            </div>
          ))
        ) : (
          <div style={{ color: "#64748b", fontSize: 12, fontStyle: "italic" }}>Generating insight...</div>
        )}
      </div>

      <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 5, borderTop: "1px solid rgba(71,85,105,0.3)", paddingTop: 8 }}>
        <Sparkles style={{ width: 10, height: 10, color: "#7c3aed" }} />
        <span style={{ color: "#475569", fontSize: 9 }}>
          Powered by Claude · Wonderful.ai Operations Intelligence
          {lastUpdated && ` · ${lastUpdated.toLocaleTimeString()}`}
        </span>
      </div>
    </div>
  );
}
