"use client";

import { useEffect, useState } from "react";
import IncidentList from "@/components/IncidentList";
import PanelView from "@/components/PanelView";
import SimulatorControls from "@/components/SimulatorControls";
import { useLive } from "@/lib/live";
import { generateReadings, type Mode, type Reading } from "@/lib/simulator";

const errorBox = "rounded-lg border border-rose-400/40 bg-rose-400/10 px-3 py-2 text-sm text-rose-400";

export default function Dashboard() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const { data, error } = useLive();
  const [open, setOpen] = useState(true);
  const [history, setHistory] = useState<number[]>([]);

  useEffect(() => {
    if (!data) return;
    const kw = data.panels.reduce((s, p) => s + Number(p.watts), 0) / 1000;
    setHistory((h) => [...h.slice(-59), kw]);
  }, [data]);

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

  const max = Math.max(8, ...history);
  const points = history.map((v, i) => `${(i / Math.max(1, history.length - 1)) * 100},${28 - (v / max) * 26}`).join(" ");
  const kpis = [
    { label: "Total output", value: `${totalKw.toFixed(2)} kW`, tone: "" },
    { label: "Healthy", value: String(panels.length - faults), tone: "text-emerald-400" },
    { label: "Faults", value: String(faults), tone: faults ? "text-rose-400" : "" },
    { label: "Pending approval", value: String(pending), tone: pending ? "text-[#f59e0b]" : "" },
  ];
  const card = "rounded-lg border border-slate-800 bg-slate-900";

  return (
    <section className="space-y-3">
      <h1 className="sr-only">Overview</h1>
      {mode && sendError && <p role="alert" className={errorBox}>Error: {sendError}</p>}
      {error && <p role="alert" className={errorBox}>Error: {error}</p>}

      {!data ? (
        !error && <p className="text-sm text-slate-400">Loading...</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {kpis.map((k, i) => (
              <div key={k.label} className={`${card} flex items-end justify-between gap-3 px-4 py-3`}>
                <div>
                  <p className="label">{k.label}</p>
                  <p className={`num text-3xl font-bold tracking-tight ${k.tone}`}>{k.value}</p>
                </div>
                {i === 0 && history.length > 1 && (
                  <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-8 w-28 text-amber-400" role="img" aria-label="Output this session">
                    <title>Output this session</title>
                    <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                  </svg>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="min-w-0 flex-1">
              <PanelView panels={panels} mode={mode} />
            </div>
            <div className={open ? "space-y-3 lg:w-80" : "lg:w-28"}>
              <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={`${card} label w-full cursor-pointer py-2`}>
                {open ? "Hide inspector" : "Inspector"}
              </button>
              {/* hide කළත් unmount කරන්නෙ නෑ */}
              <div className={open ? "space-y-3" : "hidden"}>
                <SimulatorControls mode={mode} onChange={setMode} />
                <div className={`${card} max-h-[calc(70vh-11rem)] overflow-y-auto p-3`}>
                  <h2 className="label mb-2">Open incidents</h2>
                  <IncidentList incidents={incidents.filter((i) => i.status === "pending" || i.status === "approved")} />
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
