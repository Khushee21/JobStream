import type { LogEntry } from "../types";
import { PriorityBadge } from "./Badges";
import { formatTime, shortenWorker } from "../utils";

const EVENT_STYLES: Record<LogEntry["event"], { dot: string; verb: string }> = {
  "job:started": { dot: "bg-accent", verb: "started" },
  "job:completed": { dot: "bg-ok", verb: "completed" },
  "worker:idle": { dot: "bg-faint", verb: "finished, no jobs left" },
  "worker:error": { dot: "bg-err", verb: "crashed" },
};

export function EventLog({ log }: { log: LogEntry[] }) {
  return (
    <section className="flex flex-col rounded-2xl border border-line bg-surface shadow-sm lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)]">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 className="text-sm font-semibold">Event log</h2>
        <span className="text-xs text-faint">latest {log.length}</span>
      </div>

      {log.length === 0 ? (
        <p className="px-4 py-12 text-center text-sm text-faint">Events appear here once workers start.</p>
      ) : (
        <ol className="max-h-[480px] overflow-y-auto px-4 py-2 lg:max-h-none">
          {log.map((entry) => {
            const s = EVENT_STYLES[entry.event];
            return (
              <li key={entry.id} className="relative flex gap-3 py-2 pl-4">
                {/* timeline rail + dot */}
                <span className="absolute top-0 bottom-0 left-[3px] w-px bg-line" aria-hidden="true" />
                <span className={`absolute top-[17px] left-0 h-[7px] w-[7px] rounded-full ring-2 ring-surface ${s.dot}`} aria-hidden="true" />
                <p className="min-w-0 flex-1 text-sm leading-6">
                  <span className="font-mono font-medium">{shortenWorker(entry.workerId)}</span>{" "}
                  <span className="text-muted">{s.verb}</span>{" "}
                  {entry.job && (
                    <>
                      <span className="mr-1.5 font-medium">{entry.job.jobType}</span>
                      <PriorityBadge priority={entry.job.priority} />
                    </>
                  )}
                </p>
                <time className="shrink-0 pt-1 font-mono text-xs text-faint tabular-nums">{formatTime(entry.time)}</time>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
