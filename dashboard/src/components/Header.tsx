import { ConnectionPill } from "./Badges";

interface Props {
  producerConnected: boolean;
  workerConnected: boolean;
  running: boolean;
  populating: boolean;
  onPopulate: () => void;
  onStart: () => void;
}

export function Header({ producerConnected, workerConnected, running, populating, onPopulate, onStart }: Props) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-accent-fg shadow-sm">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3 3 7.5 12 12l9-4.5L12 3Z" />
            <path d="m3 12 9 4.5 9-4.5" />
            <path d="m3 16.5 9 4.5 9-4.5" />
          </svg>
        </div>
        <div>
          <h1 className="text-lg font-semibold tracking-tight">JobStream</h1>
          <p className="text-sm text-muted">Priority job queue monitor</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <ConnectionPill label="Producer" connected={producerConnected} />
        <ConnectionPill label="Worker" connected={workerConnected} />
        <div className="mx-1 hidden h-6 w-px bg-line sm:block" />
        <button
          type="button"
          onClick={onPopulate}
          disabled={!producerConnected || populating}
          className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3.5 py-2 text-sm font-medium shadow-sm transition hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          {populating ? "Populating…" : "Populate queues"}
        </button>
        <button
          type="button"
          onClick={onStart}
          disabled={!workerConnected || running}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-accent-fg shadow-sm transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
            <path d="M7 4.5v15a1 1 0 0 0 1.53.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5Z" />
          </svg>
          {running ? "Workers running…" : "Start workers"}
        </button>
      </div>
    </header>
  );
}
