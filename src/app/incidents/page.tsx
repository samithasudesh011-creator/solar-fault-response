import IncidentList from "@/components/IncidentList";
import { mockIncidents } from "@/lib/mock";

export default function Page() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Incidents</h1>
        <p className="mt-1 text-sm text-slate-400">Detected faults and decisions.</p>
      </div>
      <IncidentList incidents={mockIncidents} />
    </section>
  );
}
