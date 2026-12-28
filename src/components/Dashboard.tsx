"use client";

import { useState } from "react";
import IncidentList from "@/components/IncidentList";
import PanelView from "@/components/PanelView";
import SimulatorControls from "@/components/SimulatorControls";
import SiteBar from "@/components/SiteBar";
import Timeline from "@/components/Timeline";
import OutputChart from "@/components/OutputChart";
import { capacityKwp } from "@/lib/site";
import { useLive } from "@/lib/live";

const errorBox = "rounded-lg border border-rose-400/40 bg-rose-400/10 px-3 py-2 text-sm text-rose-400";

export default function Dashboard() {
  const { data, error, history, mode, setMode, sendError, lastReading } = useLive();
  const [open, setOpen] = useState(true);

  const panels = data?.panels ?? [];
  const incidents = data?.incidents ?? [];
  const totalKw = panels.reduce((sum, p) => sum + Number(p.watts), 0) / 1000;
  const faults = panels.filter((p) => p.status === "fault").length;
  const pending = incidents.filter((i) => i.status === "pending").length;
  const openIncidents = incidents.filter((i) => i.status === "pending" || i.status === "approved");

  // Output lost on fault panels, compared with the array median
  const sorted = panels.map((p) => Number(p.watts)).sort((a, b) => a - b);
  const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
  const lossKw = panels.filter((p) => p.status === "fault").reduce((sum, p) => sum + Math.max(0, median - Number(p.watts)), 0) / 1000;

  const kpis = [
    { label: "Total output", value: `${totalKw.toFixed(2)} kW`, note: "right now", tone: "" },
    { label: "Performance", value: `${Math.round((totalKw / capacityKwp) * 100)}%`, note: `of ${capacityKwp.toFixed(2)} kWp`, tone: "" },
    { label: "Est. loss", value: `${lossKw.toFixed(2)} kW`, note: "from fault panels", tone: lossKw ? "text-rose-400" : "" },
    { label: "Healthy", value: String(panels.length - faults), note: `of ${panels.length} panels`, tone: "text-emerald-400" },
    { label: "Faults", value: String(faults), note: "panels", tone: faults ? "text-rose-400" : "" },
    { label: "Pending approval", value: String(pending), note: "incidents", tone: pending ? "text-[#f59e0b]" : "" },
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
          <SiteBar lastReading={lastReading} />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {kpis.map((k) => (
              <div key={k.label} className={`${card} px-4 py-3`}>
                <p className="label">{k.label}</p>
                <p className={`num whitespace-nowrap text-2xl font-bold tracking-tight sm:text-3xl ${k.tone}`}>{k.value}</p>
                <p className="text-xs text-slate-400">{k.note}</p>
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
              {/* Stays mounted while hidden */}
              <div className={open ? "space-y-3" : "hidden"}>
                {data.user.role === "admin" ? (
                  <SimulatorControls mode={mode} onChange={setMode} />
                ) : (
                  <p className={`${card} p-3 text-sm text-slate-400`}>View only account. An admin runs the simulator and approves jobs.</p>
                )}
                <div className={`${card} max-h-[calc(70vh-11rem)] overflow-y-auto p-3`}>
                  <h2 className="label mb-2">Open incidents</h2>
                  <IncidentList incidents={openIncidents} />
                </div>
                {/* Shows what the system did when nothing needs attention */}
                {openIncidents.length === 0 && data.events.length > 0 && (
                  <Timeline title="Recent activity" events={data.events.slice(0, 5)} />
                )}
              </div>
            </div>
          </div>

          <OutputChart points={history} capacity={capacityKwp} />
        </>
      )}
    </section>
  );
}
