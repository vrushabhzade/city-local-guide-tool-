import { getCacheService, CacheService } from './CacheService';

export interface TrafficCacheEntry {
  origin: string;
  destination: string;
  routes: any[];
  trafficConditions: any;
  safetyAssessment: any;
  weatherImpact?: any;
  estimatedCosts?: any;
  timestamp: number;
  expiresAt: number;
}

export class TrafficDataCache {
  private cache: CacheService;
  private readonly prefix = 'traffic';
  private readonly shortTTL = 300; // 5 minutes for real-time traffic
  private readonly mediumTTL = 1800; // 30 minutes for route data
  private readonly longTTL = 3600; // 1 hour for safety assessments

  constructor() {
    this.cache = getCacheService();
  }

  /**
   * Generate route cache key
   */
  private generateRouteKey(origin: string, destination: string, options?: any): string {
    const optionsHash = options ? Buffer.from(JSON.stringify(options)).toString('base64') : '';
    return `route:${Buffer.from(origin.toLowerCase()).toString('base64')}:${Buffer.from(destination.toLowerCase()).toString('base64')}:${optionsHash}`;
  }

  /**
   * Cache traffic data for a route
   */
  async setTrafficData(
    origin: string,
    destination: string,
    trafficData: any,
    options?: any
  ): Promise<void> {
    const key = this.generateRouteKey(origin, destination, options);
    
    const cacheEntry: TrafficCacheEntry = {
      origin,
      destination,
      routes: trafficData.routes || [],
      trafficConditions: trafficData.trafficConditions || {},
      safetyAssessment: trafficData.safetyAssessment || {},
      weatherImpact: trafficData.weatherImpact,
      estimatedCosts: trafficData.estimatedCosts,
      timestamp: Date.now(),
      expiresAt: Date.now() + (this.shortTTL * 1000)
    };

    await this.cache.set(key, cacheEntry, { prefix: this.prefix, ttl: this.shortTTL });
  }

  /**
   * Get cached traffic data
   */
  async getTrafficData(
    origin: string,
    destination: string,
    options?: any
  ): Promise<TrafficCacheEntry | null> {
    const key = this.generateRouteKey(origin, destination, options);
    const cached = await this.cache.get<TrafficCacheEntry>(key, this.prefix);
    
    // Check if data is still fresh (within 5 minutes for traffic)
    if (cached && Date.now() < cached.expiresAt) {
      return cached;
    }
    
    return null;
  }

  /**
   * Cache route calculations (longer TTL as routes don't change often)
   */
  async setRouteCalculation(
    origin: string,
    destination: string,
    routes: any[],
    routeType: 'fastest' | 'safest' | 'scenic' = 'fastest'
  ): Promise<void> {
    const key = `calculation:${routeType}:${Buffer.from(origin.toLowerCase()).toString('base64')}:${Buffer.from(destination.toLowerCase()).toString('base64')}`;
    
    const data = {
      origin,
      destination,
      routes,
      routeType,
      timestamp: Date.now()
    };

    await this.cache.set(key, data, { prefix: this.prefix, ttl: this.mediumTTL });
  }

  /**
   * Get cached route calculation
   */
  async getRouteCalculation(
    origin: string,
    destination: string,
    routeType: 'fastest' | 'safest' | 'scenic' = 'fastest'
  ): Promise<any | null> {
    const key = `calculation:${routeType}:${Buffer.from(origin.toLowerCase()).toString('base64')}:${Buffer.from(destination.toLowerCase()).toString('base64')}`;
    return await this.cache.get(key, this.prefix);
  }

  /**
   * Cache safety assessment (longer TTL as safety conditions change slowly)
   */
  async setSafetyAssessment(
    routeId: string,
    safetyData: any
  ): Promise<void> {
    const key = `safety:${routeId}`;
    
    const data = {
      routeId,
      safetyData,
      timestamp: Date.now()
    };

    await this.cache.set(key, data, { prefix: this.prefix, ttl: this.longTTL });
  }

  /**
   * Get cached safety assessment
   */
  async getSafetyAssessment(routeId: string): Promise<any | null> {
    const key = `safety:${routeId}`;
    return await this.cache.get(key, this.prefix);
  }

  /**
   * Cache peak hour patterns
   */
  async setPeakHourPatterns(routeId: string, patterns: any): Promise<void> {
    const key = `patterns:${routeId}`;
    await this.cache.set(key, patterns, { prefix: this.prefix, ttl: this.longTTL });
  }

  /**
   * Get cached peak hour patterns
   */
  async getPeakHourPatterns(routeId: string): Promise<any | null> {
    const key = `patterns:${routeId}`;
    return await this.cache.get(key, this.prefix);
  }

  /**
   * Cache weather impact data
   */
  async setWeatherImpact(
    location: string,
    weatherData: any
  ): Promise<void> {
    const key = `weather:${Buffer.from(location.toLowerCase()).toString('base64')}`;
    
    const data = {
      location,
      weatherData,
      timestamp: Date.now()
    };

    await this.cache.set(key, data, { prefix: this.prefix, ttl: this.mediumTTL });
  }

  /**
   * Get cached weather impact
   */
  async getWeatherImpact(location: string): Promise<any | null> {
    const key = `weather:${Buffer.from(location.toLowerCase()).toString('base64')}`;
    return await this.cache.get(key, this.prefix);
  }

  /**
   * Cache popular routes
   */
  async setPopularRoutes(routes: any[]): Promise<void> {
    const key = 'popular';
    await this.cache.set(key, routes, { prefix: this.prefix, ttl: this.longTTL });
  }

  /**
   * Get cached popular routes
   */
  async getPopularRoutes(): Promise<any[] | null> {
    const key = 'popular';
    return await this.cache.get(key, this.prefix);
  }

  /**
   * Batch cache multiple traffic data entries
   */
  async setMultipleTrafficData(entries: Array<{
    origin: string;
    destination: string;
    trafficData: any;
    options?: any;
  }>): Promise<void> {
    const items = entries.map(entry => ({
      key: this.generateRouteKey(entry.origin, entry.destination, entry.options),
      value: {
        origin: entry.origin,
        destination: entry.destination,
        routes: entry.trafficData.routes || [],
        trafficConditions: entry.trafficData.trafficConditions || {},
        safetyAssessment: entry.trafficData.safetyAssessment || {},
        weatherImpact: entry.trafficData.weatherImpact,
        estimatedCosts: entry.trafficData.estimatedCosts,
        timestamp: Date.now(),
        expiresAt: Date.now() + (this.shortTTL * 1000)
      } as TrafficCacheEntry,
      ttl: this.shortTTL
    }));

    await this.cache.setMultiple(items, this.prefix);
  }

  /**
   * Clear expired traffic data
   */
  async clearExpiredTrafficData(): Promise<void> {
    // This would typically be handled by Redis TTL, but we can implement
    // a cleanup method for manual cache management
    console.log('🧹 Clearing expired traffic data...');
  }

  /**
   * Clear all traffic cache
   */
  async clearAllTrafficCache(): Promise<void> {
    await this.cache.clearByPrefix(this.prefix);
  }

  /**
   * Get cache statistics for traffic data
   */
  async getTrafficCacheStats(): Promise<{
    totalRoutes: number;
    recentQueries: number;
    cacheHitRate: number;
  }> {
    // This would require implementing hit/miss tracking
    // For now, return basic stats
    return {
      totalRoutes: 0,
      recentQueries: 0,
      cacheHitRate: 0
    };
  }
}

// Singleton instance
let trafficDataCacheInstance: TrafficDataCache | null = null;

export const getTrafficDataCache = (): TrafficDataCache => {
  if (!trafficDataCacheInstance) {
    trafficDataCacheInstance = new TrafficDataCache();
  }
  return trafficDataCacheInstance;
};