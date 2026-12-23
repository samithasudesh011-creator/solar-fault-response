export type Mode = "normal" | "shade" | "dust" | "dead" | "cloud";

export type Reading = { panel_id: number; watts: number };

export const PANEL_COUNT = 24;

const base = (id: number) => 296 + (((id - 1) * 7) % 15);

function factor(mode: Mode, id: number, tick: number) {
  if (mode === "cloud") return 0.2;
  if (mode === "shade" && [13, 14, 15].includes(id)) return 0.45;
  if (mode === "dust" && id === 20) return Math.max(0.5, 1 - tick * 0.05);
  if (mode === "dead" && id === 9) return 0;
  return 1;
}

export function generateReadings(mode: Mode, tick: number): Reading[] {
  return Array.from({ length: PANEL_COUNT }, (_, i) => {
    const id = i + 1;
    const noise = Math.random() * 6 - 3;
    const watts = Math.max(0, (base(id) + noise) * factor(mode, id, tick));
    return { panel_id: id, watts: Math.round(watts * 10) / 10 };
  });
}
