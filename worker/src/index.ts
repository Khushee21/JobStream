import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

import { Server, Socket } from 'socket.io';
import { createServer } from 'http';
import InitWorkers from './InitWorkers';
import { RedisQueue } from '@jobstream/shared';

const app = express();
app.use(cors());
app.use(express.json());

const server = createServer(app);

const io = new Server(server, {
    cors: { origin: '*' },
});

app.get('/queue-lengths', async (_req, res) => {
    try {
        res.json(await new RedisQueue().lengths());
    } catch (err) {
        res.status(500).json({ error: String(err) });
    }
});

io.on('connection', (socket: Socket) => {
    console.log('Worker Client Connected:', socket.id);

    socket.on('message', async (data) => {
        const { type } = data;

        switch (type) {
            case 'start-working':
                if (InitWorkers(io)) {
                    send(socket, 'start-working-response', 'Workers Started');
                } else {
                    send(socket, 'start-working-rejected', 'Workers are already running');
                }
                break;

            default:
                break;
        }
    });
});

const send = (socket: Socket, type: string, message: string) => {
    socket.emit('message', { type, message });
};

const PORT = Number(process.env.PORT ?? 3001);
server.listen(PORT, () => {
    console.log(`Worker server running on port ${PORT}`);
});