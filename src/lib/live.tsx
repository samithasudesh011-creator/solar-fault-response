"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Incident, IncidentEvent, Panel } from "@/lib/mock";

type Data = { panels: Panel[]; incidents: Incident[]; events: IncidentEvent[] };
type Live = { data: Data | null; error: string | null };

const LiveContext = createContext<Live>({ data: null, error: null });

export const useLive = () => useContext(LiveContext);

export function LiveProvider({ children }: { children: React.ReactNode }) {
  const [live, setLive] = useState<Live>({ data: null, error: null });

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    const load = async () => {
      try {
        const res = await fetch("/api/state", { cache: "no-store", signal: AbortSignal.timeout(15000) });
        if (!res.ok) throw new Error();
        const data: Data = await res.json();
        if (!stopped) setLive({ data, error: null });
      } catch {
        // පරණ data තියාගෙන error එක පෙන්නනවා
        if (!stopped) setLive((prev) => ({ data: prev.data, error: "Could not load data. Retrying." }));
      }
      if (!stopped) timer = setTimeout(load, 3000);
    };

    load();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, []);

  return <LiveContext.Provider value={live}>{children}</LiveContext.Provider>;
}
