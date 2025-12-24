import { 
  TrafficInfo, 
  TrafficLevel, 
  Location, 
  Route 
} from '../../../../shared/src/types/Traffic';

export interface TrafficAnalysisOptions {
  includeIncidents?: boolean;
  includePredictions?: boolean;
  timeWindow?: number; // hours
  updateInterval?: number; // minutes
}

export interface PeakHourPattern {
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  patterns: {
    start: string;
    end: string;
    level: TrafficLevel;
    description: string;
  }[];
}

export interface TrafficPrediction {
  timeSlot: string;
  predictedLevel: TrafficLevel;
  confidence: number; // 0-1
  factors: string[];
}

export class TrafficAnalyzer {
  // Note: API keys are defined for future integration with external services
  // private readonly GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;
  private readonly TRAFFIC_CACHE_TTL = 5 * 60 * 1000; // 5 minutes
  private trafficCache = new Map<string, { data: TrafficInfo; timestamp: number }>();

  // Peak hour patterns for Maharashtra cities
  private readonly PEAK_HOUR_PATTERNS: Record<string, PeakHourPattern[]> = {
    mumbai: [
      {
        dayOfWeek: 1, // Monday
        patterns: [
          { start: '08:00', end: '11:00', level: 'severe', description: 'Morning office rush' },
          { start: '18:00', end: '21:00', level: 'heavy', description: 'Evening office rush' },
          { start: '12:00', end: '14:00', level: 'moderate', description: 'Lunch hour traffic' }
        ]
      },
      {
        dayOfWeek: 6, // Saturday
        patterns: [
          { start: '10:00', end: '13:00', level: 'moderate', description: 'Weekend shopping traffic' },
          { start: '19:00', end: '22:00', level: 'moderate', description: 'Weekend entertainment traffic' }
        ]
      }
    ],
    pune: [
      {
        dayOfWeek: 1, // Monday
        patterns: [
          { start: '08:30', end: '10:30', level: 'heavy', description: 'IT sector morning rush' },
          { start: '18:30', end: '20:30', level: 'heavy', description: 'IT sector evening rush' },
          { start: '13:00', end: '14:00', level: 'moderate', description: 'Lunch break traffic' }
        ]
      }
    ],
    nagpur: [
      {
        dayOfWeek: 1, // Monday
        patterns: [
          { start: '09:00', end: '10:30', level: 'moderate', description: 'Government office hours' },
          { start: '17:30', end: '19:00', level: 'moderate', description: 'Evening rush' }
        ]
      }
    ]
  };

  /**
   * Get real-time traffic information for a route
   */
  async getTrafficInfo(
    route: Route,
    options: TrafficAnalysisOptions = {}
  ): Promise<TrafficInfo> {
    const cacheKey = this.generateCacheKey(route);
    const cached = this.trafficCache.get(cacheKey);

    // Return cached data if still valid
    if (cached && Date.now() - cached.timestamp < this.TRAFFIC_CACHE_TTL) {
      return cached.data;
    }

    // Fetch fresh traffic data
    const trafficInfo = await this.fetchTrafficData(route, options);
    
    // Cache the result
    this.trafficCache.set(cacheKey, {
      data: trafficInfo,
      timestamp: Date.now()
    });

    return trafficInfo;
  }

  /**
   * Analyze peak hour patterns for a specific location
   */
  getPeakHourPatterns(location: Location, dayOfWeek?: number): PeakHourPattern[] {
    const cityName = this.extractCityName(location.name);
    const patterns = this.PEAK_HOUR_PATTERNS[cityName.toLowerCase()] || [];

    if (dayOfWeek !== undefined) {
      return patterns.filter(pattern => pattern.dayOfWeek === dayOfWeek);
    }

    return patterns;
  }

  /**
   * Generate traffic predictions for the next 24 hours
   */
  generateTrafficPredictions(
    route: Route,
    currentTime: Date = new Date()
  ): TrafficPrediction[] {
    const predictions: TrafficPrediction[] = [];
    const startLocation = route.segments[0]?.start;

    if (!startLocation) {
      return predictions;
    }

    // Generate predictions for next 24 hours in 2-hour intervals
    for (let i = 0; i < 12; i++) {
      const predictionTime = new Date(currentTime.getTime() + i * 2 * 60 * 60 * 1000);
      const timeSlot = predictionTime.toTimeString().substring(0, 5);
      
      const prediction = this.predictTrafficLevel(startLocation, predictionTime);
      predictions.push({
        timeSlot,
        predictedLevel: prediction.level,
        confidence: prediction.confidence,
        factors: prediction.factors
      });
    }

    return predictions;
  }

  /**
   * Get current traffic incidents along a route
   */
  async getTrafficIncidents(route: Route): Promise<TrafficInfo['incidents']> {
    // In a real implementation, this would call Google Maps Traffic API
    // For now, we'll simulate some incidents based on route characteristics
    
    const incidents: TrafficInfo['incidents'] = [];
    
    // Simulate incidents based on route segments
    for (const segment of route.segments) {
      if (segment.trafficLevel === 'heavy' || segment.trafficLevel === 'severe') {
        // Higher chance of incidents in heavy traffic areas
        if (Math.random() < 0.3) {
          incidents.push({
            type: this.getRandomIncidentType(),
            location: segment.start,
            severity: this.getIncidentSeverity(segment.trafficLevel),
            description: this.generateIncidentDescription(segment),
            estimatedClearance: this.estimateClearanceTime()
          });
        }
      }

      // Weather-related incidents
      if (segment.roadCondition === 'poor' && Math.random() < 0.2) {
        incidents.push({
          type: 'weather',
          location: segment.start,
          severity: 'moderate',
          description: 'Poor road conditions due to weather',
          estimatedClearance: '2-4 hours'
        });
      }
    }

    return incidents;
  }

  /**
   * Calculate average speed for a route based on current traffic
   */
  calculateAverageSpeed(route: Route, currentTraffic: TrafficLevel): number {
    const speedMultipliers = {
      light: 1.0,
      moderate: 0.8,
      heavy: 0.6,
      severe: 0.4
    };

    const baseSpeed = 60; // km/h
    return baseSpeed * speedMultipliers[currentTraffic];
  }

  /**
   * Fetch traffic data from external APIs or simulate
   */
  private async fetchTrafficData(
    route: Route,
    options: TrafficAnalysisOptions
  ): Promise<TrafficInfo> {
    // In a real implementation, this would integrate with Google Maps Traffic API
    // For now, we'll simulate traffic data based on route characteristics
    
    const currentLevel = this.determineCurrentTrafficLevel(route);
    const peakHours = this.getCurrentPeakHours(route.segments[0]?.start);
    const incidents = options.includeIncidents ? await this.getTrafficIncidents(route) : [];
    const averageSpeed = this.calculateAverageSpeed(route, currentLevel);

    return {
      currentLevel,
      peakHours,
      averageSpeed,
      incidents,
      lastUpdated: new Date().toISOString()
    };
  }

  /**
   * Determine current traffic level based on route and time
   */
  private determineCurrentTrafficLevel(route: Route): TrafficLevel {
    const now = new Date();
    const currentHour = now.getHours();
    const dayOfWeek = now.getDay();
    
    // Check if current time falls within peak hours
    const startLocation = route.segments[0]?.start;
    if (startLocation) {
      const patterns = this.getPeakHourPatterns(startLocation, dayOfWeek);
      
      for (const pattern of patterns) {
        for (const peakHour of pattern.patterns) {
          const startHour = parseInt(peakHour.start.split(':')[0]);
          const endHour = parseInt(peakHour.end.split(':')[0]);
          
          if (currentHour >= startHour && currentHour <= endHour) {
            return peakHour.level;
          }
        }
      }
    }

    // Default traffic level based on time of day
    if (currentHour >= 8 && currentHour <= 10) return 'heavy';
    if (currentHour >= 17 && currentHour <= 19) return 'heavy';
    if (currentHour >= 12 && currentHour <= 14) return 'moderate';
    if (currentHour >= 20 && currentHour <= 22) return 'moderate';
    
    return 'light';
  }

  /**
   * Get current peak hours for a location
   */
  private getCurrentPeakHours(location?: Location): TrafficInfo['peakHours'] {
    if (!location) return [];

    const today = new Date().getDay();
    const patterns = this.getPeakHourPatterns(location, today);
    
    return patterns.flatMap(pattern => pattern.patterns);
  }

  /**
   * Predict traffic level for a specific time
   */
  private predictTrafficLevel(
    location: Location,
    time: Date
  ): { level: TrafficLevel; confidence: number; factors: string[] } {
    const hour = time.getHours();
    const dayOfWeek = time.getDay();
    const factors: string[] = [];
    
    // Get patterns for the day
    const patterns = this.getPeakHourPatterns(location, dayOfWeek);
    
    // Check if time falls within known peak hours
    for (const pattern of patterns) {
      for (const peakHour of pattern.patterns) {
        const startHour = parseInt(peakHour.start.split(':')[0]);
        const endHour = parseInt(peakHour.end.split(':')[0]);
        
        if (hour >= startHour && hour <= endHour) {
          factors.push(peakHour.description);
          return {
            level: peakHour.level,
            confidence: 0.8,
            factors
          };
        }
      }
    }

    // Predict based on general patterns
    let level: TrafficLevel = 'light';
    let confidence = 0.6;

    if (dayOfWeek >= 1 && dayOfWeek <= 5) { // Weekdays
      if (hour >= 8 && hour <= 10) {
        level = 'heavy';
        confidence = 0.7;
        factors.push('Morning rush hour');
      } else if (hour >= 17 && hour <= 19) {
        level = 'heavy';
        confidence = 0.7;
        factors.push('Evening rush hour');
      } else if (hour >= 12 && hour <= 14) {
        level = 'moderate';
        confidence = 0.6;
        factors.push('Lunch hour traffic');
      }
    } else { // Weekends
      if (hour >= 10 && hour <= 13) {
        level = 'moderate';
        confidence = 0.5;
        factors.push('Weekend shopping traffic');
      } else if (hour >= 19 && hour <= 22) {
        level = 'moderate';
        confidence = 0.5;
        factors.push('Weekend entertainment traffic');
      }
    }

    return { level, confidence, factors };
  }

  /**
   * Generate cache key for traffic data
   */
  private generateCacheKey(route: Route): string {
    const start = route.segments[0]?.start;
    const end = route.segments[route.segments.length - 1]?.end;
    return `traffic_${start?.coordinates.lat}_${start?.coordinates.lng}_${end?.coordinates.lat}_${end?.coordinates.lng}`;
  }

  /**
   * Extract city name from location
   */
  private extractCityName(locationName: string): string {
    // Simple extraction - in real implementation, this would be more sophisticated
    const cityKeywords = ['mumbai', 'pune', 'nagpur', 'nashik', 'aurangabad', 'solapur', 'kolhapur'];
    const lowerName = locationName.toLowerCase();
    
    for (const city of cityKeywords) {
      if (lowerName.includes(city)) {
        return city;
      }
    }
    
    return 'unknown';
  }

  /**
   * Get random incident type for simulation
   */
  private getRandomIncidentType(): 'accident' | 'construction' | 'weather' | 'event' {
    const types: ('accident' | 'construction' | 'weather' | 'event')[] = ['accident', 'construction', 'weather', 'event'];
    return types[Math.floor(Math.random() * types.length)];
  }

  /**
   * Get incident severity based on traffic level
   */
  private getIncidentSeverity(trafficLevel: TrafficLevel): 'minor' | 'moderate' | 'major' {
    switch (trafficLevel) {
      case 'severe':
        return 'major';
      case 'heavy':
        return 'moderate';
      default:
        return 'minor';
    }
  }

  /**
   * Generate incident description
   */
  private generateIncidentDescription(segment: any): string {
    const descriptions = [
      'Vehicle breakdown causing lane closure',
      'Minor accident cleared, residual delays',
      'Road construction work in progress',
      'Heavy rainfall affecting visibility',
      'Festival procession causing traffic diversion'
    ];
    
    return descriptions[Math.floor(Math.random() * descriptions.length)];
  }

  /**
   * Estimate clearance time for incidents
   */
  private estimateClearanceTime(): string {
    const times = ['15-30 minutes', '30-60 minutes', '1-2 hours', '2-4 hours'];
    return times[Math.floor(Math.random() * times.length)];
  }

  /**
   * Clear traffic cache (useful for testing or manual refresh)
   */
  clearCache(): void {
    this.trafficCache.clear();
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; oldestEntry: number | null } {
    const now = Date.now();
    let oldestEntry: number | null = null;

    for (const [, value] of this.trafficCache) {
      if (oldestEntry === null || value.timestamp < oldestEntry) {
        oldestEntry = value.timestamp;
      }
    }

    return {
      size: this.trafficCache.size,
      oldestEntry: oldestEntry ? now - oldestEntry : null
    };
  }
}