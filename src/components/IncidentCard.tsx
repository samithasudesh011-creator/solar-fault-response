"use client";

import { useState } from "react";
import type { Incident } from "@/lib/mock";

const severity = { low: "text-slate-300", medium: "text-amber-400", high: "text-rose-400" };
const status = {
  pending: "bg-amber-400/10 text-amber-400",
  approved: "bg-emerald-400/10 text-emerald-400",
  rejected: "bg-slate-800 text-slate-300",
  resolved: "bg-emerald-400/10 text-emerald-400",
};

export default function IncidentCard({ incident }: { incident: Incident & { steps?: string | null; source?: string | null } }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const decide = async (decision: "approved" | "rejected" | "resolved") => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ incident_id: incident.id, decision }),
      });
      if (res.ok) {
        // repair වුණාම simulator එකේ දෝෂයත් නවත්වනවා
        if (decision === "resolved") window.dispatchEvent(new Event("panel-repaired"));
        return; // ඊළඟ poll එකෙන් buttons අයින් වෙනවා
      }
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Could not save the decision");
    } catch {
      setError("Could not save the decision");
    }
    setBusy(false);
  };

  return (
    <article className="rounded-lg border border-slate-800 bg-slate-950 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-medium">Panel {incident.panel_id}</h3>
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${status[incident.status]}`}>
          {incident.status}
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-300">{incident.cause ?? "Low output detected"}</p>
      {incident.action && <p className="mt-1 text-sm text-slate-400">Action: {incident.action}</p>}
      {incident.steps && (
        <details className="mt-3 rounded-lg border border-slate-800 bg-slate-900 p-3">
          <summary className="cursor-pointer text-sm font-medium text-amber-400">Repair steps</summary>
          <p className="mt-2 whitespace-pre-line text-sm text-slate-300">{incident.steps}</p>
          {incident.source && <p className="mt-2 text-xs text-slate-500">Source: {incident.source}</p>}
        </details>
      )}
      <p className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
        {incident.severity && (
          <span className={`capitalize ${severity[incident.severity]}`}>{incident.severity} severity</span>
        )}
        <span>{new Date(incident.created_at).toLocaleString()}</span>
      </p>
      {incident.status === "pending" && (
        <div className="mt-3 flex gap-2">
          <button type="button" disabled={busy} onClick={() => decide("approved")}
            className="cursor-pointer rounded-lg bg-amber-400 px-3 py-1.5 text-sm font-medium text-slate-950 disabled:opacity-40">
            Approve
          </button>
          <button type="button" disabled={busy} onClick={() => decide("rejected")}
            className="cursor-pointer rounded-lg border border-slate-800 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-40">
            Reject
          </button>
        </div>
      )}
      {incident.status === "approved" && (
        <button type="button" disabled={busy} onClick={() => decide("resolved")}
          className="mt-3 cursor-pointer rounded-lg border border-emerald-400/40 px-3 py-1.5 text-sm text-emerald-400 hover:bg-emerald-400/10 disabled:opacity-40">
          Mark repaired
        </button>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-rose-400">Error: {error}</p>}
    </article>
  );
}
