import { useCallback, useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import toast from "react-hot-toast";
import type { Job, LogEntry, QueueLengths, WorkerState } from "../types";
import { config } from "../config";
import { shortenWorker } from "../utils";

const LOG_LIMIT = 50;
const POLL_MS = 2000;

/** Connects to the producer and worker servers and keeps the dashboard state in sync. */
export function useJobStream() {
  const workerSocketRef = useRef<Socket | null>(null);
  const producerSocketRef = useRef<Socket | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const logIdRef = useRef(0);

  const [producerConnected, setProducerConnected] = useState(false);
  const [workerConnected, setWorkerConnected] = useState(false);
  const [queueLengths, setQueueLengths] = useState<QueueLengths>({ high: 0, medium: 0, low: 0 });
  const [workers, setWorkers] = useState<Map<string, WorkerState>>(new Map());
  const [log, setLog] = useState<LogEntry[]>([]);
  const [completed, setCompleted] = useState(0);
  const [running, setRunning] = useState(false);
  const [allDone, setAllDone] = useState(false);
  const [populating, setPopulating] = useState(false);

  const fetchQueueLengths = useCallback(async () => {
    try {
      const res = await fetch(`${config.workerUrl}/queue-lengths`);
      if (res.ok) setQueueLengths(await res.json());
    } catch {
      // worker server not reachable yet
    }
  }, []);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const startPolling = useCallback(() => {
    stopPolling();
    pollRef.current = setInterval(fetchQueueLengths, POLL_MS);
  }, [fetchQueueLengths, stopPolling]);

  useEffect(() => {
    const workerSocket = io(config.workerUrl, { transports: ["websocket"] });
    const producerSocket = io(config.producerUrl, { transports: ["websocket"] });
    workerSocketRef.current = workerSocket;
    producerSocketRef.current = producerSocket;

    const pushLog = (entry: Omit<LogEntry, "id" | "time">) => {
      const id = ++logIdRef.current;
      setLog((prev) => [{ ...entry, id, time: Date.now() }, ...prev].slice(0, LOG_LIMIT));
    };

    const updateWorker = (workerId: string, patch: (w: WorkerState) => Partial<WorkerState>) => {
      setWorkers((prev) => {
        const next = new Map(prev);
        const existing = next.get(workerId) ?? {
          workerId,
          status: "waiting" as const,
          currentJob: null,
          startedAt: null,
          jobsDone: 0,
        };
        next.set(workerId, { ...existing, ...patch(existing) });
        return next;
      });
    };

    // Connection status
    producerSocket.on("connect", () => {
      setProducerConnected(true);
      fetchQueueLengths();
    });
    producerSocket.on("disconnect", () => setProducerConnected(false));
    producerSocket.on("connect_error", () => setProducerConnected(false));

    workerSocket.on("connect", () => {
      setWorkerConnected(true);
      fetchQueueLengths();
    });
    workerSocket.on("disconnect", () => setWorkerConnected(false));
    workerSocket.on("connect_error", () => setWorkerConnected(false));

    // Producer messages
    producerSocket.on("message", (data: { type: string; message: string }) => {
      if (data.type === "populate-data-response") {
        setPopulating(false);
        setAllDone(false);
        toast.success(data.message);
        fetchQueueLengths();
      }
      if (data.type === "populate-data-error") {
        setPopulating(false);
        toast.error(data.message);
      }
    });

    // Worker messages
    workerSocket.on("message", (data) => {
      if (data.type === "start-working-response") {
        toast.success(data.message);
        setRunning(true);
        setAllDone(false);
        setCompleted(0);
        setWorkers(new Map());
        setLog([]);
        startPolling();
      }

      if (data.type === "start-working-rejected") {
        toast.error(data.message);
      }

      if (data.event === "job:started") {
        const { job, workerId }: { job: Job; workerId: string } = data;
        updateWorker(workerId, () => ({ status: "busy", currentJob: job, startedAt: Date.now() }));
        pushLog({ event: "job:started", workerId, job });
      }

      if (data.event === "job:completed") {
        const { job, workerId }: { job: Job; workerId: string } = data;
        updateWorker(workerId, (w) => ({
          status: "waiting",
          currentJob: null,
          startedAt: null,
          jobsDone: w.jobsDone + 1,
        }));
        setCompleted((prev) => prev + 1);
        pushLog({ event: "job:completed", workerId, job });
      }

      if (data.event === "worker:idle") {
        const { workerId } = data;
        updateWorker(workerId, () => ({ status: "done", currentJob: null, startedAt: null }));
        pushLog({ event: "worker:idle", workerId });
      }

      if (data.event === "worker:error") {
        const { workerId } = data;
        updateWorker(workerId, () => ({ status: "error", currentJob: null, startedAt: null }));
        pushLog({ event: "worker:error", workerId });
        toast.error(`Worker ${shortenWorker(workerId)} crashed`);
      }

      if (data.type === "all-jobs-done") {
        setRunning(false);
        setAllDone(true);
        stopPolling();
        fetchQueueLengths();
        toast.success("All jobs processed");
      }
    });

    return () => {
      workerSocket.disconnect();
      producerSocket.disconnect();
      stopPolling();
    };
  }, [fetchQueueLengths, startPolling, stopPolling]);

  const populate = useCallback(() => {
    if (!producerSocketRef.current) return;
    setPopulating(true);
    producerSocketRef.current.emit("message", { type: "populate-data" });
  }, []);

  const startWorkers = useCallback(() => {
    workerSocketRef.current?.emit("message", { type: "start-working" });
  }, []);

  return {
    producerConnected,
    workerConnected,
    queueLengths,
    workers,
    log,
    completed,
    running,
    allDone,
    populating,
    populate,
    startWorkers,
  };
}
