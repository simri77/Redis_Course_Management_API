import { createClient } from 'redis';

export const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
});

redisClient.on('error', (err) => console.error('[redis] Redis Client Error', err.message));

export async function connectRedis() {
    await redisClient.connect();
    console.log('[redis] Redis client connected');
}