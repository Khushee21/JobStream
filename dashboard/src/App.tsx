import { Toaster } from "react-hot-toast";
import { useJobStream } from "./hooks/useJobStream";
import { Header } from "./components/Header";
import { RunProgress } from "./components/RunProgress";
import { StatCard } from "./components/StatCard";
import { QueueCard } from "./components/QueueCard";
import { WorkerCard } from "./components/WorkerCard";
import { EventLog } from "./components/EventLog";

export default function App() {
  const s = useJobStream();

  const workers = [...s.workers.values()];
  const processing = workers.filter((w) => w.status === "busy").length;
  const alive = workers.filter((w) => w.status === "busy" || w.status === "waiting").length;
  const { high, medium, low } = s.queueLengths;
  const queued = high + medium + low;
  const maxQueue = Math.max(high, medium, low);

  return (
    <div className="min-h-screen bg-bg font-sans text-fg antialiased">
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "var(--surface)",
            color: "var(--fg)",
            border: "1px solid var(--line)",
            fontSize: "13px",
            borderRadius: "12px",
          },
        }}
      />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Header
          producerConnected={s.producerConnected}
          workerConnected={s.workerConnected}
          running={s.running}
          populating={s.populating}
          onPopulate={s.populate}
          onStart={s.startWorkers}
        />

        <RunProgress completed={s.completed} processing={processing} queued={queued} running={s.running} allDone={s.allDone} />

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Summary">
          <StatCard label="Queued" value={queued} hint="waiting in Redis" />
          <StatCard label="Processing" value={processing} hint="running right now" />
          <StatCard label="Completed" value={s.completed} hint="this run" />
          <StatCard label="Workers" value={workers.length === 0 ? "—" : `${alive}/${workers.length}`} hint="active / seen this run" />
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="min-w-0 space-y-6">
            <section aria-labelledby="queues-title">
              <SectionTitle id="queues-title" title="Queues" hint="Workers always take High before Medium before Low" />
              <div className="grid gap-3 sm:grid-cols-3">
                <QueueCard priority="HIGH" count={high} max={maxQueue} />
                <QueueCard priority="MEDIUM" count={medium} max={maxQueue} />
                <QueueCard priority="LOW" count={low} max={maxQueue} />
              </div>
            </section>

            <section aria-labelledby="workers-title">
              <SectionTitle id="workers-title" title="Workers" hint="One card per worker process" />
              {workers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-line px-4 py-12 text-center text-sm text-faint">
                  No workers yet. Press <span className="font-medium text-muted">Start workers</span> to launch the pool.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {workers.map((w) => (
                    <WorkerCard key={w.workerId} worker={w} />
                  ))}
                </div>
              )}
            </section>
          </div>

          <EventLog log={s.log} />
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ id, title, hint }: { id: string; title: string; hint: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <h2 id={id} className="text-sm font-semibold">
        {title}
      </h2>
      <span className="text-xs text-faint">{hint}</span>
    </div>
  );
}
