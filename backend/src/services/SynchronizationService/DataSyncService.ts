import { getCacheService } from '../CacheService';
import { getTrafficDataCache } from '../CacheService/TrafficDataCache';

export interface SyncConfiguration {
  trafficUpdateInterval: number; // in milliseconds
  seasonalContentInterval: number; // in milliseconds
  festivalCalendarInterval: number; // in milliseconds
  enableRealTimeTraffic: boolean;
  enableSeasonalUpdates: boolean;
  enableFestivalSync: boolean;
}

export interface SyncStatus {
  lastTrafficUpdate: Date | null;
  lastSeasonalUpdate: Date | null;
  lastFestivalUpdate: Date | null;
  isTrafficSyncActive: boolean;
  isSeasonalSyncActive: boolean;
  isFestivalSyncActive: boolean;
  errors: string[];
}

export class DataSyncService {
  private cache = getCacheService();
  private trafficCache = getTrafficDataCache();
  
  private trafficSyncInterval: NodeJS.Timeout | null = null;
  private seasonalSyncInterval: NodeJS.Timeout | null = null;
  private festivalSyncInterval: NodeJS.Timeout | null = null;
  
  private syncStatus: SyncStatus = {
    lastTrafficUpdate: null,
    lastSeasonalUpdate: null,
    lastFestivalUpdate: null,
    isTrafficSyncActive: false,
    isSeasonalSyncActive: false,
    isFestivalSyncActive: false,
    errors: []
  };

  private config: SyncConfiguration = {
    trafficUpdateInterval: 5 * 60 * 1000, // 5 minutes
    seasonalContentInterval: 24 * 60 * 60 * 1000, // 24 hours
    festivalCalendarInterval: 12 * 60 * 60 * 1000, // 12 hours
    enableRealTimeTraffic: true,
    enableSeasonalUpdates: true,
    enableFestivalSync: true
  };

  constructor(config?: Partial<SyncConfiguration>) {
    if (config) {
      this.config = { ...this.config, ...config };
    }
  }

  /**
   * Start all synchronization processes
   */
  async startSynchronization(): Promise<void> {
    console.log('🔄 Starting data synchronization services...');

    try {
      if (this.config.enableRealTimeTraffic) {
        await this.startTrafficSync();
      }

      if (this.config.enableSeasonalUpdates) {
        await this.startSeasonalSync();
      }

      if (this.config.enableFestivalSync) {
        await this.startFestivalSync();
      }

      console.log('✅ Data synchronization services started successfully');
    } catch (error) {
      console.error('❌ Failed to start synchronization services:', error);
      this.syncStatus.errors.push(`Startup error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Stop all synchronization processes
   */
  async stopSynchronization(): Promise<void> {
    console.log('🛑 Stopping data synchronization services...');

    if (this.trafficSyncInterval) {
      clearInterval(this.trafficSyncInterval);
      this.trafficSyncInterval = null;
      this.syncStatus.isTrafficSyncActive = false;
    }

    if (this.seasonalSyncInterval) {
      clearInterval(this.seasonalSyncInterval);
      this.seasonalSyncInterval = null;
      this.syncStatus.isSeasonalSyncActive = false;
    }

    if (this.festivalSyncInterval) {
      clearInterval(this.festivalSyncInterval);
      this.festivalSyncInterval = null;
      this.syncStatus.isFestivalSyncActive = false;
    }

    console.log('✅ Data synchronization services stopped');
  }

  /**
   * Start real-time traffic data synchronization
   */
  private async startTrafficSync(): Promise<void> {
    console.log('🚦 Starting traffic data synchronization...');

    // Initial sync
    await this.syncTrafficData();

    // Set up periodic sync
    this.trafficSyncInterval = setInterval(async () => {
      await this.syncTrafficData();
    }, this.config.trafficUpdateInterval);

    this.syncStatus.isTrafficSyncActive = true;
    console.log(`✅ Traffic sync started (interval: ${this.config.trafficUpdateInterval / 1000}s)`);
  }

  /**
   * Start seasonal content synchronization
   */
  private async startSeasonalSync(): Promise<void> {
    console.log('🌱 Starting seasonal content synchronization...');

    // Initial sync
    await this.syncSeasonalContent();

    // Set up periodic sync
    this.seasonalSyncInterval = setInterval(async () => {
      await this.syncSeasonalContent();
    }, this.config.seasonalContentInterval);

    this.syncStatus.isSeasonalSyncActive = true;
    console.log(`✅ Seasonal sync started (interval: ${this.config.seasonalContentInterval / (1000 * 60 * 60)}h)`);
  }

  /**
   * Start festival calendar synchronization
   */
  private async startFestivalSync(): Promise<void> {
    console.log('🎉 Starting festival calendar synchronization...');

    // Initial sync
    await this.syncFestivalCalendar();

    // Set up periodic sync
    this.festivalSyncInterval = setInterval(async () => {
      await this.syncFestivalCalendar();
    }, this.config.festivalCalendarInterval);

    this.syncStatus.isFestivalSyncActive = true;
    console.log(`✅ Festival sync started (interval: ${this.config.festivalCalendarInterval / (1000 * 60 * 60)}h)`);
  }

  /**
   * Synchronize traffic data from external APIs
   */
  async syncTrafficData(): Promise<void> {
    try {
      console.log('🔄 Syncing traffic data...');

      // In a real implementation, this would fetch from Google Maps Traffic API
      // For now, we'll simulate the process and update cache TTL
      
      // Get popular routes from cache
      const popularRoutes = await this.trafficCache.getPopularRoutes();
      
      if (popularRoutes && popularRoutes.length > 0) {
        // Simulate updating traffic conditions for popular routes
        const updatedTrafficData = popularRoutes.map(route => ({
          routeId: route.id,
          currentTraffic: this.generateRandomTrafficLevel(),
          lastUpdated: new Date().toISOString(),
          incidents: this.generateRandomIncidents(),
          averageSpeed: this.generateRandomSpeed()
        }));

        // Update cache with fresh traffic data
        for (const trafficUpdate of updatedTrafficData) {
          await this.cache.set(
            `traffic:current:${trafficUpdate.routeId}`,
            trafficUpdate,
            { ttl: 300, prefix: 'sync' } // 5 minutes TTL for real-time data
          );
        }

        console.log(`✅ Updated traffic data for ${updatedTrafficData.length} routes`);
      }

      // Update sync status
      this.syncStatus.lastTrafficUpdate = new Date();
      
      // Clear old traffic cache entries
      await this.clearExpiredTrafficCache();

    } catch (error) {
      console.error('❌ Traffic sync error:', error);
      this.syncStatus.errors.push(`Traffic sync: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Synchronize seasonal content based on current date
   */
  async syncSeasonalContent(): Promise<void> {
    try {
      console.log('🔄 Syncing seasonal content...');

      const currentDate = new Date();
      const currentMonth = currentDate.getMonth() + 1; // 1-12
      const currentSeason = this.getCurrentSeason(currentMonth);

      // Update city information with seasonal data
      const seasonalUpdates = {
        bestVisitTime: this.getBestVisitTimeForSeason(currentSeason),
        weatherConditions: this.getSeasonalWeatherConditions(currentSeason),
        seasonalAttractions: this.getSeasonalAttractions(currentSeason),
        clothingRecommendations: this.getClothingRecommendations(currentSeason),
        healthTips: this.getSeasonalHealthTips(currentSeason)
      };

      // Cache seasonal content
      await this.cache.set(
        'seasonal:current',
        {
          season: currentSeason,
          month: currentMonth,
          updates: seasonalUpdates,
          lastUpdated: currentDate.toISOString()
        },
        { ttl: 24 * 60 * 60, prefix: 'sync' } // 24 hours TTL
      );

      // Update cultural content with seasonal festivals
      const seasonalFestivals = this.getSeasonalFestivals(currentMonth);
      await this.cache.set(
        'festivals:seasonal',
        seasonalFestivals,
        { ttl: 12 * 60 * 60, prefix: 'sync' } // 12 hours TTL
      );

      console.log(`✅ Updated seasonal content for ${currentSeason} season`);
      this.syncStatus.lastSeasonalUpdate = new Date();

    } catch (error) {
      console.error('❌ Seasonal sync error:', error);
      this.syncStatus.errors.push(`Seasonal sync: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Synchronize festival calendar with current and upcoming festivals
   */
  async syncFestivalCalendar(): Promise<void> {
    try {
      console.log('🔄 Syncing festival calendar...');

      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth() + 1;

      // Get festivals for current and next 3 months
      const upcomingFestivals = [];
      for (let i = 0; i < 3; i++) {
        const targetMonth = ((currentMonth + i - 1) % 12) + 1;
        const targetYear = currentMonth + i > 12 ? currentYear + 1 : currentYear;
        
        const monthlyFestivals = this.getFestivalsForMonth(targetMonth, targetYear);
        upcomingFestivals.push(...monthlyFestivals);
      }

      // Cache upcoming festivals
      await this.cache.set(
        'festivals:upcoming',
        {
          festivals: upcomingFestivals,
          lastUpdated: currentDate.toISOString(),
          validUntil: new Date(currentDate.getTime() + 12 * 60 * 60 * 1000).toISOString()
        },
        { ttl: 12 * 60 * 60, prefix: 'sync' } // 12 hours TTL
      );

      // Update regional festival variations
      const regionalVariations = this.getRegionalFestivalVariations();
      await this.cache.set(
        'festivals:regional',
        regionalVariations,
        { ttl: 24 * 60 * 60, prefix: 'sync' } // 24 hours TTL
      );

      // Cache festival-specific cultural content
      for (const festival of upcomingFestivals.slice(0, 5)) { // Top 5 upcoming festivals
        const festivalContent = this.getFestivalCulturalContent(festival);
        await this.cache.set(
          `festival:content:${festival.id}`,
          festivalContent,
          { ttl: 7 * 24 * 60 * 60, prefix: 'sync' } // 7 days TTL
        );
      }

      console.log(`✅ Updated festival calendar with ${upcomingFestivals.length} festivals`);
      this.syncStatus.lastFestivalUpdate = new Date();

    } catch (error) {
      console.error('❌ Festival sync error:', error);
      this.syncStatus.errors.push(`Festival sync: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Clear expired traffic cache entries
   */
  private async clearExpiredTrafficCache(): Promise<void> {
    try {
      // Clear traffic cache entries older than 1 hour
      await this.cache.clearByPrefix('sync:traffic:current');
      console.log('🧹 Cleared expired traffic cache entries');
    } catch (error) {
      console.error('❌ Error clearing expired traffic cache:', error);
    }
  }

  /**
   * Get current synchronization status
   */
  getSyncStatus(): SyncStatus {
    return { ...this.syncStatus };
  }

  /**
   * Update synchronization configuration
   */
  updateConfig(newConfig: Partial<SyncConfiguration>): void {
    this.config = { ...this.config, ...newConfig };
    console.log('🔧 Synchronization configuration updated');
  }

  /**
   * Force immediate synchronization of all data
   */
  async forceSyncAll(): Promise<void> {
    console.log('🔄 Force syncing all data...');
    
    await Promise.all([
      this.syncTrafficData(),
      this.syncSeasonalContent(),
      this.syncFestivalCalendar()
    ]);

    console.log('✅ Force sync completed');
  }

  /**
   * Helper methods for generating seasonal and festival data
   */
  private getCurrentSeason(month: number): string {
    if (month >= 3 && month <= 5) return 'summer';
    if (month >= 6 && month <= 9) return 'monsoon';
    if (month >= 10 && month <= 11) return 'post-monsoon';
    return 'winter';
  }

  private getBestVisitTimeForSeason(season: string): string {
    const recommendations = {
      summer: 'Early morning (6-9 AM) or evening (6-8 PM) to avoid heat',
      monsoon: 'Avoid outdoor activities during heavy rain. Best time: 10 AM - 4 PM',
      'post-monsoon': 'Excellent weather for sightseeing. Any time of day is suitable',
      winter: 'Perfect weather for all activities. 8 AM - 6 PM recommended'
    };
    return recommendations[season as keyof typeof recommendations] || recommendations.winter;
  }

  private getSeasonalWeatherConditions(season: string): any {
    const conditions = {
      summer: { temperature: '25-40°C', humidity: '60-80%', rainfall: 'Minimal' },
      monsoon: { temperature: '22-30°C', humidity: '80-95%', rainfall: 'Heavy' },
      'post-monsoon': { temperature: '20-28°C', humidity: '65-75%', rainfall: 'Light' },
      winter: { temperature: '15-25°C', humidity: '50-70%', rainfall: 'Rare' }
    };
    return conditions[season as keyof typeof conditions] || conditions.winter;
  }

  private getSeasonalAttractions(season: string): string[] {
    const attractions = {
      summer: ['Hill stations', 'Indoor museums', 'Air-conditioned malls', 'Early morning temples'],
      monsoon: ['Waterfalls', 'Monsoon festivals', 'Indoor cultural sites', 'Covered markets'],
      'post-monsoon': ['All outdoor attractions', 'Trekking spots', 'Gardens', 'Historical sites'],
      winter: ['All attractions', 'Outdoor festivals', 'Beach areas', 'Adventure activities']
    };
    return attractions[season as keyof typeof attractions] || attractions.winter;
  }

  private getClothingRecommendations(season: string): string[] {
    const clothing = {
      summer: ['Light cotton clothes', 'Sun hat', 'Sunglasses', 'Comfortable footwear'],
      monsoon: ['Waterproof clothing', 'Umbrella', 'Non-slip footwear', 'Quick-dry fabrics'],
      'post-monsoon': ['Light layers', 'Comfortable walking shoes', 'Light jacket for evenings'],
      winter: ['Warm layers', 'Light sweater', 'Comfortable shoes', 'Light scarf for mornings']
    };
    return clothing[season as keyof typeof clothing] || clothing.winter;
  }

  private getSeasonalHealthTips(season: string): string[] {
    const tips = {
      summer: ['Stay hydrated', 'Avoid midday sun', 'Use sunscreen', 'Eat light meals'],
      monsoon: ['Avoid street food', 'Carry hand sanitizer', 'Watch for waterlogging', 'Prevent mosquito bites'],
      'post-monsoon': ['Perfect weather for activities', 'Stay hydrated', 'Enjoy outdoor activities'],
      winter: ['Layer clothing', 'Stay warm in early mornings', 'Perfect time for sightseeing']
    };
    return tips[season as keyof typeof tips] || tips.winter;
  }

  private getSeasonalFestivals(month: number): any[] {
    // This would typically fetch from a database
    const festivals = [
      { month: 1, name: 'Makar Sankranti', type: 'harvest' },
      { month: 3, name: 'Holi', type: 'cultural' },
      { month: 8, name: 'Ganesh Chaturthi', type: 'religious' },
      { month: 10, name: 'Navratri', type: 'cultural' },
      { month: 11, name: 'Diwali', type: 'religious' }
    ];
    
    return festivals.filter(f => f.month === month);
  }

  private getFestivalsForMonth(month: number, year: number): any[] {
    // Simulate festival data - in real implementation, this would fetch from database
    const allFestivals = [
      { id: 'ganesh-chaturthi', name: 'Ganesh Chaturthi', month: 8, duration: 11, type: 'religious' },
      { id: 'navratri', name: 'Navratri', month: 10, duration: 9, type: 'cultural' },
      { id: 'diwali', name: 'Diwali', month: 11, duration: 5, type: 'religious' },
      { id: 'gudi-padwa', name: 'Gudi Padwa', month: 3, duration: 1, type: 'new-year' }
    ];

    return allFestivals.filter(f => f.month === month).map(f => ({
      ...f,
      year,
      startDate: new Date(year, f.month - 1, 1).toISOString(),
      endDate: new Date(year, f.month - 1, f.duration).toISOString()
    }));
  }

  private getRegionalFestivalVariations(): any {
    return {
      mumbai: ['Ganesh Chaturthi celebrations', 'Navratri dance festivals'],
      pune: ['Ganesh festival processions', 'Cultural programs'],
      nashik: ['Kumbh Mela (periodic)', 'Religious gatherings'],
      aurangabad: ['Ajanta-Ellora cultural festivals', 'Heritage celebrations']
    };
  }

  private getFestivalCulturalContent(festival: any): any {
    return {
      description: `Cultural significance of ${festival.name}`,
      traditions: [`Traditional practices during ${festival.name}`],
      etiquette: [`Respectful behavior during ${festival.name}`],
      participation: [`How visitors can participate in ${festival.name}`],
      locations: [`Best places to experience ${festival.name}`]
    };
  }

  private generateRandomTrafficLevel(): string {
    const levels = ['light', 'moderate', 'heavy'];
    return levels[Math.floor(Math.random() * levels.length)];
  }

  private generateRandomIncidents(): any[] {
    // Simulate random incidents
    if (Math.random() > 0.7) {
      return [{
        type: 'construction',
        location: 'Highway section',
        impact: 'minor',
        estimatedClearance: '30 minutes'
      }];
    }
    return [];
  }

  private generateRandomSpeed(): number {
    return Math.floor(Math.random() * 40) + 20; // 20-60 km/h
  }
}

// Singleton instance
let dataSyncServiceInstance: DataSyncService | null = null;

export const getDataSyncService = (config?: Partial<SyncConfiguration>): DataSyncService => {
  if (!dataSyncServiceInstance) {
    dataSyncServiceInstance = new DataSyncService(config);
  }
  return dataSyncServiceInstance;
};