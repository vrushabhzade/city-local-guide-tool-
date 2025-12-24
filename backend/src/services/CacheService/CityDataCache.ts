import { getCacheService, CacheService } from './CacheService';

export class CityDataCache {
  private cache: CacheService;
  private readonly prefix = 'city';
  private readonly ttl = 7200; // 2 hours for city data

  constructor() {
    this.cache = getCacheService();
  }

  /**
   * Cache city data by name
   */
  async setCityByName(cityName: string, cityData: any): Promise<void> {
    const key = `name:${cityName.toLowerCase()}`;
    await this.cache.set(key, cityData, { prefix: this.prefix, ttl: this.ttl });
  }

  /**
   * Get cached city data by name
   */
  async getCityByName(cityName: string): Promise<any | null> {
    const key = `name:${cityName.toLowerCase()}`;
    return await this.cache.get(key, this.prefix);
  }

  /**
   * Cache city search results
   */
  async setCitySearchResults(query: string, results: any[]): Promise<void> {
    const key = `search:${query.toLowerCase()}`;
    await this.cache.set(key, results, { prefix: this.prefix, ttl: this.ttl });
  }

  /**
   * Get cached city search results
   */
  async getCitySearchResults(query: string): Promise<any[] | null> {
    const key = `search:${query.toLowerCase()}`;
    return await this.cache.get(key, this.prefix);
  }

  /**
   * Cache city attractions
   */
  async setCityAttractions(cityName: string, attractions: any[]): Promise<void> {
    const key = `attractions:${cityName.toLowerCase()}`;
    await this.cache.set(key, attractions, { prefix: this.prefix, ttl: this.ttl });
  }

  /**
   * Get cached city attractions
   */
  async getCityAttractions(cityName: string): Promise<any[] | null> {
    const key = `attractions:${cityName.toLowerCase()}`;
    return await this.cache.get(key, this.prefix);
  }

  /**
   * Cache all cities list
   */
  async setAllCities(cities: any[]): Promise<void> {
    const key = 'all';
    await this.cache.set(key, cities, { prefix: this.prefix, ttl: this.ttl });
  }

  /**
   * Get cached all cities list
   */
  async getAllCities(): Promise<any[] | null> {
    const key = 'all';
    return await this.cache.get(key, this.prefix);
  }

  /**
   * Cache cities by tier
   */
  async setCitiesByTier(tier: number, cities: any[]): Promise<void> {
    const key = `tier:${tier}`;
    await this.cache.set(key, cities, { prefix: this.prefix, ttl: this.ttl });
  }

  /**
   * Get cached cities by tier
   */
  async getCitiesByTier(tier: number): Promise<any[] | null> {
    const key = `tier:${tier}`;
    return await this.cache.get(key, this.prefix);
  }

  /**
   * Invalidate city cache
   */
  async invalidateCityCache(cityName: string): Promise<void> {
    const keys = [
      `name:${cityName.toLowerCase()}`,
      `attractions:${cityName.toLowerCase()}`
    ];
    
    for (const key of keys) {
      await this.cache.delete(key, this.prefix);
    }
    
    // Also clear search results and tier caches as they might contain this city
    await this.cache.clearByPrefix(`${this.prefix}:search`);
    await this.cache.clearByPrefix(`${this.prefix}:tier`);
    await this.cache.delete('all', this.prefix);
  }

  /**
   * Clear all city cache
   */
  async clearAllCityCache(): Promise<void> {
    await this.cache.clearByPrefix(this.prefix);
  }
}

// Singleton instance
let cityDataCacheInstance: CityDataCache | null = null;

export const getCityDataCache = (): CityDataCache => {
  if (!cityDataCacheInstance) {
    cityDataCacheInstance = new CityDataCache();
  }
  return cityDataCacheInstance;
};