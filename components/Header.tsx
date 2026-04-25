"use client";

import { useEffect, useState } from "react";

export default function Header() {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    setTime(new Date());
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="border-b border-slate-700/60 bg-slate-950 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <span className="text-white text-sm font-bold">W</span>
            </div>
            <div>
              <div className="text-white font-bold text-base leading-tight">Wonderful.ai</div>
              <div className="text-slate-500 text-xs">Operations Command Center</div>
            </div>
          </div>
          <div className="w-px h-8 bg-slate-700" />
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-emerald-400 text-xs font-medium">All Systems Operational</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
              <span>3 Accounts</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span>4 Use-Cases</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-violet-400" />
              <span>Claude-powered</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-white font-mono text-sm">{time ? time.toLocaleTimeString() : "--:--:-- --"}</div>
            <div className="text-slate-500 text-xs">{time ? time.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) : ""}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
