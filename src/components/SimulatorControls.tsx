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
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold">Simulator</h2>
        <span className="text-xs text-slate-400">{mode ? "Running, every 3s" : "Stopped"}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {modes.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            onClick={() => onChange(id)}
            className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
              mode === id
                ? "border-amber-400 bg-amber-400/10 text-amber-400"
                : "border-slate-800 text-slate-300 hover:bg-slate-800"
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
          className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800 px-3 py-2 text-sm text-rose-400 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Square size={16} />
          Stop
        </button>
      </div>
    </div>
  );
}
