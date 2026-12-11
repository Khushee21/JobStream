export type Priority = "HIGH" | "MEDIUM" | "LOW";

export interface Job {
  priority: Priority;
  timeToProcess: number;
  jobType: string;
  data: {
    userId: number;
    retries: number;
    createdAt: number;
  };
}

/**
 * busy: running a job · waiting: between jobs · done: exited because the queues are empty ·
 * error: crashed (the server starts a replacement with a new id)
 */
export type WorkerStatus = "busy" | "waiting" | "done" | "error";

export interface WorkerState {
  workerId: string;
  status: WorkerStatus;
  currentJob: Job | null;
  /** When the dashboard saw the current job start; drives the progress bar. */
  startedAt: number | null;
  jobsDone: number;
}

export interface LogEntry {
  id: number;
  time: number;
  event: "job:started" | "job:completed" | "worker:idle" | "worker:error";
  workerId: string;
  job?: Job;
}

export interface QueueLengths {
  high: number;
  medium: number;
  low: number;
}
