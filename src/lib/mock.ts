export type PanelStatus = "ok" | "fault";

export type Panel = {
  id: number;
  row_no: number;
  col_no: number;
  watts: number;
  status: PanelStatus;
};

export const mockPanels: Panel[] = Array.from({ length: 24 }, (_, i) => {
  const id = i + 1;
  const fault = id === 9;
  return {
    id,
    row_no: Math.floor(i / 6),
    col_no: i % 6,
    watts: fault ? 41 : 296 + ((i * 7) % 15),
    status: fault ? "fault" : "ok",
  };
});

export const mockPending = 1;

export type Incident = {
  id: number;
  panel_id: number;
  cause: string;
  action: string;
  severity: "low" | "medium" | "high";
  status: "pending" | "approved" | "rejected" | "resolved";
  created: string;
};

export const mockIncidents: Incident[] = [
  {
    id: 1,
    panel_id: 9,
    cause: "Possible disconnected or failed panel (sample text).",
    action: "Inspect connectors and wiring.",
    severity: "high",
    status: "pending",
    created: "Today, 10:42",
  },
];
