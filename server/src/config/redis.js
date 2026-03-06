const Redis = require('ioredis');

let redis = null;

const getRedisClient = () => {
  if (!redis) {
    try {
      redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
        maxRetriesPerRequest: 3,
        retryStrategy(times) {
          if (times > 3) {
            console.warn('⚠️ Redis unavailable, running without cache');
            return null;
          }
          return Math.min(times * 200, 2000);
        },
        lazyConnect: true,
      });

      redis.on('connect', () => console.log('✅ Redis connected'));
      redis.on('error', (err) => console.warn('⚠️ Redis error:', err.message));

      redis.connect().catch(() => {
        console.warn('⚠️ Redis not available, caching disabled');
        redis = null;
      });
    } catch (error) {
      console.warn('⚠️ Redis not available, caching disabled');
      redis = null;
    }
  }
  return redis;
};

const cacheGet = async (key) => {
  try {
    const client = getRedisClient();
    if (!client) return null;
    const data = await client.get(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

const cacheSet = async (key, data, ttl = 300) => {
  try {
    const client = getRedisClient();
    if (!client) return;
    await client.setex(key, ttl, JSON.stringify(data));
  } catch {
    // silently fail
  }
};

const cacheDel = async (pattern) => {
  try {
    const client = getRedisClient();
    if (!client) return;
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      await client.del(...keys);
    }
  } catch {
    // silently fail
  }
};

module.exports = { getRedisClient, cacheGet, cacheSet, cacheDel };
