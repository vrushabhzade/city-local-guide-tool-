import { createClient, RedisClientType } from 'redis';
import { config } from './environment';

let redisClient: RedisClientType | null = null;
let isRedisConnected = false;
let connectionAttempted = false;

export const connectRedis = async (): Promise<RedisClientType | null> => {
  if (connectionAttempted) {
    return redisClient;
  }
  
  connectionAttempted = true;
  
  try {
    const redisUrl = config.REDIS_URL || 'redis://localhost:6379';
    
    redisClient = createClient({
      url: redisUrl,
      socket: {
        connectTimeout: 5000,
        reconnectStrategy: false // Disable automatic reconnection
      }
    });

    redisClient.on('error', (err) => {
      if (!isRedisConnected) {
        console.warn('⚠️ Redis not available, using in-memory cache fallback');
        isRedisConnected = false;
      }
    });

    redisClient.on('connect', () => {
      console.log('✅ Connected to Redis');
      isRedisConnected = true;
    });

    redisClient.on('disconnect', () => {
      console.warn('⚠️ Disconnected from Redis');
      isRedisConnected = false;
    });

    await redisClient.connect();
    return redisClient;
  } catch (error) {
    console.warn('⚠️ Redis not available, using in-memory cache fallback');
    isRedisConnected = false;
    redisClient = null;
    return null;
  }
};

export const getRedisClient = (): RedisClientType => {
  if (!redisClient || !isRedisConnected) {
    throw new Error('Redis client not available');
  }
  return redisClient;
};

export const isRedisAvailable = (): boolean => {
  return isRedisConnected && redisClient !== null;
};

export const disconnectRedis = async (): Promise<void> => {
  try {
    if (redisClient && isRedisConnected) {
      await redisClient.quit();
      redisClient = null;
      isRedisConnected = false;
      console.log('✅ Disconnected from Redis');
    }
  } catch (error) {
    console.error('❌ Redis disconnection error:', error);
  }
};