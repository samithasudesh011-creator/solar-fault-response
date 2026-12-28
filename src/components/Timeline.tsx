import type { IncidentEvent } from "@/lib/mock";

export default function Timeline({ events, title = "Timeline" }: { events: IncidentEvent[]; title?: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {events.length === 0 ? (
        <p className="text-sm text-slate-400">No events yet.</p>
      ) : (
        <ol className="space-y-2 border-l border-slate-800 pl-4 text-sm">
          {events.map((e) => (
            <li key={e.id}>
              <p className="text-slate-300">{e.message}</p>
              <p className="text-xs text-slate-500">{new Date(e.created_at).toLocaleString()}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
