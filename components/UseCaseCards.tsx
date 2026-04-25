"use client";

import { USE_CASES, ACCOUNTS, UseCaseStatus } from "@/lib/simulation";
import { LineChart, Line, ResponsiveContainer } from "recharts";

type Props = {
  statuses: UseCaseStatus[];
  compact?: boolean;
};

const STATUS = {
  healthy: { dot: "#34d399", label: "Healthy", bg: "rgba(52,211,153,0.1)", text: "#34d399" },
  warning: { dot: "#fbbf24", label: "Warning", bg: "rgba(251,191,36,0.1)", text: "#fbbf24" },
  degraded: { dot: "#f87171", label: "Degraded", bg: "rgba(248,113,113,0.1)", text: "#f87171" },
};

const UC_COLORS: Record<string, string> = {
  cx: "#6366f1", hr: "#06b6d4", sales: "#10b981", it: "#f59e0b",
};

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((v, i) => ({ v, i }));
  return (
    <ResponsiveContainer width="100%" height={28}>
      <LineChart data={chartData}>
        <Line type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default function UseCaseCards({ statuses, compact }: Props) {
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", padding: "14px 16px" }}>
      <div style={{ marginBottom: 10 }}>
        <div style={{ color: "white", fontWeight: 600, fontSize: compact ? 13 : 16 }}>Use-Case Breakdown</div>
        <div style={{ color: "#64748b", fontSize: 11 }}>Agent status by workflow type</div>
      </div>

      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 10, minHeight: 0 }}>
        {USE_CASES.map((uc) => {
          const ucStatuses = statuses.filter((s) => s.useCaseId === uc.id);
          const worstStatus =
            ucStatuses.find((s) => s.status === "degraded")?.status ||
            ucStatuses.find((s) => s.status === "warning")?.status ||
            "healthy";
          const style = STATUS[worstStatus];
          const totalActive = ucStatuses.reduce((sum, s) => sum + s.activeConversations, 0);
          const avgHandoff = ucStatuses.length
            ? ucStatuses.reduce((sum, s) => sum + s.handoffRate, 0) / ucStatuses.length
            : 0;
          const trend = ucStatuses[0]?.trend || [];

          return (
            <div key={uc.id} style={{ background: "rgba(30,41,59,0.5)", borderRadius: 10, padding: "10px 12px", border: `1px solid ${style.dot}28`, display: "flex", flexDirection: "column", gap: 4, minHeight: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 14 }}>{uc.icon}</span>
                  <div>
                    <div style={{ color: "white", fontSize: 11, fontWeight: 600 }}>{uc.label}</div>
                    <div style={{ color: "#475569", fontSize: 10 }}>{uc.description}</div>
                  </div>
                </div>
                <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, color: style.text, background: style.bg, whiteSpace: "nowrap" }}>
                  {style.label}
                </span>
              </div>

              <Sparkline data={trend} color={UC_COLORS[uc.id]} />

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div>
                  <div style={{ color: "white", fontWeight: 700, fontSize: 13 }}>{totalActive.toLocaleString()}</div>
                  <div style={{ color: "#475569", fontSize: 9 }}>active</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ color: avgHandoff > 20 ? "#f87171" : avgHandoff > 12 ? "#fbbf24" : "#34d399", fontWeight: 700, fontSize: 13 }}>
                    {avgHandoff.toFixed(1)}%
                  </div>
                  <div style={{ color: "#475569", fontSize: 9 }}>handoff</div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 6 }}>
                {ucStatuses.map((s) => {
                  const acc = ACCOUNTS.find((a) => a.id === s.accountId)!;
                  const st = STATUS[s.status];
                  return (
                    <div key={s.accountId} style={{ display: "flex", alignItems: "center", gap: 3 }}>
                      <div style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: acc.color }} />
                      <span style={{ color: "#94a3b8", fontSize: 9 }}>{acc.name.split(" ")[0]}</span>
                      <span style={{ fontSize: 8, padding: "1px 4px", borderRadius: 6, color: st.text, background: st.bg }}>{st.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
