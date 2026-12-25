import type { LucideIcon } from "lucide-react";

type Props = {
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: string;
};

export default function StatCard({ label, value, icon: Icon, tone = "text-slate-100" }: Props) {
  return (
    <div className="bg-slate-900 px-5 py-4">
      <div className="flex items-center justify-between text-sm text-slate-400">
        {label}
        <Icon size={16} className="text-slate-500" />
      </div>
      <p className={`mt-2 text-2xl font-semibold tabular-nums ${tone}`}>{value}</p>
    </div>
  );
}
