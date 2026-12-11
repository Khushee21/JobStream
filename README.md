# JobStream

A priority job queue on Redis with a live dashboard.

| Package | What it does |
| --- | --- |
| `shared/` | Job types and `RedisQueue`: one Redis list per priority, popped HIGH → MEDIUM → LOW |
| `producer/` | Socket.IO + HTTP server (port 3000). On `populate-data` (or `POST /seed`) it pushes 5–15 random jobs onto each priority queue; `GET /health` for a liveness check |
| `worker/` | Socket.IO + HTTP server (port 3001). On `start-working` it forks `NUM_WORKERS` child processes that drain the queues, restarting crashed ones; serves `GET /queue-lengths` |
| `dashboard/` | React dashboard: buttons to populate the queues and start workers, live queue sizes, active jobs, workers and an event log |

Redis is [Upstash](https://upstash.com) via its REST API.

## Setup

Needs Node 20+.

```bash
npm install            # installs every workspace from the repo root
cp producer/.env.example producer/.env   # fill in REDIS_REST_URL / REDIS_REST_TOKEN
cp worker/.env.example worker/.env       # same Redis values; NUM_WORKERS optional
npm run build:shared   # producer and worker import the compiled shared package
```

## Run

In three terminals, from the repo root:

```bash
npm run dev:producer
npm run dev:worker
npm run dev:dashboard
```

Open the dashboard URL Vite prints, click **populate queues**, then **start workers**.

## Environment

| Variable | Used by | Default |
| --- | --- | --- |
| `REDIS_REST_URL`, `REDIS_REST_TOKEN` | producer, worker | required |
| `PORT` | producer / worker | 3000 / 3001 |
| `MIN_JOBS_PER_QUEUE`, `MAX_JOBS_PER_QUEUE` | producer (jobs added per queue per seed) | 5, 15 |
| `CORS_ORIGIN` | producer | `*` |
| `NUM_WORKERS` | worker | 3 |
| `MAX_RESTARTS` | worker (restarts per crashed worker) | 3 |
| `VITE_PRODUCER_URL`, `VITE_WORKER_URL` | dashboard | `http://localhost:3000`, `:3001` |
