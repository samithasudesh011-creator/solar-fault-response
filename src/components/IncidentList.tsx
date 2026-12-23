import IncidentCard from "@/components/IncidentCard";
import type { Incident } from "@/lib/mock";

export default function IncidentList({ incidents }: { incidents: Incident[] }) {
  if (incidents.length === 0) {
    return <p className="text-sm text-slate-400">No incidents. All panels look healthy.</p>;
  }

  return (
    <div className="space-y-3">
      {incidents.map((i) => (
        <IncidentCard key={i.id} incident={i} />
      ))}
    </div>
  );
}
