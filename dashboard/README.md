# @jobstream/dashboard

React + Vite + Tailwind v4 dashboard for JobStream. It connects over Socket.IO to the
producer (to fill the queues) and the worker server (to start workers and stream job
events), and polls `GET /queue-lengths` on the worker server.

Copy `.env.example` to `.env` to point it at other hosts:

```
VITE_PRODUCER_URL=http://localhost:3000
VITE_WORKER_URL=http://localhost:3001
```

From the repo root: `npm run dev:dashboard`. See the root README for the full setup.
