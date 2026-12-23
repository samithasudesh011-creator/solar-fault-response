export type PanelStatus = "ok" | "fault";

export type Panel = {
  id: number;
  row_no: number;
  col_no: number;
  watts: number;
  status: PanelStatus;
};

export type Incident = {
  id: number;
  panel_id: number;
  cause: string | null;
  action: string | null;
  severity: "low" | "medium" | "high" | null;
  status: "pending" | "approved" | "rejected" | "resolved";
  created_at: string;
};

export type IncidentEvent = {
  id: number;
  incident_id: number;
  message: string;
  created_at: string;
};
