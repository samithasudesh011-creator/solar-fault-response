"use client";

import { useEffect, useState } from "react";
import { CircleCheck, Clock, TriangleAlert, Zap } from "lucide-react";
import IncidentList from "@/components/IncidentList";
import PanelView from "@/components/PanelView";
import SimulatorControls from "@/components/SimulatorControls";
import StatCard from "@/components/StatCard";
import { useLive } from "@/lib/live";
import { generateReadings, type Mode, type Reading } from "@/lib/simulator";

const errorBox = "rounded-lg border border-rose-400/40 bg-rose-400/10 px-3 py-2 text-sm text-rose-400";

export default function Dashboard() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const { data, error } = useLive();

  useEffect(() => {
    const onRepaired = () => setMode((m) => (m ? "normal" : m));
    window.addEventListener("panel-repaired", onRepaired);
    return () => window.removeEventListener("panel-repaired", onRepaired);
  }, []);

  useEffect(() => {
    if (!mode) return;
    let tick = 0;
    let busy = false;

    const send = async () => {
      const readings: Reading[] = generateReadings(mode, tick++);
      if (busy) return; // කලින් request එක තවම ඉවර නෑ
      busy = true;
      try {
        const res = await fetch("/api/readings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ readings }),
        });
        const body = await res.json().catch(() => null);
        setSendError(res.ok ? null : (body?.error ?? "Could not send readings"));
      } catch {
        setSendError("Could not send readings");
      } finally {
        busy = false;
      }
    };

    const first = setTimeout(send, 0);
    const timer = setInterval(send, 3000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [mode]);

  const panels = data?.panels ?? [];
  const incidents = data?.incidents ?? [];
  const totalKw = panels.reduce((sum, p) => sum + Number(p.watts), 0) / 1000;
  const faults = panels.filter((p) => p.status === "fault").length;
  const pending = incidents.filter((i) => i.status === "pending").length;

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p className="mt-1 text-sm text-slate-400">Array health at a glance.</p>
      </div>

      <SimulatorControls mode={mode} onChange={setMode} />

      {mode && sendError && <p role="alert" className={errorBox}>Error: {sendError}</p>}
      {error && <p role="alert" className={errorBox}>Error: {error}</p>}

      {!data ? (
        !error && <p className="text-sm text-slate-400">Loading...</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Total output" value={`${totalKw.toFixed(2)} kW`} icon={Zap} />
            <StatCard label="Healthy" value={String(panels.length - faults)} icon={CircleCheck} tone="text-emerald-400" />
            <StatCard label="Faults" value={String(faults)} icon={TriangleAlert} tone="text-rose-400" />
            <StatCard label="Pending approval" value={String(pending)} icon={Clock} tone="text-amber-400" />
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <PanelView panels={panels} />
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <h2 className="mb-3 font-semibold">Incidents</h2>
            <IncidentList incidents={incidents} />
          </div>
        </>
      )}
    </section>
  );
}
