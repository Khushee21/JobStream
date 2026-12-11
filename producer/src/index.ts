import { config } from './config';
import { createServer } from 'http';
import express from 'express';
import cors from 'cors';
import { attachSocketServer } from './socket';
import { describeSeed, SeedInProgressError, seedQueues } from './seedQueues';

const app = express();
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

app.get('/health', (_req, res) => {
    res.json({ status: 'ok', uptimeSeconds: Math.round(process.uptime()) });
});

// Same action as the dashboard's "populate queues" button, for curl or scripts.
app.post('/seed', async (_req, res) => {
    try {
        const result = await seedQueues();
        res.status(201).json({ queued: result, message: describeSeed(result) });
    } catch (err) {
        const status = err instanceof SeedInProgressError ? 409 : 500;
        res.status(status).json({ error: err instanceof Error ? err.message : String(err) });
    }
});

const httpServer = createServer(app);
const io = attachSocketServer(httpServer);

httpServer.listen(config.port, () => {
    console.log(`[producer] Listening on http://localhost:${config.port}`);
});

const shutdown = (signal: string) => {
    console.log(`[producer] ${signal} received, shutting down`);
    io.close(() => process.exit(0));
    // Don't hang forever if a connection refuses to close.
    setTimeout(() => process.exit(1), 5000).unref();
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
