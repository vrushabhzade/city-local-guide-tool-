import { RedisClientType } from 'redis';
import { getRedisClient } from '../../config/redis';

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  prefix?: string;
}

// In-memory cache fallback
class MemoryCache {
  private cache = new Map<string, { value: any; expires: number }>();

  async setEx(key: string, ttl: number, value: string): Promise<void> {
    const expires = Date.now() + (ttl * 1000);
    this.cache.set(key, { value, expires });
  }

  async get(key: string): Promise<string | null> {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expires) {
      this.cache.delete(key);
      return null;
    }
    
    return item.value;
  }

  async del(keys: string | string[]): Promise<void> {
    const keyArray = Array.isArray(keys) ? keys : [keys];
    keyArray.forEach(key => this.cache.delete(key));
  }

  async exists(key: string): Promise<number> {
    const item = this.cache.get(key);
    if (!item) return 0;
    
    if (Date.now() > item.expires) {
      this.cache.delete(key);
      return 0;
    }
    
    return 1;
  }

  async mGet(keys: string[]): Promise<(string | null)[]> {
    return keys.map(key => {
      const item = this.cache.get(key);
      if (!item) return null;
      
      if (Date.now() > item.expires) {
        this.cache.delete(key);
        return null;
      }
      
      return item.value;
    });
  }

  async keys(pattern: string): Promise<string[]> {
    const regex = new RegExp(pattern.replace('*', '.*'));
    return Array.from(this.cache.keys()).filter(key => regex.test(key));
  }

  multi() {
    return {
      setEx: (key: string, ttl: number, value: string) => this.setEx(key, ttl, value),
      exec: async () => {}
    };
  }

  async info(): Promise<string> {
    return `used_memory_human:${this.cache.size}KB\nkeys=${this.cache.size}`;
  }
}

export class CacheService {
  private client: RedisClientType | MemoryCache;
  private defaultTTL = 3600; // 1 hour default

  constructor() {
    try {
      this.client = getRedisClient();
    } catch (error) {
      console.warn('⚠️ Redis not available, using in-memory cache fallback');
      this.client = new MemoryCache();
    }
  }

  /**
   * Generate cache key with optional prefix
   */
  private generateKey(key: string, prefix?: string): string {
    return prefix ? `${prefix}:${key}` : key;
  }

  /**
   * Set a value in cache with optional TTL
   */
  async set(key: string, value: any, options: CacheOptions = {}): Promise<void> {
    try {
      const cacheKey = this.generateKey(key, options.prefix);
      const serializedValue = JSON.stringify(value);
      const ttl = options.ttl || this.defaultTTL;

      await this.client.setEx(cacheKey, ttl, serializedValue);
    } catch (error) {
      console.error('Cache set error:', error);
      // Don't throw error to prevent cache failures from breaking the app
    }
  }

  /**
   * Get a value from cache
   */
  async get<T>(key: string, prefix?: string): Promise<T | null> {
    try {
      const cacheKey = this.generateKey(key, prefix);
      const value = await this.client.get(cacheKey);
      
      if (!value) {
        return null;
      }

      return JSON.parse(value) as T;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  /**
   * Delete a value from cache
   */
  async delete(key: string, prefix?: string): Promise<void> {
    try {
      const cacheKey = this.generateKey(key, prefix);
      await this.client.del(cacheKey);
    } catch (error) {
      console.error('Cache delete error:', error);
    }
  }

  /**
   * Check if a key exists in cache
   */
  async exists(key: string, prefix?: string): Promise<boolean> {
    try {
      const cacheKey = this.generateKey(key, prefix);
      const result = await this.client.exists(cacheKey);
      return result === 1;
    } catch (error) {
      console.error('Cache exists error:', error);
      return false;
    }
  }

  /**
   * Get multiple values from cache
   */
  async getMultiple<T>(keys: string[], prefix?: string): Promise<(T | null)[]> {
    try {
      const cacheKeys = keys.map(key => this.generateKey(key, prefix));
      const values = await this.client.mGet(cacheKeys);
      
      return values.map(value => {
        if (!value) return null;
        try {
          return JSON.parse(value) as T;
        } catch {
          return null;
        }
      });
    } catch (error) {
      console.error('Cache getMultiple error:', error);
      return keys.map(() => null);
    }
  }

  /**
   * Set multiple values in cache
   */
  async setMultiple(items: Array<{ key: string; value: any; ttl?: number }>, prefix?: string): Promise<void> {
    try {
      const pipeline = this.client.multi();
      
      for (const item of items) {
        const cacheKey = this.generateKey(item.key, prefix);
        const serializedValue = JSON.stringify(item.value);
        const ttl = item.ttl || this.defaultTTL;
        
        pipeline.setEx(cacheKey, ttl, serializedValue);
      }
      
      await pipeline.exec();
    } catch (error) {
      console.error('Cache setMultiple error:', error);
    }
  }

  /**
   * Clear all keys with a specific prefix
   */
  async clearByPrefix(prefix: string): Promise<void> {
    try {
      const keys = await this.client.keys(`${prefix}:*`);
      if (keys.length > 0) {
        await this.client.del(keys);
      }
    } catch (error) {
      console.error('Cache clearByPrefix error:', error);
    }
  }

  /**
   * Get cache statistics
   */
  async getStats(): Promise<{ totalKeys: number; memoryUsage: string }> {
    try {
      const info = await this.client.info('memory');
      const keyspace = await this.client.info('keyspace');
      
      // Parse total keys from keyspace info
      const keyspaceMatch = keyspace.match(/keys=(\d+)/);
      const totalKeys = keyspaceMatch ? parseInt(keyspaceMatch[1]) : 0;
      
      // Parse memory usage
      const memoryMatch = info.match(/used_memory_human:([^\r\n]+)/);
      const memoryUsage = memoryMatch ? memoryMatch[1] : 'Unknown';
      
      return { totalKeys, memoryUsage };
    } catch (error) {
      console.error('Cache getStats error:', error);
      return { totalKeys: 0, memoryUsage: 'Unknown' };
    }
  }
}

// Singleton instance
let cacheServiceInstance: CacheService | null = null;

export const getCacheService = (): CacheService => {
  if (!cacheServiceInstance) {
    cacheServiceInstance = new CacheService();
  }
  return cacheServiceInstance;
};