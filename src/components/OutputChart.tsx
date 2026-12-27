"use client";

import { useState } from "react";

export type Point = { t: number; kw: number };

const time = (t: number) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

export default function OutputChart({ points, capacity }: { points: Point[]; capacity: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const top = Math.ceil(capacity / 2) * 2;
  const ticks = Array.from({ length: top / 2 + 1 }, (_, i) => top - i * 2);
  const first = points[0]?.t ?? 0;
  const span = Math.max(1, (points[points.length - 1]?.t ?? 1) - first);
  const x = (p: Point) => ((p.t - first) / span) * 100;
  const y = (p: Point) => 100 - (Math.min(p.kw, top) / top) * 100;
  const active = hover === null ? undefined : points[hover];

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const at = ((e.clientX - box.left) / box.width) * 100;
    let best = 0;
    points.forEach((p, i) => {
      if (Math.abs(x(p) - at) < Math.abs(x(points[best]) - at)) best = i;
    });
    setHover(best);
  };

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold">Array output (kW)</h2>
        <span className="text-xs text-slate-400">This browser session</span>
      </div>

      {points.length < 2 ? (
        <p className="mt-3 text-sm text-slate-400">Collecting data...</p>
      ) : (
        <div className="mt-3 flex gap-2">
          <div className="flex h-40 flex-col justify-between text-right text-[11px] leading-none text-slate-400">
            {ticks.map((t) => (
              <span key={t} className="num">{t}</span>
            ))}
          </div>
          <div className="min-w-0 flex-1">
            <div className="relative h-40 touch-none" onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)}>
              {ticks.map((t) => (
                <div key={t} className="absolute inset-x-0 border-t border-slate-800" style={{ top: `${100 - (t / top) * 100}%` }} />
              ))}
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible text-amber-400" role="img"
                aria-label={`Array output, latest ${points[points.length - 1].kw.toFixed(2)} kW`}>
                <polyline points={points.map((p) => `${x(p)},${y(p)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </svg>
              {active && (
                <>
                  <div className="absolute inset-y-0 border-l border-slate-500" style={{ left: `${x(active)}%` }} />
                  <div className="absolute top-1 whitespace-nowrap rounded-md border border-slate-800 bg-slate-950 px-2 py-1 text-xs"
                    style={{ left: `${x(active)}%`, transform: `translateX(-${x(active)}%)` }}>
                    <span className="num font-semibold">{active.kw.toFixed(2)} kW</span>
                    <span className="ml-2 text-slate-400">{time(active.t)}</span>
                  </div>
                </>
              )}
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-slate-400">
              <span className="num">{time(first)}</span>
              <span className="num">{time(points[points.length - 1].t)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
