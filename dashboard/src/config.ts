// Set VITE_WORKER_URL / VITE_PRODUCER_URL in dashboard/.env to override.
export const config = {
  workerUrl: import.meta.env.VITE_WORKER_URL ?? "http://localhost:3001",
  producerUrl: import.meta.env.VITE_PRODUCER_URL ?? "http://localhost:3000",
};
