import Redis from "ioredis";

const globalForRedis = globalThis as unknown as { redis?: Redis };

function createClient(): Redis {
  const url = process.env.REDIS_URL;
  if (!url) {
    throw new Error("REDIS_URL is not set. Rate limiting requires Redis — see .env.example / docker-compose.yml.");
  }
  return new Redis(url, {
    // Don't let a Redis outage take down the whole app on connect — retry
    // with backoff, and callers of rateLimit() handle a Redis error as
    // "fail open" rather than crashing the request (see lib/rateLimit.ts).
    maxRetriesPerRequest: 2,
    retryStrategy: (times) => Math.min(times * 200, 2000),
  });
}

function getRedis(): Redis {
  if (!globalForRedis.redis) {
    globalForRedis.redis = createClient();
  }
  return globalForRedis.redis;
}

// Lazy proxy: importing this module does NOT instantiate the Redis client,
// so `next build` page-data collection does not require REDIS_URL to be set.
// The client is created on first property access at request time.
export const redis = new Proxy({} as Redis, {
  get(_target, prop) {
    const client = getRedis();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});