import { CircleCheck, Clock, TriangleAlert, Zap } from "lucide-react";
import IncidentList from "@/components/IncidentList";
import PanelGrid from "@/components/PanelGrid";
import StatCard from "@/components/StatCard";
import { mockIncidents, mockPanels, mockPending } from "@/lib/mock";

export default function Page() {
  const totalKw = mockPanels.reduce((sum, p) => sum + p.watts, 0) / 1000;
  const faults = mockPanels.filter((p) => p.status === "fault").length;

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p className="mt-1 text-sm text-slate-400">Array health at a glance.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total output" value={`${totalKw.toFixed(2)} kW`} icon={Zap} />
        <StatCard label="Healthy" value={String(mockPanels.length - faults)} icon={CircleCheck} tone="text-emerald-400" />
        <StatCard label="Faults" value={String(faults)} icon={TriangleAlert} tone="text-rose-400" />
        <StatCard label="Pending approval" value={String(mockPending)} icon={Clock} tone="text-amber-400" />
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <h2 className="mb-3 font-semibold">Panel array</h2>
        <PanelGrid panels={mockPanels} />
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <h2 className="mb-3 font-semibold">Incidents</h2>
        <IncidentList incidents={mockIncidents} />
      </div>
    </section>
  );
}
