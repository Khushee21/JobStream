import { JobPayload, RedisQueue, WorkerEvent } from '@jobstream/shared';

const queue = new RedisQueue();
const workerId = `worker-${process.pid}`;

const emit = (msg: WorkerEvent) => process.send?.(msg);

// process.send is asynchronous: exit only once the message has been handed to the parent,
// otherwise the last event (worker:idle / worker:error) can be lost.
const emitAndExit = (msg: WorkerEvent, code: number) => {
    if (process.send) {
        process.send(msg, () => process.exit(code));
    } else {
        process.exit(code);
    }
};

const processJob = async (job: JobPayload) => {
    await new Promise((r) => setTimeout(r, job.timeToProcess));
};

const startWorker = async () => {
    console.log(`[${workerId}] Started`);

    try {
        while (true) {
            const job = await queue.pop();

            if (!job) {
                console.log(`[${workerId}] No jobs left. Exiting...`);

                emitAndExit({ event: 'worker:idle', workerId }, 0);
                return;
            }

            console.log(`[${workerId}] Picked job → type: ${job.jobType} | priority: ${job.priority}`);

            emit({
                event: 'job:started',
                job,
                workerId,
            });

            await processJob(job);

            console.log(`[${workerId}] Completed job → type: ${job.jobType}`);

            emit({
                event: 'job:completed',
                job,
                workerId,
            });
        }
    } catch (err) {
        console.error(`[${workerId}] Error:`, err);

        emitAndExit({ event: 'worker:error', workerId, error: String(err) }, 1);
    }
};

startWorker();