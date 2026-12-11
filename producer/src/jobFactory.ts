import { JobPayload, Priority } from '@jobstream/shared';

export const JOB_TYPES = [
    'email-send',
    'sms-send',
    'report-gen',
    'image-resize',
    'data-export',
    'invoice-gen',
    'notification-push',
] as const;

/**
 * Simulated processing time per priority, in ms. Urgent work is short,
 * background work is long. The dashboard shows these same ranges.
 */
export const PROCESSING_TIME_MS: Record<Priority, readonly [min: number, max: number]> = {
    HIGH: [2000, 4500],
    MEDIUM: [3800, 8000],
    LOW: [7000, 12000],
};

/** Inclusive random integer in [min, max]. */
export const randomBetween = (min: number, max: number): number =>
    min + Math.floor(Math.random() * (max - min + 1));

const pick = <T>(items: readonly T[]): T => items[randomBetween(0, items.length - 1)];

export const createJob = (priority: Priority): JobPayload => {
    const [minMs, maxMs] = PROCESSING_TIME_MS[priority];
    return {
        priority,
        timeToProcess: randomBetween(minMs, maxMs),
        jobType: pick(JOB_TYPES),
        data: {
            userId: randomBetween(1000, 9999),
            retries: 0,
            createdAt: Date.now(),
        },
    };
};

export const createJobs = (priority: Priority, count: number): JobPayload[] =>
    Array.from({ length: count }, () => createJob(priority));
