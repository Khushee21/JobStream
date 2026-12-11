import type { Priority, WorkerStatus } from "../types";
import { PRIORITY_STYLES, WORKER_STATUS_STYLES } from "../theme";

export function PriorityBadge({ priority }: { priority: Priority }) {
  const s = PRIORITY_STYLES[priority];
  return (
    <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-medium ring-1 ring-inset ${s.chip}`}>
      {s.label}
    </span>
  );
}

export function WorkerStatusLabel({ status }: { status: WorkerStatus }) {
  const s = WORKER_STATUS_STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${s.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

export function ConnectionPill({ label, connected }: { label: string; connected: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-muted"
      title={connected ? `${label} server connected` : `${label} server not reachable`}
    >
      <span className="relative flex h-2 w-2">
        {connected && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-60" />}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${connected ? "bg-ok" : "bg-err"}`} />
      </span>
      {label}
      <span className={connected ? "text-fg" : "text-err"}>{connected ? "online" : "offline"}</span>
    </span>
  );
}
