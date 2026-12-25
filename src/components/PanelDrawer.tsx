"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import IncidentList from "@/components/IncidentList";
import StatusBadge from "@/components/StatusBadge";
import { useLive } from "@/lib/live";
import type { Panel } from "@/lib/mock";

export default function PanelDrawer({ panel, onClose }: { panel: Panel; onClose: () => void }) {
  const { data } = useLive();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end bg-black/25" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Panel ${panel.id} details`}
        className="h-full w-full max-w-sm overflow-y-auto border-l border-slate-800 bg-slate-900 p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Panel {panel.id}</h2>
          <button onClick={onClose} aria-label="Close" className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-slate-800">
            <X size={18} />
          </button>
        </div>

        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-400">Status</dt>
            <dd><StatusBadge status={panel.status} /></dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-400">Output</dt>
            <dd className="tabular-nums">{panel.watts} W</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-400">Position</dt>
            <dd>Row {panel.row_no + 1}, column {panel.col_no + 1}</dd>
          </div>
        </dl>

        <h3 className="mb-3 mt-6 font-medium">Incidents</h3>
        <IncidentList incidents={(data?.incidents ?? []).filter((i) => i.panel_id === panel.id)} />
      </div>
    </div>,
    document.body,
  );
}
