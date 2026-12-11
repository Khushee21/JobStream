import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { config } from './config';
import { describeSeed, seedQueues } from './seedQueues';

// Wire format shared with the dashboard: everything travels on the "message" event.
interface ClientMessage {
    type: string;
}

interface ServerMessage {
    type: 'populate-data-response' | 'populate-data-error';
    message: string;
}

const reply = (socket: Socket, msg: ServerMessage) => socket.emit('message', msg);

const handlers: Record<string, (socket: Socket) => Promise<void>> = {
    'populate-data': async (socket) => {
        try {
            const result = await seedQueues();
            const summary = describeSeed(result);
            console.log(`[producer] ${summary}`);
            reply(socket, { type: 'populate-data-response', message: summary });
        } catch (err) {
            const reason = err instanceof Error ? err.message : String(err);
            console.error('[producer] Seeding failed:', reason);
            reply(socket, { type: 'populate-data-error', message: `Could not populate Redis: ${reason}` });
        }
    },
};

export const attachSocketServer = (httpServer: HttpServer): Server => {
    const io = new Server(httpServer, { cors: { origin: config.corsOrigin } });

    io.on('connection', (socket) => {
        console.log(`[producer] Dashboard connected (${socket.id})`);

        socket.on('message', (msg: ClientMessage | undefined) => {
            const handler = msg && handlers[msg.type];
            if (!handler) {
                console.warn('[producer] Ignoring unknown message:', msg);
                return;
            }
            void handler(socket);
        });

        socket.on('disconnect', (reason) => {
            console.log(`[producer] Dashboard disconnected (${socket.id}): ${reason}`);
        });
    });

    return io;
};
