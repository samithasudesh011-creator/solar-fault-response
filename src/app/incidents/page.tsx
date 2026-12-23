"use client";

import IncidentList from "@/components/IncidentList";
import Timeline from "@/components/Timeline";
import { useLive } from "@/lib/live";

export default function Page() {
  const { data, error } = useLive();

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Incidents</h1>
        <p className="mt-1 text-sm text-slate-400">Detected faults and decisions.</p>
      </div>
      {error && <p role="alert" className="text-sm text-rose-400">Error: {error}</p>}
      {data ? (
        <>
          <IncidentList incidents={data.incidents} />
          <Timeline events={data.events} />
        </>
      ) : (
        !error && <p className="text-sm text-slate-400">Loading...</p>
      )}
    </section>
  );
}
