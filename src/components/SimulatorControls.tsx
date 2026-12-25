import { Cloud, CloudFog, Square, Sun, Trees, Unplug } from "lucide-react";
import type { Mode } from "@/lib/simulator";

const modes = [
  { id: "normal", label: "Normal", icon: Sun },
  { id: "shade", label: "Shade", icon: Trees },
  { id: "dust", label: "Dust", icon: CloudFog },
  { id: "dead", label: "Dead panel", icon: Unplug },
  { id: "cloud", label: "Cloud", icon: Cloud },
] as const;

type Props = { mode: Mode | null; onChange: (mode: Mode | null) => void };

export default function SimulatorControls({ mode, onChange }: Props) {
  return (
    <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-900 p-3">
      <div className="flex items-baseline gap-3">
        <h2 className="label">Simulator</h2>
        <span className="text-xs text-slate-400">{mode ? "Running, every 3s" : "Stopped"}</span>
      </div>
      <div className="grid grid-cols-2 gap-1">
        {modes.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            onClick={() => onChange(id)}
            className={`flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors ${
              mode === id
                ? "bg-amber-400 font-semibold text-slate-950 shadow"
                : "border border-slate-800 bg-slate-900 text-slate-100 shadow-sm hover:border-amber-400"
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
        <button
          type="button"
          disabled={!mode}
          onClick={() => onChange(null)}
          className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Square size={16} />
          Stop
        </button>
      </div>
    </div>
  );
}
