import type { Priority } from "../types";
import { PRIORITY_STYLES } from "../theme";

export function QueueCard({ priority, count, max }: { priority: Priority; count: number; max: number }) {
  const s = PRIORITY_STYLES[priority];
  const pct = max === 0 ? 0 : Math.round((count / max) * 100);

  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-sm font-medium">
          <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} />
          {s.label}
        </span>
        <span className="text-xs text-faint">{s.range}</span>
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="font-mono text-3xl font-semibold tabular-nums">{count}</span>
        <span className="text-sm text-muted">{count === 1 ? "job" : "jobs"}</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div className={`h-full rounded-full transition-all duration-500 ${s.bar}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
