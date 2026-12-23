import type { Incident } from "@/lib/mock";

const severity = { low: "text-slate-300", medium: "text-amber-400", high: "text-rose-400" };

export default function IncidentCard({ incident }: { incident: Incident }) {
  return (
    <article className="rounded-lg border border-slate-800 bg-slate-950 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-medium">Panel {incident.panel_id}</h3>
        <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-xs font-medium capitalize text-amber-400">
          {incident.status}
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-300">{incident.cause}</p>
      <p className="mt-1 text-sm text-slate-400">Action: {incident.action}</p>
      <p className="mt-2 text-xs text-slate-500">
        <span className={`capitalize ${severity[incident.severity]}`}>{incident.severity} severity</span>
        {" · "}
        {incident.created}
      </p>
    </article>
  );
}
