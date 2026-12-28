"use client";

import { LogOut } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { useLive } from "@/lib/live";

export default function Header() {
  const { data, error } = useLive();
  const [dot, label] = error
    ? ["bg-rose-400", "Connection lost"]
    : data
      ? ["bg-emerald-400", "Live"]
      : ["bg-slate-500", "Connecting"];

  const signOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    window.location.assign("/login");
  };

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
      {data && (
        <button type="button" onClick={signOut} title={data.user.email}
          className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-800 px-2.5 py-1 text-xs capitalize text-slate-400 hover:text-slate-100">
          {data.user.role}
          <LogOut size={14} aria-label="Sign out" />
        </button>
      )}
      </div>
    </header>
  );
}
