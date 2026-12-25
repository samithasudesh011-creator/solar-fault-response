"use client";

import ThemeToggle from "@/components/ThemeToggle";
import { useLive } from "@/lib/live";

export default function Header() {
  const { data, error } = useLive();
  const [dot, label] = error
    ? ["bg-rose-400", "Connection lost"]
    : data
      ? ["bg-emerald-400", "Live"]
      : ["bg-slate-500", "Connecting"];

  return (
    <header className="flex flex-wrap items-center justify-between gap-2 gap-4">
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <span className={`h-2 w-2 rounded-full ${dot}`} />
        {label}
      </div>
      <div className="flex items-center gap-2">
      <span className="rounded-md border border-slate-800 px-2.5 py-1 text-xs text-slate-400">
        Simulated data
      </span>
      <ThemeToggle />
      </div>
    </header>
  );
}
