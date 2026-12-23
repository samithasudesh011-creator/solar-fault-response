"use client";

import { useEffect, useState } from "react";
import { CircleCheck, Clock, TriangleAlert, Zap } from "lucide-react";
import IncidentList from "@/components/IncidentList";
import PanelGrid from "@/components/PanelGrid";
import SimulatorControls from "@/components/SimulatorControls";
import StatCard from "@/components/StatCard";
import { mockIncidents, mockPanels } from "@/lib/mock";
import { generateReadings, type Mode, type Reading } from "@/lib/simulator";

export default function Dashboard() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [panels, setPanels] = useState(mockPanels);

  useEffect(() => {
    if (!mode) return;
    let tick = 0;

    const send = () => {
      const readings: Reading[] = generateReadings(mode, tick++);
      console.log("readings", mode, JSON.stringify({ readings }));
      setPanels((prev) => prev.map((p) => ({ ...p, watts: readings[p.id - 1].watts })));
    };

    const first = setTimeout(send, 0);
    const timer = setInterval(send, 3000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [mode]);

  const totalKw = panels.reduce((sum, p) => sum + p.watts, 0) / 1000;
  const faults = panels.filter((p) => p.status === "fault").length;
  const pending = mockIncidents.filter((i) => i.status === "pending").length;

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p className="mt-1 text-sm text-slate-400">Array health at a glance.</p>
      </div>

      <SimulatorControls mode={mode} onChange={setMode} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total output" value={`${totalKw.toFixed(2)} kW`} icon={Zap} />
        <StatCard label="Healthy" value={String(panels.length - faults)} icon={CircleCheck} tone="text-emerald-400" />
        <StatCard label="Faults" value={String(faults)} icon={TriangleAlert} tone="text-rose-400" />
        <StatCard label="Pending approval" value={String(pending)} icon={Clock} tone="text-amber-400" />
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <h2 className="mb-3 font-semibold">Panel array</h2>
        <PanelGrid panels={panels} />
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <h2 className="mb-3 font-semibold">Incidents</h2>
        <IncidentList incidents={mockIncidents} />
      </div>
    </section>
  );
}
