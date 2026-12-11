import { Redis } from '@upstash/redis';
import { JobPayload, PRIORITIES, Priority, QueueLengths } from './types';

const keyFor = (priority: Priority) => `queue:${priority.toLowerCase()}`;

/**
 * One Redis list per priority. Jobs are pushed on the left and popped from
 * the right (FIFO within a priority), and pop() always drains HIGH before
 * MEDIUM before LOW.
 */
export class RedisQueue {
    private redis: Redis;

    constructor() {
        const url = process.env.REDIS_REST_URL;
        const token = process.env.REDIS_REST_TOKEN;
        if (!url || !token) {
            throw new Error('REDIS_REST_URL and REDIS_REST_TOKEN must be set (see .env.example)');
        }
        this.redis = new Redis({ url, token });
    }

    async push(job: JobPayload): Promise<void> {
        // The Upstash client serialises objects to JSON and parses them back on read.
        await this.redis.lpush(keyFor(job.priority), job);
    }

    /** Pushes several jobs of the same priority in one Redis call. */
    async pushMany(priority: Priority, jobs: JobPayload[]): Promise<void> {
        if (jobs.length === 0) return;
        if (jobs.some((job) => job.priority !== priority)) {
            throw new Error(`pushMany(${priority}) got a job with a different priority`);
        }
        await this.redis.lpush(keyFor(priority), ...jobs);
    }

    async pop(): Promise<JobPayload | null> {
        for (const priority of PRIORITIES) {
            const job = await this.redis.rpop<JobPayload>(keyFor(priority));
            if (job) return job;
        }
        return null;
    }

    async lengths(): Promise<QueueLengths> {
        const [high, medium, low] = await Promise.all(
            PRIORITIES.map((p) => this.redis.llen(keyFor(p))),
        );
        return { high, medium, low };
    }
}
