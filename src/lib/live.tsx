"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { User } from "@/lib/auth";
import type { Incident, IncidentEvent, Panel } from "@/lib/mock";
import { generateReadings, type Mode, type Reading } from "@/lib/simulator";

type Data = { panels: Panel[]; incidents: Incident[]; events: IncidentEvent[]; user: User };
type State = { data: Data | null; error: string | null; history: { t: number; kw: number }[] };
type Live = State & { mode: Mode | null; setMode: (mode: Mode | null) => void; sendError: string | null; lastReading: number | null };

const LiveContext = createContext<Live>({
  data: null,
  error: null,
  history: [],
  mode: null,
  setMode: () => {},
  sendError: null,
  lastReading: null,
});

export const useLive = () => useContext(LiveContext);

export function LiveProvider({ children }: { children: React.ReactNode }) {
  const [live, setLive] = useState<State>({ data: null, error: null, history: [] });
  // The simulator lives here so it keeps running across pages
  const [mode, setMode] = useState<Mode | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [lastReading, setLastReading] = useState<number | null>(null);

  const signedOut = usePathname() === "/login"; // No polling on the sign-in page

  useEffect(() => {
    if (signedOut) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    const load = async () => {
      try {
        const res = await fetch("/api/state", { cache: "no-store", signal: AbortSignal.timeout(15000) });
        if (res.status === 401) {
          window.location.assign("/login");
          return;
        }
        if (!res.ok) throw new Error();
        const data: Data = await res.json();
        const kw = data.panels.reduce((sum, p) => sum + Number(p.watts), 0) / 1000;
        if (!stopped) setLive((prev) => ({ data, error: null, history: [...prev.history.slice(-199), { t: Date.now(), kw }] }));
      } catch {
        // Keep the old data and show the error
        if (!stopped) setLive((prev) => ({ ...prev, error: "Could not load data. Retrying." }));
      }
      if (!stopped) timer = setTimeout(load, 3000);
    };

    load();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [signedOut]);

  useEffect(() => {
    const onRepaired = () => setMode((m) => (m ? "normal" : m));
    window.addEventListener("panel-repaired", onRepaired);
    return () => window.removeEventListener("panel-repaired", onRepaired);
  }, []);

  useEffect(() => {
    if (!mode) return;
    let tick = 0;
    let busy = false;

    const send = async () => {
      const readings: Reading[] = generateReadings(mode, tick++);
      if (busy) return; // The previous request is still running
      busy = true;
      try {
        const res = await fetch("/api/readings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ readings }),
        });
        const body = await res.json().catch(() => null);
        setSendError(res.ok ? null : (body?.error ?? "Could not send readings"));
        if (res.ok) setLastReading(Date.now());
      } catch {
        setSendError("Could not send readings");
      } finally {
        busy = false;
      }
    };

    const first = setTimeout(send, 0);
    const timer = setInterval(send, 3000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [mode]);

  return <LiveContext.Provider value={{ ...live, mode, setMode, sendError, lastReading }}>{children}</LiveContext.Provider>;
}
