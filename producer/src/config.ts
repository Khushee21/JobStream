import 'dotenv/config';

const toInt = (name: string, fallback: number, min: number, max: number): number => {
    const raw = process.env[name];
    if (raw === undefined || raw === '') return fallback;
    const value = Number(raw);
    if (!Number.isInteger(value) || value < min || value > max) {
        throw new Error(`${name} must be a whole number between ${min} and ${max} (got "${raw}")`);
    }
    return value;
};

/** Settings read once at startup. Redis credentials are read by RedisQueue itself. */
export const config = {
    port: toInt('PORT', 3000, 1, 65535),
    /** How many jobs each priority queue receives per seed, picked at random in this range. */
    minJobsPerQueue: toInt('MIN_JOBS_PER_QUEUE', 5, 0, 1000),
    maxJobsPerQueue: toInt('MAX_JOBS_PER_QUEUE', 15, 0, 1000),
    corsOrigin: process.env.CORS_ORIGIN || '*',
};

if (config.minJobsPerQueue > config.maxJobsPerQueue) {
    throw new Error('MIN_JOBS_PER_QUEUE cannot be larger than MAX_JOBS_PER_QUEUE');
}
