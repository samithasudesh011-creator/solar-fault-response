"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import PanelGrid from "@/components/PanelGrid";
import type { Panel } from "@/lib/mock";

const Panel3D = dynamic(() => import("@/components/Panel3D"), {
  ssr: false,
  loading: () => <p className="text-sm text-slate-400">Loading 3D view...</p>,
});

export default function PanelView({ panels }: { panels: Panel[] }) {
  const [view, setView] = useState<"2d" | "3d">("3d");

  return (
    <>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold">Panel array</h2>
        <div className="flex gap-1 rounded-lg border border-slate-800 p-1">
          {(["2d", "3d"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`cursor-pointer rounded-md px-3 py-1 text-sm uppercase ${
                view === v ? "bg-amber-400/10 text-amber-400" : "text-slate-400 hover:bg-slate-800"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      {view === "2d" || panels.length === 0 ? <PanelGrid panels={panels} /> : <Panel3D panels={panels} />}
    </>
  );
}
