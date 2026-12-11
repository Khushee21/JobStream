import type { Priority, WorkerStatus } from "./types";

// Full class strings (not built from parts) so Tailwind can find them.
export const PRIORITY_STYLES: Record<Priority, { label: string; dot: string; bar: string; chip: string; range: string }> = {
  HIGH: {
    label: "High",
    dot: "bg-high",
    bar: "bg-high",
    chip: "bg-high/10 text-high ring-high/25",
    range: "2–4.5s per job",
  },
  MEDIUM: {
    label: "Medium",
    dot: "bg-medium",
    bar: "bg-medium",
    chip: "bg-medium/10 text-medium ring-medium/25",
    range: "3.8–8s per job",
  },
  LOW: {
    label: "Low",
    dot: "bg-low",
    bar: "bg-low",
    chip: "bg-low/10 text-low ring-low/25",
    range: "7–12s per job",
  },
};

export const WORKER_STATUS_STYLES: Record<WorkerStatus, { label: string; dot: string; text: string }> = {
  busy: { label: "Processing", dot: "bg-accent animate-pulse", text: "text-accent" },
  waiting: { label: "Picking next job", dot: "bg-faint", text: "text-muted" },
  done: { label: "Finished", dot: "bg-ok", text: "text-ok" },
  error: { label: "Crashed", dot: "bg-err", text: "text-err" },
};
