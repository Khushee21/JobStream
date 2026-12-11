export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';

export const PRIORITIES: readonly Priority[] = ['HIGH', 'MEDIUM', 'LOW'];

export interface JobPayload {
    priority: Priority;
    /** Simulated processing time in milliseconds. */
    timeToProcess: number;
    jobType: string;
    data: {
        userId: number;
        retries: number;
        createdAt: number;
    };
}

/** Messages a forked worker process sends to its parent. */
export type WorkerEvent =
    | { event: 'job:started' | 'job:completed'; job: JobPayload; workerId: string }
    | { event: 'worker:idle'; workerId: string }
    | { event: 'worker:error'; workerId: string; error: string };

export interface QueueLengths {
    high: number;
    medium: number;
    low: number;
}
