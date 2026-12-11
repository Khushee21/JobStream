import type { WorkerState } from "../types";
import { PriorityBadge, WorkerStatusLabel } from "./Badges";
import { formatDuration, shortenWorker } from "../utils";

export function WorkerCard({ worker }: { worker: WorkerState }) {
  const { currentJob, startedAt, status } = worker;
  const faded = status === "done" || status === "error";

  return (
    <div className={`flex flex-col rounded-2xl border bg-surface p-4 shadow-sm transition ${status === "error" ? "border-err/40" : "border-line"} ${faded ? "opacity-75" : ""}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-sm font-medium">{shortenWorker(worker.workerId)}</span>
        <WorkerStatusLabel status={status} />
      </div>

      <div className="mt-3 min-h-[68px] rounded-xl bg-surface-2 p-3">
        {currentJob && startedAt ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-medium">{currentJob.jobType}</span>
              <PriorityBadge priority={currentJob.priority} />
            </div>
            <div className="mt-1 flex justify-between text-xs text-muted">
              <span>user {currentJob.data.userId}</span>
              <span className="font-mono tabular-nums">{formatDuration(currentJob.timeToProcess)}</span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
              {/* key restarts the animation for each new job */}
              <div
                key={startedAt}
                className="job-progress h-full rounded-full bg-accent"
                style={{ animationDuration: `${currentJob.timeToProcess}ms` }}
              />
            </div>
          </>
        ) : (
          <p className="text-sm text-faint">
            {status === "done" && "Queues empty, worker exited."}
            {status === "error" && "Crashed. A replacement is started automatically."}
            {status === "waiting" && "Waiting for the next job…"}
          </p>
        )}
      </div>

      <div className="mt-3 text-xs text-muted">
        <span className="font-mono tabular-nums text-fg">{worker.jobsDone}</span> {worker.jobsDone === 1 ? "job" : "jobs"} done
      </div>
    </div>
  );
}
