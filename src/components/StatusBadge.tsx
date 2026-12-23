import type { PanelStatus } from "@/lib/mock";

const styles: Record<PanelStatus, { label: string; className: string }> = {
  ok: { label: "OK", className: "bg-emerald-400/10 text-emerald-400" },
  fault: { label: "Fault", className: "bg-rose-400/10 text-rose-400" },
};

export default function StatusBadge({ status }: { status: PanelStatus }) {
  const { label, className } = styles[status];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${className}`}>{label}</span>;
}
