"use client";

import { useEffect, useState } from "react";
import { Clock, MapPin, Zap } from "lucide-react";
import { capacityKwp, SITE } from "@/lib/site";

function ago(time: number, now: number) {
  const s = Math.max(0, Math.round((now - time) / 1000));
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  return `${Math.floor(s / 60)} min ago`;
}

export default function SiteBar({ lastReading }: { lastReading: number | null }) {
  const [now, setNow] = useState(0);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-400">
      <h2 className="text-lg font-semibold text-slate-100">{SITE.name}</h2>
      <span className="flex items-center gap-1.5">
        <MapPin size={14} />
        {SITE.location}
      </span>
      <span className="flex items-center gap-1.5">
        <Zap size={14} />
        {capacityKwp.toFixed(2)} kWp, {SITE.panels} panels
      </span>
      <span className="flex items-center gap-1.5 sm:ml-auto">
        <Clock size={14} />
        {lastReading && now ? `Last reading: ${ago(lastReading, now)}` : "No readings this session"}
      </span>
    </div>
  );
}
