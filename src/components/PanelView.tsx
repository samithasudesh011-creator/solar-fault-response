"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import PanelGrid from "@/components/PanelGrid";
import type { Panel } from "@/lib/mock";
import type { Mode } from "@/lib/simulator";

const Panel3D = dynamic(() => import("@/components/Panel3D"), {
  ssr: false,
  loading: () => <p className="text-sm text-slate-400">Loading 3D view...</p>,
});

export default function PanelView({ panels, mode }: { panels: Panel[]; mode: Mode | null }) {
  const [view, setView] = useState<"2d" | "3d">("3d");

  return (
    <>
      <div className="relative">
      <ul aria-label="Panel status colors" className="toolbar absolute left-3 top-3 z-10 flex gap-3 rounded-lg px-3 py-2 text-xs text-white">
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border border-white/60 bg-[#1b2f57]" />
          Healthy
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-[#ef4444]" />
          Fault
        </li>
      </ul>
      <div className="absolute right-3 top-3 z-10">
        
        <div className="toolbar flex gap-1 rounded-lg p-1">
          {(["2d", "3d"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`cursor-pointer rounded-md px-3 py-1 text-sm uppercase ${
                view === v ? "bg-white/20 text-white" : "text-white/60"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      {view === "2d" || panels.length === 0 ? <PanelGrid panels={panels} /> : <Panel3D panels={panels} mode={mode} />}
    </div>
    </>
  );
}
