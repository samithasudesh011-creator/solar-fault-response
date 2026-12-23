export type PanelStatus = "ok" | "fault";

export type Panel = {
  id: number;
  row_no: number;
  col_no: number;
  watts: number;
  status: PanelStatus;
};

export const mockPanels: Panel[] = Array.from({ length: 24 }, (_, i) => ({
  id: i + 1,
  row_no: Math.floor(i / 6),
  col_no: i % 6,
  watts: 296 + ((i * 7) % 15),
  status: "ok" as PanelStatus,
}));

export type Incident = {
  id: number;
  panel_id: number;
  cause: string;
  action: string;
  severity: "low" | "medium" | "high";
  status: "pending" | "approved" | "rejected" | "resolved";
  created: string;
};

export const mockIncidents: Incident[] = [];
