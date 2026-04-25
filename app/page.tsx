"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  generateMetrics,
  generateUseCaseStatuses,
  generateInsight,
  AgentMetric,
  UseCaseStatus,
} from "@/lib/simulation";
import AgentHealthPanel from "@/components/AgentHealthPanel";
import UseCaseCards from "@/components/UseCaseCards";
import InsightLayer from "@/components/InsightLayer";
import Header from "@/components/Header";

const MarketMap = dynamic(() => import("@/components/MarketMap"), { ssr: false });

const METRICS_INTERVAL = 60_000;
const INSIGHT_INTERVAL = 60_000;

export default function Dashboard() {
  const [metrics, setMetrics] = useState<AgentMetric[]>([]);
  const [prevMetrics, setPrevMetrics] = useState<AgentMetric[]>([]);
  const [statuses, setStatuses] = useState<UseCaseStatus[]>([]);
  const [mounted, setMounted] = useState(false);

  const [insight, setInsight] = useState("");
  const [insightLoading, setInsightLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [countdown, setCountdown] = useState(INSIGHT_INTERVAL / 1000);

  const fetchInsight = useCallback((m: AgentMetric[], s: UseCaseStatus[]) => {
    setInsightLoading(true);
    // Simulate a brief "thinking" delay for UX realism
    setTimeout(() => {
      setInsight(generateInsight(m, s));
      setLastUpdated(new Date());
      setInsightLoading(false);
      setCountdown(INSIGHT_INTERVAL / 1000);
    }, 800);
  }, []);

  useEffect(() => {
    const initialMetrics = generateMetrics();
    const initialStatuses = generateUseCaseStatuses();
    setMetrics(initialMetrics);
    setStatuses(initialStatuses);
    setMounted(true);
    fetchInsight(initialMetrics, initialStatuses);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setCountdown((c) => (c <= 1 ? INSIGHT_INTERVAL / 1000 : c - 1));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setMetrics((prev) => {
        setPrevMetrics(prev);
        return generateMetrics();
      });
      setStatuses(generateUseCaseStatuses());
    }, METRICS_INTERVAL);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setMetrics((currentMetrics) => {
        setStatuses((currentStatuses) => {
          fetchInsight(currentMetrics, currentStatuses);
          return currentStatuses;
        });
        return currentMetrics;
      });
    }, INSIGHT_INTERVAL);
    return () => clearInterval(t);
  }, [fetchInsight]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-400">
          <div className="w-5 h-5 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm">Initializing dashboard...</span>
        </div>
      </div>
    );
  }

  const avgContainment = metrics.length
    ? (metrics.reduce((s, m) => s + m.containmentRate, 0) / metrics.length).toFixed(1)
    : "—";
  const totalEscalations = metrics.length
    ? metrics.reduce((s, m) => s + m.escalationCount, 0)
    : "—";
  const avgResolution = metrics.length
    ? (metrics.reduce((s, m) => s + m.resolutionPct, 0) / metrics.length).toFixed(1)
    : "—";

  return (
    <div style={{ height: "100vh", overflow: "hidden", background: "#020617", color: "white", display: "flex", flexDirection: "column" }}>
      <Header />

      {/* KPI strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "12px", padding: "10px 24px 0" }}>
        {[
          { label: "Active Agents", value: "12", sub: "3 accounts", color: "#6366f1" },
          { label: "Avg Containment", value: metrics.length ? `${avgContainment}%` : "—", sub: "last 60s", color: "#10b981" },
          { label: "Escalations", value: String(totalEscalations), sub: "open now", color: "#f59e0b" },
          { label: "Avg Resolution", value: metrics.length ? `${avgResolution}%` : "—", sub: "all accounts", color: "#06b6d4" },
        ].map((kpi) => (
          <div key={kpi.label} style={{ background: "#0f172a", border: "1px solid rgba(71,85,105,0.5)", borderRadius: "10px", padding: "10px 14px" }}>
            <div style={{ color: "#64748b", fontSize: "11px" }}>{kpi.label}</div>
            <div style={{ color: kpi.color, fontSize: "22px", fontWeight: 700, lineHeight: 1.2 }}>{kpi.value}</div>
            <div style={{ color: "#475569", fontSize: "10px" }}>{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Main grid — fills remaining height */}
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 2fr", gridTemplateRows: "1fr 1fr", gap: "12px", padding: "10px 24px", minHeight: 0 }}>
        {/* Agent Health — spans 2 rows */}
        <div style={{ gridRow: "1 / 3", background: "#0f172a", border: "1px solid rgba(71,85,105,0.5)", borderRadius: "14px", padding: "16px", overflow: "hidden" }}>
          <AgentHealthPanel metrics={metrics} prev={prevMetrics} compact />
        </div>

        {/* Use Cases — top right */}
        <div style={{ background: "#0f172a", border: "1px solid rgba(71,85,105,0.5)", borderRadius: "14px", overflow: "hidden" }}>
          <UseCaseCards statuses={statuses} compact />
        </div>

        {/* Bottom right: Insight + Map side by side */}
        <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: "12px", minHeight: 0 }}>
          <div style={{ borderRadius: "14px", overflow: "hidden" }}>
            <InsightLayer insight={insight} loading={insightLoading} lastUpdated={lastUpdated} countdown={countdown} compact />
          </div>
          <div style={{ background: "#0f172a", border: "1px solid rgba(71,85,105,0.5)", borderRadius: "14px", overflow: "hidden" }}>
            <MarketMap compact />
          </div>
        </div>
      </div>

      <div style={{ textAlign: "center", color: "#334155", fontSize: "10px", padding: "4px 0 6px" }}>
        Wonderful.ai · Operations Command Center · Data simulated · Built for GTM demo
      </div>
    </div>
  );
}
