import { 
  JourneyPlan, 
  Location, 
  TransportMode, 
  RouteType 
} from '../../../../shared/src/types/Traffic';
import { RouteCalculator, RouteCalculationOptions } from './RouteCalculator';
import { TrafficAnalyzer, TrafficAnalysisOptions } from './TrafficAnalyzer';
import { SafetyAssessor, SafetyAssessmentOptions } from './SafetyAssessor';
import { WeatherIntegrator } from './WeatherIntegrator';
import { getTrafficDataCache } from '../CacheService';

export interface JourneyPlanningOptions {
  transportMode: TransportMode;
  routeTypes?: RouteType[];
  departureTime?: Date;
  maxAlternatives?: number;
  avoidTolls?: boolean;
  avoidHighways?: boolean;
  weatherConditions?: 'clear' | 'rain' | 'fog' | 'storm';
  driverExperience?: 'novice' | 'experienced' | 'expert';
  includeTrafficAnalysis?: boolean;
  includeSafetyAssessment?: boolean;
  includeWeatherImpact?: boolean;
}

/**
 * Main Traffic Estimator Service that coordinates all traffic-related functionality
 */
export class TrafficEstimatorService {
  private routeCalculator: RouteCalculator;
  private trafficAnalyzer: TrafficAnalyzer;
  private safetyAssessor: SafetyAssessor;
  private weatherIntegrator: WeatherIntegrator;
  private cache = getTrafficDataCache();

  constructor() {
    this.routeCalculator = new RouteCalculator();
    this.trafficAnalyzer = new TrafficAnalyzer();
    this.safetyAssessor = new SafetyAssessor();
    this.weatherIntegrator = new WeatherIntegrator();
  }

  /**
   * Create a comprehensive journey plan with all available information
   */
  async createJourneyPlan(
    origin: Location,
    destination: Location,
    options: JourneyPlanningOptions
  ): Promise<JourneyPlan> {
    const departureTime = options.departureTime || new Date();
    
    // Check cache first
    const cached = await this.cache.getTrafficData(origin.name, destination.name, options);
    
    if (cached && Date.now() < cached.expiresAt) {
      // Build complete journey plan from cached data
      const cachedJourneyPlan: JourneyPlan = {
        origin,
        destination,
        transportMode: options.transportMode,
        routes: cached.routes || [],
        trafficConditions: cached.trafficConditions || {},
        safetyAssessment: cached.safetyAssessment || {},
        weatherImpact: cached.weatherImpact,
        estimatedCosts: cached.estimatedCosts || {},
        recommendations: [],
        bestDepartureTime: departureTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        alternativeOptions: [],
        createdAt: new Date().toISOString(),
        validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      };
      
      return cachedJourneyPlan;
    }

    // Calculate routes
    const routeOptions: RouteCalculationOptions = {
      transportMode: options.transportMode,
      routeTypes: options.routeTypes || ['fastest', 'safest'],
      maxAlternatives: options.maxAlternatives,
      avoidTolls: options.avoidTolls,
      avoidHighways: options.avoidHighways,
      departureTime
    };

    const routeResult = await this.routeCalculator.calculateRoutes(origin, destination, routeOptions);
    const primaryRoute = routeResult.primaryRoute;

    // Analyze traffic conditions
    let trafficConditions;
    if (options.includeTrafficAnalysis !== false) {
      const trafficOptions: TrafficAnalysisOptions = {
        includeIncidents: true,
        includePredictions: true,
        timeWindow: 24
      };
      trafficConditions = await this.trafficAnalyzer.getTrafficInfo(primaryRoute, trafficOptions);
    } else {
      // Provide minimal traffic info
      trafficConditions = {
        currentLevel: 'moderate' as const,
        peakHours: [],
        averageSpeed: 50,
        incidents: [],
        lastUpdated: new Date().toISOString()
      };
    }

    // Assess safety
    let safetyAssessment;
    if (options.includeSafetyAssessment !== false) {
      const safetyOptions: SafetyAssessmentOptions = {
        timeOfDay: this.getTimeOfDay(departureTime),
        weatherConditions: options.weatherConditions,
        vehicleType: options.transportMode === 'car' || options.transportMode === 'bike' ? options.transportMode : 'car',
        driverExperience: options.driverExperience
      };
      safetyAssessment = await this.safetyAssessor.assessRouteSafety(primaryRoute, safetyOptions);
    } else {
      // Provide minimal safety info
      safetyAssessment = {
        overall: 7,
        factors: {
          roadCondition: 7,
          trafficDiscipline: 7,
          visibility: 8,
          emergencyServices: 7,
          crimeRate: 7,
          accidentHistory: 7
        },
        riskFactors: [],
        safetyTips: ['Drive safely and follow traffic rules'],
        emergencyContacts: [
          { service: 'Police', number: '100', coverage: 'Statewide' },
          { service: 'Medical Emergency', number: '108', coverage: 'Statewide' }
        ]
      };
    }

    // Assess weather impact
    let weatherImpact;
    if (options.includeWeatherImpact !== false) {
      weatherImpact = await this.weatherIntegrator.assessWeatherImpact(primaryRoute, departureTime);
    } else {
      // Provide minimal weather info
      weatherImpact = {
        currentWeather: {
          condition: 'clear',
          temperature: 25,
          humidity: 60,
          visibility: 10,
          windSpeed: 10
        },
        impact: 'minimal' as const,
        recommendations: ['Check weather conditions before departure'],
        warnings: [],
        alternativeTimings: []
      };
    }

    // Generate comprehensive recommendations
    const recommendations = await this.generateComprehensiveRecommendations(
      primaryRoute,
      trafficConditions,
      safetyAssessment,
      weatherImpact,
      options
    );

    // Determine best departure time
    const bestDepartureTime = this.determineBestDepartureTime(
      trafficConditions,
      weatherImpact,
      departureTime
    );

    // Generate alternative transport options
    const alternativeOptions = this.generateAlternativeOptions(
      origin,
      destination,
      options.transportMode,
      primaryRoute
    );

    const journeyPlan: JourneyPlan = {
      origin,
      destination,
      transportMode: options.transportMode,
      routes: [primaryRoute, ...routeResult.alternativeRoutes],
      trafficConditions,
      safetyAssessment,
      weatherImpact,
      estimatedCosts: routeResult.costBreakdown,
      recommendations,
      bestDepartureTime,
      alternativeOptions,
      createdAt: new Date().toISOString(),
      validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // Valid for 24 hours
    };

    // Cache the result
    await this.cache.setTrafficData(origin.name, destination.name, {
      routes: journeyPlan.routes,
      trafficConditions: journeyPlan.trafficConditions,
      safetyAssessment: journeyPlan.safetyAssessment,
      weatherImpact: journeyPlan.weatherImpact,
      estimatedCosts: journeyPlan.estimatedCosts
    }, options);

    return journeyPlan;
  }

  /**
   * Get quick route estimate without full analysis
   */
  async getQuickRouteEstimate(
    origin: Location,
    destination: Location,
    transportMode: TransportMode
  ): Promise<{
    distance: number;
    estimatedTime: number;
    estimatedCost: number;
    safetyRating: number;
  }> {
    const routeOptions: RouteCalculationOptions = {
      transportMode,
      routeTypes: ['fastest'],
      maxAlternatives: 0
    };

    const routeResult = await this.routeCalculator.calculateRoutes(origin, destination, routeOptions);
    const route = routeResult.primaryRoute;

    return {
      distance: route.totalDistance,
      estimatedTime: route.totalTime,
      estimatedCost: route.totalCost,
      safetyRating: route.safetyRating
    };
  }

  /**
   * Get traffic updates for an existing route
   */
  async getTrafficUpdates(routeId: string): Promise<{
    currentTraffic: string;
    incidents: any[];
    estimatedDelay: number;
    alternativeRecommendations: string[];
  }> {
    // In a real implementation, this would fetch the route by ID and get current traffic
    // For now, we'll return simulated data
    return {
      currentTraffic: 'moderate',
      incidents: [],
      estimatedDelay: 0,
      alternativeRecommendations: []
    };
  }

  /**
   * Generate comprehensive recommendations combining all factors
   */
  private async generateComprehensiveRecommendations(
    route: any,
    traffic: any,
    safety: any,
    weather: any,
    options: JourneyPlanningOptions
  ): Promise<any[]> {
    const recommendations: any[] = [];

    // Add route-specific recommendations
    route.recommendations.forEach((rec: string) => {
      recommendations.push({
        type: 'route',
        priority: 'medium',
        message: rec,
        reasoning: 'Based on route characteristics',
        actionRequired: false
      });
    });

    // Add safety recommendations
    safety.safetyTips.forEach((tip: string) => {
      recommendations.push({
        type: 'safety',
        priority: 'high',
        message: tip,
        reasoning: 'Safety precaution for this route',
        actionRequired: false
      });
    });

    // Add weather recommendations
    weather.recommendations.forEach((rec: string) => {
      recommendations.push({
        type: 'weather',
        priority: 'medium',
        message: rec,
        reasoning: 'Based on current weather conditions',
        actionRequired: false
      });
    });

    // Add traffic-based recommendations
    if (traffic.currentLevel === 'heavy' || traffic.currentLevel === 'severe') {
      recommendations.push({
        type: 'timing',
        priority: 'high',
        message: 'Consider delaying departure to avoid heavy traffic',
        reasoning: `Current traffic level is ${traffic.currentLevel}`,
        actionRequired: false
      });
    }

    // Add transport mode specific recommendations
    if (options.transportMode === 'bike') {
      recommendations.push({
        type: 'transport',
        priority: 'high',
        message: 'Wear protective gear and avoid highway travel during peak hours',
        reasoning: 'Two-wheeler safety precautions',
        actionRequired: true
      });
    }

    return recommendations;
  }

  /**
   * Determine the best departure time based on all factors
   */
  private determineBestDepartureTime(
    traffic: any,
    weather: any,
    requestedTime: Date
  ): string {
    // If weather has alternative timings, use the first one
    if (weather.alternativeTimings && weather.alternativeTimings.length > 0) {
      return weather.alternativeTimings[0];
    }

    // Check if requested time falls during peak traffic
    const requestedHour = requestedTime.getHours();
    const isPeakHour = traffic.peakHours.some((peak: any) => {
      const startHour = parseInt(peak.start.split(':')[0]);
      const endHour = parseInt(peak.end.split(':')[0]);
      return requestedHour >= startHour && requestedHour <= endHour;
    });

    if (isPeakHour) {
      // Suggest 1 hour earlier or later
      const earlierTime = new Date(requestedTime.getTime() - 60 * 60 * 1000);
      return earlierTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    }

    return requestedTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }

  /**
   * Generate alternative transport options
   */
  private generateAlternativeOptions(
    origin: Location,
    destination: Location,
    currentMode: TransportMode,
    primaryRoute: any
  ): any[] {
    const alternatives: any[] = [];

    // Define alternative modes with their characteristics
    const modeAlternatives: Record<TransportMode, { modes: TransportMode[]; descriptions: any[] }> = {
      car: {
        modes: ['bus', 'train', 'taxi'],
        descriptions: [
          {
            mode: 'bus' as TransportMode,
            description: 'Public bus service',
            pros: ['Lower cost', 'No driving stress', 'Environmentally friendly'],
            cons: ['Fixed schedule', 'Longer travel time', 'Less comfort']
          },
          {
            mode: 'train' as TransportMode,
            description: 'Railway service',
            pros: ['Fastest for long distances', 'Weather independent', 'Cost effective'],
            cons: ['Limited routes', 'Fixed schedule', 'Station accessibility']
          },
          {
            mode: 'taxi' as TransportMode,
            description: 'Taxi or cab service',
            pros: ['No driving required', 'Door-to-door service', 'Professional driver'],
            cons: ['Higher cost', 'Availability issues', 'Less control over route']
          }
        ]
      },
      bike: {
        modes: ['car', 'bus', 'auto'],
        descriptions: [
          {
            mode: 'car' as TransportMode,
            description: 'Private car or rental',
            pros: ['Weather protection', 'Higher safety', 'More storage space'],
            cons: ['Higher fuel cost', 'Parking challenges', 'Traffic stress']
          },
          {
            mode: 'bus' as TransportMode,
            description: 'Public bus service',
            pros: ['Weather protection', 'Lower cost', 'No driving required'],
            cons: ['Fixed schedule', 'Longer travel time', 'Crowded conditions']
          },
          {
            mode: 'auto' as TransportMode,
            description: 'Auto-rickshaw',
            pros: ['Flexible route', 'Good for short distances', 'Weather protection'],
            cons: ['Higher cost than bus', 'Limited for long distances', 'Negotiation required']
          }
        ]
      },
      bus: {
        modes: ['car', 'train', 'taxi'],
        descriptions: [
          {
            mode: 'car' as TransportMode,
            description: 'Private car',
            pros: ['Flexible timing', 'Direct route', 'Privacy and comfort'],
            cons: ['Higher cost', 'Driving stress', 'Parking issues']
          },
          {
            mode: 'train' as TransportMode,
            description: 'Railway service',
            pros: ['Faster for long distances', 'More comfortable', 'Reliable schedule'],
            cons: ['Limited routes', 'Higher cost', 'Station accessibility']
          },
          {
            mode: 'taxi' as TransportMode,
            description: 'Taxi service',
            pros: ['Door-to-door service', 'No driving required', 'Flexible timing'],
            cons: ['Much higher cost', 'Availability issues', 'Less economical']
          }
        ]
      },
      train: {
        modes: ['car', 'bus', 'taxi'],
        descriptions: [
          {
            mode: 'car' as TransportMode,
            description: 'Private car',
            pros: ['Flexible timing', 'Direct route', 'Scenic drive possible'],
            cons: ['Longer travel time', 'Fuel cost', 'Driving fatigue']
          },
          {
            mode: 'bus' as TransportMode,
            description: 'Bus service',
            pros: ['Lower cost', 'No driving required', 'Frequent services'],
            cons: ['Longer travel time', 'Less comfort', 'Multiple stops']
          },
          {
            mode: 'taxi' as TransportMode,
            description: 'Taxi service',
            pros: ['Door-to-door service', 'Professional driver', 'Comfortable'],
            cons: ['Very high cost', 'Longer than train', 'Availability for long distances']
          }
        ]
      },
      auto: {
        modes: ['bus', 'bike', 'car'],
        descriptions: [
          {
            mode: 'bus' as TransportMode,
            description: 'Public bus',
            pros: ['Much lower cost', 'Weather protection', 'No negotiation'],
            cons: ['Fixed route', 'Longer time', 'Less convenient']
          },
          {
            mode: 'bike' as TransportMode,
            description: 'Two-wheeler',
            pros: ['Lower cost', 'Faster in traffic', 'Easy parking'],
            cons: ['Weather exposure', 'Safety concerns', 'Physical effort']
          },
          {
            mode: 'car' as TransportMode,
            description: 'Private car',
            pros: ['More comfort', 'Weather protection', 'Higher safety'],
            cons: ['Higher cost', 'Parking issues', 'Traffic delays']
          }
        ]
      },
      taxi: {
        modes: ['car', 'bus', 'auto'],
        descriptions: [
          {
            mode: 'car' as TransportMode,
            description: 'Own car or rental',
            pros: ['Lower cost', 'Full control', 'Privacy'],
            cons: ['Driving required', 'Fuel and parking costs', 'Responsibility']
          },
          {
            mode: 'bus' as TransportMode,
            description: 'Public bus',
            pros: ['Much lower cost', 'Environmentally friendly', 'No driving stress'],
            cons: ['Fixed schedule', 'Less comfort', 'Longer travel time']
          },
          {
            mode: 'auto' as TransportMode,
            description: 'Auto-rickshaw',
            pros: ['Lower cost than taxi', 'Good for short distances', 'Easy availability'],
            cons: ['Less comfort', 'Weather exposure', 'Limited luggage space']
          }
        ]
      },
      walk: {
        modes: ['bus', 'auto', 'bike'],
        descriptions: [
          {
            mode: 'bus' as TransportMode,
            description: 'Public bus',
            pros: ['Covers long distances', 'Weather protection', 'Low cost'],
            cons: ['Fixed routes', 'Waiting time', 'Less flexibility']
          },
          {
            mode: 'auto' as TransportMode,
            description: 'Auto-rickshaw',
            pros: ['Door-to-door service', 'Faster than walking', 'Weather protection'],
            cons: ['Cost involved', 'Availability issues', 'Negotiation required']
          },
          {
            mode: 'bike' as TransportMode,
            description: 'Two-wheeler',
            pros: ['Faster than walking', 'Exercise benefit', 'Environmentally friendly'],
            cons: ['Physical effort required', 'Weather dependent', 'Safety concerns']
          }
        ]
      }
    };

    const currentAlternatives = modeAlternatives[currentMode];
    if (currentAlternatives) {
      alternatives.push(...currentAlternatives.descriptions);
    }

    return alternatives;
  }

  /**
   * Get time of day category
   */
  private getTimeOfDay(date: Date): 'morning' | 'afternoon' | 'evening' | 'night' {
    const hour = date.getHours();
    
    if (hour >= 6 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
  }

  /**
   * Clear all caches
   */
  clearCaches(): void {
    this.trafficAnalyzer.clearCache();
    this.weatherIntegrator.clearCache();
  }

  /**
   * Get service statistics
   */
  getServiceStats(): {
    trafficCache: any;
    weatherCache: any;
  } {
    return {
      trafficCache: this.trafficAnalyzer.getCacheStats(),
      weatherCache: this.weatherIntegrator.getCacheStats()
    };
  }
}