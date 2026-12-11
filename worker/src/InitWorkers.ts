import { fork } from 'child_process';
import path from 'path';
import { Server } from 'socket.io';
import { WorkerEvent } from '@jobstream/shared';

const NUM_WORKERS = Number(process.env.NUM_WORKERS ?? 3);
// How many times one worker slot may be restarted after crashing before it is given up.
const MAX_RESTARTS = Number(process.env.MAX_RESTARTS ?? 3);
// Compiled worker entry. Filename case matters on Linux.
const WORKER_SCRIPT = path.join(__dirname, 'Worker.js');

let running = false;

/**
 * Starts the worker pool. Returns false (and does nothing) if a pool is
 * already running, so a second "start" click cannot double the workers.
 */
const InitWorkers = (io: Server): boolean => {
    if (running) return false;
    running = true;

    let finishedSlots = 0;

    const slotFinished = () => {
        finishedSlots++;
        if (finishedSlots === NUM_WORKERS) {
            running = false;
            console.log('All workers finished processing');
            io.emit('message', {
                type: 'all-jobs-done',
                message: 'All jobs processed successfully',
            });
        }
    };

    // Each slot keeps one worker alive until the queues are empty, restarting it on a crash.
    const spawn = (slot: number, restarts: number) => {
        const worker = fork(WORKER_SCRIPT);

        worker.on('message', (msg: WorkerEvent) => {
            console.log('Worker message:', msg);
            io.emit('message', msg);
        });

        worker.on('exit', (code) => {
            if (code === 0) {
                console.log(`Worker ${worker.pid} exited normally`);
                slotFinished();
            } else if (restarts < MAX_RESTARTS) {
                console.log(`Worker ${worker.pid} crashed (code ${code}). Restarting...`);
                spawn(slot, restarts + 1);
            } else {
                console.log(`Worker slot ${slot} crashed ${restarts + 1} times. Giving up on it.`);
                slotFinished();
            }
        });
    };

    console.log(`Starting ${NUM_WORKERS} workers...`);
    for (let i = 0; i < NUM_WORKERS; i++) spawn(i, 0);

    return true;
};

export default InitWorkers;
