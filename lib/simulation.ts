export type Account = {
  id: string;
  name: string;
  industry: "Telco" | "Insurance" | "Bank";
  color: string;
};

export type AgentMetric = {
  accountId: string;
  containmentRate: number;
  escalationCount: number;
  resolutionPct: number;
  timestamp: number;
};

export type UseCase = {
  id: string;
  label: string;
  icon: string;
  description: string;
};

export type UseCaseStatus = {
  useCaseId: string;
  accountId: string;
  status: "healthy" | "warning" | "degraded";
  activeConversations: number;
  trend: number[];
  handoffRate: number;
};

export const ACCOUNTS: Account[] = [
  { id: "telco", name: "NovaTel Group", industry: "Telco", color: "#6366f1" },
  { id: "insurance", name: "Meridian Insurance", industry: "Insurance", color: "#06b6d4" },
  { id: "bank", name: "Apex Financial", industry: "Bank", color: "#10b981" },
];

export const USE_CASES: UseCase[] = [
  { id: "cx", label: "Customer Experience", icon: "👥", description: "Frontline support & self-service" },
  { id: "hr", label: "HR & People Ops", icon: "🧑‍💼", description: "Employee queries & policy guidance" },
  { id: "sales", label: "Sales Assist", icon: "📈", description: "Lead qualification & deal support" },
  { id: "it", label: "IT Support", icon: "🖥️", description: "Ticket triage & resolution" },
];

function jitter(base: number, variance: number): number {
  return Math.max(0, Math.min(100, base + (Math.random() - 0.5) * 2 * variance));
}

function jitterCount(base: number, variance: number): number {
  return Math.max(0, Math.round(base + (Math.random() - 0.5) * 2 * variance));
}

const BASE_METRICS: Record<string, { containment: number; escalation: number; resolution: number }> = {
  telco: { containment: 84, escalation: 42, resolution: 79 },
  insurance: { containment: 78, escalation: 67, resolution: 72 },
  bank: { containment: 91, escalation: 18, resolution: 88 },
};

export function generateMetrics(): AgentMetric[] {
  return ACCOUNTS.map((acc) => {
    const base = BASE_METRICS[acc.id];
    return {
      accountId: acc.id,
      containmentRate: jitter(base.containment, 4),
      escalationCount: jitterCount(base.escalation, 12),
      resolutionPct: jitter(base.resolution, 5),
      timestamp: Date.now(),
    };
  });
}

const UC_BASES: Record<string, Record<string, { status: "healthy" | "warning" | "degraded"; active: number; handoff: number }>> = {
  telco: {
    cx: { status: "healthy", active: 312, handoff: 8 },
    hr: { status: "warning", active: 74, handoff: 22 },
    sales: { status: "healthy", active: 156, handoff: 11 },
    it: { status: "healthy", active: 203, handoff: 7 },
  },
  insurance: {
    cx: { status: "healthy", active: 289, handoff: 12 },
    hr: { status: "degraded", active: 61, handoff: 34 },
    sales: { status: "warning", active: 98, handoff: 19 },
    it: { status: "healthy", active: 177, handoff: 9 },
  },
  bank: {
    cx: { status: "healthy", active: 421, handoff: 5 },
    hr: { status: "healthy", active: 88, handoff: 10 },
    sales: { status: "healthy", active: 234, handoff: 8 },
    it: { status: "warning", active: 142, handoff: 21 },
  },
};

const trendCache: Record<string, number[]> = {};

export function generateUseCaseStatuses(): UseCaseStatus[] {
  const statuses: UseCaseStatus[] = [];
  for (const acc of ACCOUNTS) {
    for (const uc of USE_CASES) {
      const key = `${acc.id}-${uc.id}`;
      const base = UC_BASES[acc.id][uc.id];
      if (!trendCache[key]) {
        trendCache[key] = Array.from({ length: 8 }, () =>
          jitter(100 - base.handoff, 8)
        );
      }
      const prev = trendCache[key];
      const newVal = jitter(prev[prev.length - 1], 5);
      trendCache[key] = [...prev.slice(1), newVal];

      statuses.push({
        useCaseId: uc.id,
        accountId: acc.id,
        status: base.status,
        activeConversations: jitterCount(base.active, 30),
        trend: [...trendCache[key]],
        handoffRate: jitter(base.handoff, 3),
      });
    }
  }
  return statuses;
}

const DEGRADED_CAUSES: Record<string, string[]> = {
  hr: [
    "updated policy documents not yet synced to knowledge base",
    "recent benefits policy change not reflected in agent KB",
    "Q2 HR policy rollout causing unrecognised employee queries",
  ],
  cx: [
    "new product tier pricing not yet in agent context",
    "spike in billing dispute queries after invoice cycle",
    "recent app update triggering unfamiliar support flows",
  ],
  sales: [
    "revised pricing deck not synced — agent quoting stale rates",
    "new ICP segments not yet configured in qualification logic",
    "competitor objection scripts missing from sales playbook",
  ],
  it: [
    "ticket routing logic missing new infrastructure topology",
    "post-migration ticket categories not mapped to new schema",
    "elevated password-reset volume — SSO outage upstream",
  ],
};

const RESOLUTION_TIPS: Record<string, string> = {
  hr: "Sync latest HR policy docs and re-index knowledge base",
  cx: "Push updated product context; review intent classification",
  sales: "Update sales playbook and pricing context in agent config",
  it: "Audit routing rules and re-map ticket categories",
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateInsight(
  metrics: AgentMetric[],
  statuses: UseCaseStatus[]
): string {
  const bullets: string[] = [];

  // Bullet 1: worst use-case status alert
  const degraded = statuses.filter((s) => s.status === "degraded");
  const warnings = statuses.filter((s) => s.status === "warning");
  const alertStatus = degraded[0] || warnings[0];
  if (alertStatus) {
    const acc = ACCOUNTS.find((a) => a.id === alertStatus.accountId)!;
    const uc = USE_CASES.find((u) => u.id === alertStatus.useCaseId)!;
    const cause = pick(DEGRADED_CAUSES[alertStatus.useCaseId] || DEGRADED_CAUSES.cx);
    bullets.push(
      `• ${acc.name} ${uc.label} agent at ${alertStatus.handoffRate.toFixed(0)}% handoff rate — likely caused by ${cause}`
    );
  }

  // Bullet 2: lowest resolution account
  const sorted = [...metrics].sort((a, b) => a.resolutionPct - b.resolutionPct);
  const worst = sorted[0];
  if (worst) {
    const acc = ACCOUNTS.find((a) => a.id === worst.accountId)!;
    const worstUC = statuses
      .filter((s) => s.accountId === worst.accountId && s.status !== "healthy")
      .sort((a, b) => b.handoffRate - a.handoffRate)[0];
    const tip = worstUC ? RESOLUTION_TIPS[worstUC.useCaseId] : "review agent configuration and KB coverage";
    bullets.push(
      `• ${acc.name} resolution at ${worst.resolutionPct.toFixed(1)}% — ${tip}`
    );
  }

  // Bullet 3: escalation spike or second alert
  const highEsc = [...metrics].sort((a, b) => b.escalationCount - a.escalationCount)[0];
  if (highEsc) {
    const acc = ACCOUNTS.find((a) => a.id === highEsc.accountId)!;
    const secondAlert = (degraded[1] || warnings[1] || warnings[0]);
    if (secondAlert && secondAlert.accountId !== alertStatus?.accountId) {
      const acc2 = ACCOUNTS.find((a) => a.id === secondAlert.accountId)!;
      const uc2 = USE_CASES.find((u) => u.id === secondAlert.useCaseId)!;
      bullets.push(
        `• ${acc2.name} ${uc2.label} showing ${secondAlert.status} status — ${RESOLUTION_TIPS[secondAlert.useCaseId] || "review agent config"}`
      );
    } else {
      bullets.push(
        `• ${acc.name} leading with ${highEsc.escalationCount} open escalations — prioritise CSM review for this account this week`
      );
    }
  }

  // Fallback if not enough data yet
  while (bullets.length < 3) {
    bullets.push("• All other agents operating within normal parameters — no immediate action required");
  }

  return bullets.join("\n");
}
