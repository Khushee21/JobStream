import { PRIORITIES, Priority, RedisQueue } from '@jobstream/shared';
import { config } from './config';
import { createJobs, randomBetween } from './jobFactory';

export type SeedResult = Record<Priority, number>;

let queue: RedisQueue | null = null;
// Created on first use, so the server still starts (and can report the error) when Redis isn't configured.
const getQueue = () => (queue ??= new RedisQueue());

let seeding = false;

export class SeedInProgressError extends Error {
    constructor() {
        super('A seed is already running');
    }
}

/** Adds a random batch of jobs to every priority queue and reports how many went to each. */
export const seedQueues = async (): Promise<SeedResult> => {
    if (seeding) throw new SeedInProgressError();
    seeding = true;

    try {
        const redis = getQueue();
        const result = {} as SeedResult;

        await Promise.all(
            PRIORITIES.map(async (priority) => {
                const count = randomBetween(config.minJobsPerQueue, config.maxJobsPerQueue);
                await redis.pushMany(priority, createJobs(priority, count));
                result[priority] = count;
            }),
        );

        return result;
    } finally {
        seeding = false;
    }
};

export const describeSeed = (result: SeedResult): string => {
    const total = PRIORITIES.reduce((sum, p) => sum + result[p], 0);
    return `Queued ${total} jobs (${result.HIGH} high, ${result.MEDIUM} medium, ${result.LOW} low)`;
};
