"use client";

import { useState } from "react";
import PanelDrawer from "@/components/PanelDrawer";
import StatusBadge from "@/components/StatusBadge";
import type { Panel } from "@/lib/mock";

export default function PanelGrid({ panels }: { panels: Panel[] }) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = panels.find((p) => p.id === selectedId);

  if (panels.length === 0) {
    return <p className="text-sm text-slate-400">No panel data yet.</p>;
  }

  return (
    <div className="grid min-h-[70vh] grid-cols-3 content-center gap-2 rounded-lg border border-slate-800 bg-slate-900 p-3 pt-16 sm:grid-cols-6">
      {panels.map((p) => (
        <button
          type="button"
          key={p.id}
          onClick={() => setSelectedId(p.id)}
          className={`cursor-pointer transition-colors hover:border-amber-400 flex flex-col items-center gap-1 rounded-lg border p-3 ${
            p.status === "fault" ? "border-rose-400 bg-rose-400/10" : "border-slate-800 bg-slate-950"
          }`}
        >
          <span className="text-xs text-slate-400">Panel {p.id}</span>
          <span className="font-semibold tabular-nums">{p.watts} W</span>
          <StatusBadge status={p.status} />
        </button>
      ))}
      {selected && <PanelDrawer panel={selected} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
