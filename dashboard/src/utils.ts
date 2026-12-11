export const formatTime = (ts: number) => {
  const d = new Date(ts);
  return [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, "0")).join(":");
};

export const formatDuration = (ms: number) => `${(ms / 1000).toFixed(1)}s`;

export const shortenWorker = (id: string) => id.replace("worker-", "w-");
