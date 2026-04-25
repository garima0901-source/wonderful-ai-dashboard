"use client";

import { AgentMetric, ACCOUNTS } from "@/lib/simulation";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";

type Props = {
  metrics: AgentMetric[];
  prev: AgentMetric[];
  compact?: boolean;
};

function Delta({ current, previous, invert = false }: { current: number; previous: number; invert?: boolean }) {
  const diff = current - previous;
  const good = invert ? diff < 0 : diff > 0;
  if (Math.abs(diff) < 0.5) return <Minus className="w-3 h-3 text-slate-500" />;
  return good ? <TrendingUp className="w-3 h-3 text-emerald-400" /> : <TrendingDown className="w-3 h-3 text-rose-400" />;
}

function Bar({ value, color }: { value: number; color: string }) {
  return (
    <div style={{ width: "100%", background: "#1e293b", borderRadius: 4, height: 4, marginTop: 3 }}>
      <div style={{ width: `${value}%`, height: 4, borderRadius: 4, backgroundColor: color, transition: "width 1s ease" }} />
    </div>
  );
}

export default function AgentHealthPanel({ metrics, prev, compact }: Props) {
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <div>
          <div style={{ color: "white", fontWeight: 600, fontSize: compact ? 13 : 16 }}>Agent Health</div>
          <div style={{ color: "#64748b", fontSize: 11 }}>Live across enterprise accounts</div>
        </div>
        <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10, color: "#34d399", background: "rgba(52,211,153,0.1)", padding: "3px 8px", borderRadius: 20 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#34d399", animation: "pulse 2s infinite" }} />
          LIVE
        </span>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, minHeight: 0 }}>
        {ACCOUNTS.map((acc) => {
          const m = metrics.find((x) => x.accountId === acc.id);
          const p = prev.find((x) => x.accountId === acc.id);
          if (!m) return null;

          return (
            <div key={acc.id} style={{ background: "rgba(30,41,59,0.6)", borderRadius: 10, padding: "10px 12px", border: "1px solid rgba(71,85,105,0.3)", flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: acc.color }} />
                  <span style={{ color: "white", fontWeight: 500, fontSize: 12 }}>{acc.name}</span>
                </div>
                <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, color: acc.color, background: `${acc.color}18` }}>{acc.industry}</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                {[
                  { label: "Containment", value: `${m.containmentRate.toFixed(1)}%`, barVal: m.containmentRate, prevVal: p?.containmentRate, invert: false },
                  { label: "Escalations", value: m.escalationCount, barVal: Math.min(100, m.escalationCount / 100 * 100), prevVal: p?.escalationCount, invert: true, barColor: "#f59e0b" },
                  { label: "Resolution", value: `${m.resolutionPct.toFixed(1)}%`, barVal: m.resolutionPct, prevVal: p?.resolutionPct, invert: false },
                ].map((stat) => (
                  <div key={stat.label}>
                    <div style={{ display: "flex", alignItems: "center", gap: 3, marginBottom: 1 }}>
                      <span style={{ color: "#64748b", fontSize: 10 }}>{stat.label}</span>
                      {p && typeof stat.prevVal === "number" && (
                        <Delta current={typeof stat.value === "string" ? parseFloat(stat.value) : stat.value as number} previous={stat.prevVal} invert={stat.invert} />
                      )}
                    </div>
                    <div style={{ color: "white", fontWeight: 700, fontSize: compact ? 15 : 18 }}>{stat.value}</div>
                    <Bar value={stat.barVal} color={stat.barColor || acc.color} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
