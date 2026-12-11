interface Props {
  completed: number;
  processing: number;
  queued: number;
  running: boolean;
  allDone: boolean;
}

export function RunProgress({ completed, processing, queued, running, allDone }: Props) {
  const total = completed + processing + queued;
  const pct = (n: number) => (total === 0 ? 0 : (n / total) * 100);
  const donePct = Math.round(pct(completed));

  const status = running
    ? { label: "Running", cls: "bg-accent/10 text-accent ring-accent/25" }
    : allDone && total > 0
      ? { label: "Complete", cls: "bg-ok/10 text-ok ring-ok/25" }
      : { label: "Idle", cls: "bg-surface-2 text-muted ring-line" };

  const message =
    total === 0
      ? "No jobs yet. Populate the queues to begin."
      : running || allDone || completed > 0
        ? `${completed} of ${total} jobs complete`
        : `${queued} jobs waiting. Start the workers to process them.`;

  return (
    <section className="rounded-2xl border border-line bg-surface p-5 shadow-sm" aria-label="Run progress">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${status.cls}`}>{status.label}</span>
          <span className="text-sm text-muted">{message}</span>
        </div>
        {total > 0 && <span className="font-mono text-sm tabular-nums text-fg">{donePct}%</span>}
      </div>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={donePct}>
        <div className="bg-ok transition-all duration-500" style={{ width: `${pct(completed)}%` }} />
        <div className="animate-pulse bg-accent transition-all duration-500" style={{ width: `${pct(processing)}%` }} />
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
        <Legend dot="bg-ok" label="Completed" value={completed} />
        <Legend dot="bg-accent" label="Processing" value={processing} />
        <Legend dot="bg-faint" label="Queued" value={queued} />
      </div>
    </section>
  );
}

function Legend({ dot, label, value }: { dot: string; label: string; value: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-sm ${dot}`} />
      {label}
      <span className="font-mono tabular-nums text-fg">{value}</span>
    </span>
  );
}
