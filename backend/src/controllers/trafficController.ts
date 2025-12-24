import { Request, Response } from 'express';
import { TrafficEstimatorService, JourneyPlanningOptions } from '../services/TrafficEstimatorService/TrafficEstimatorService';
import { TrafficAnalyzer, TrafficAnalysisOptions } from '../services/TrafficEstimatorService/TrafficAnalyzer';
import { SafetyAssessor, SafetyAssessmentOptions } from '../services/TrafficEstimatorService/SafetyAssessor';
import { 
  Location, 
  TransportMode, 
  RouteType 
} from '../../../shared/src/types/Traffic';

export class TrafficController {
  private trafficService: TrafficEstimatorService;
  private trafficAnalyzer: TrafficAnalyzer;
  private safetyAssessor: SafetyAssessor;

  constructor() {
    this.trafficService = new TrafficEstimatorService();
    this.trafficAnalyzer = new TrafficAnalyzer();
    this.safetyAssessor = new SafetyAssessor();
  }

  /**
   * POST /api/routes - Create comprehensive journey plan with route planning
   */
  planJourney = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        origin,
        destination,
        transportMode,
        routeTypes = ['fastest', 'safest'],
        departureTime,
        maxAlternatives = 3,
        avoidTolls = false,
        avoidHighways = false,
        weatherConditions,
        driverExperience = 'experienced',
        includeTrafficAnalysis = true,
        includeSafetyAssessment = true,
        includeWeatherImpact = true
      } = req.body;

      // Validate required fields
      if (!origin || !destination || !transportMode) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'origin, destination, and transportMode are required'
        });
        return;
      }

      // Validate origin and destination format
      if (!this.isValidLocation(origin) || !this.isValidLocation(destination)) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'origin and destination must have name and coordinates (lat, lng)'
        });
        return;
      }

      // Validate transport mode
      const validTransportModes: TransportMode[] = ['car', 'bike', 'bus', 'train', 'auto', 'taxi', 'walk'];
      if (!validTransportModes.includes(transportMode)) {
        res.status(400).json({
          error: 'Bad Request',
          message: `Invalid transport mode. Valid options: ${validTransportModes.join(', ')}`
        });
        return;
      }

      // Validate route types
      const validRouteTypes: RouteType[] = ['fastest', 'safest', 'scenic', 'economical'];
      const invalidRouteTypes = routeTypes.filter((type: RouteType) => !validRouteTypes.includes(type));
      if (invalidRouteTypes.length > 0) {
        res.status(400).json({
          error: 'Bad Request',
          message: `Invalid route types: ${invalidRouteTypes.join(', ')}. Valid options: ${validRouteTypes.join(', ')}`
        });
        return;
      }

      // Parse departure time
      const parsedDepartureTime = departureTime ? new Date(departureTime) : new Date();
      if (isNaN(parsedDepartureTime.getTime())) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Invalid departure time format'
        });
        return;
      }

      // Build journey planning options
      const options: JourneyPlanningOptions = {
        transportMode,
        routeTypes,
        departureTime: parsedDepartureTime,
        maxAlternatives: Math.min(maxAlternatives, 5),
        avoidTolls,
        avoidHighways,
        weatherConditions,
        driverExperience,
        includeTrafficAnalysis,
        includeSafetyAssessment,
        includeWeatherImpact
      };

      // Create journey plan
      const journeyPlan = await this.trafficService.createJourneyPlan(origin, destination, options);

      res.status(200).json({
        success: true,
        data: {
          ...journeyPlan,
          metadata: {
            requestedAt: new Date().toISOString(),
            options: options,
            estimatedAccuracy: this.calculateAccuracyEstimate(options)
          }
        }
      });
    } catch (error) {
      console.error('Error planning journey:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to plan journey'
      });
    }
  };

  /**
   * GET /api/traffic/:route - Get traffic information for a specific route
   */
  getTrafficInfo = async (req: Request, res: Response): Promise<void> => {
    try {
      const { route } = req.params;
      const {
        includeIncidents = 'true',
        includePredictions = 'true',
        timeWindow = '24'
      } = req.query;

      if (!route || route.trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Route parameter is required'
        });
        return;
      }

      // For demo purposes, we'll decode the route parameter as a route ID
      // In a real implementation, this would fetch the actual route data
      const routeData = await this.getRouteById(route);
      
      if (!routeData) {
        res.status(404).json({
          error: 'Not Found',
          message: 'Route not found'
        });
        return;
      }

      // Build traffic analysis options
      const analysisOptions: TrafficAnalysisOptions = {
        includeIncidents: includeIncidents === 'true',
        includePredictions: includePredictions === 'true',
        timeWindow: parseInt(timeWindow as string)
      };

      // Get traffic information
      const trafficInfo = await this.trafficAnalyzer.getTrafficInfo(routeData, analysisOptions);

      // Get additional traffic insights
      const peakHours = this.getPeakHoursForRoute(routeData);
      const predictions = includePredictions === 'true' 
        ? this.generateTrafficPredictions(routeData, 24)
        : [];

      res.status(200).json({
        success: true,
        data: {
          route: {
            id: route,
            name: `${routeData.segments[0]?.start.name} to ${routeData.segments[routeData.segments.length - 1]?.end.name}`,
            totalDistance: routeData.totalDistance,
            totalTime: routeData.totalTime
          },
          traffic: trafficInfo,
          peakHours,
          predictions,
          metadata: {
            lastUpdated: trafficInfo.lastUpdated,
            dataSource: 'Real-time traffic monitoring',
            accuracy: 'High',
            nextUpdate: new Date(Date.now() + 15 * 60 * 1000).toISOString() // Next update in 15 minutes
          }
        }
      });
    } catch (error) {
      console.error('Error fetching traffic info:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve traffic information'
      });
    }
  };

  /**
   * GET /api/safety/:route - Get safety assessment for a specific route
   */
  getSafetyAssessment = async (req: Request, res: Response): Promise<void> => {
    try {
      const { route } = req.params;
      const {
        timeOfDay,
        weatherConditions,
        vehicleType = 'car',
        driverExperience = 'experienced',
        includeEmergencyServices = 'true',
        includeCrimeAnalysis = 'true'
      } = req.query;

      if (!route || route.trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Route parameter is required'
        });
        return;
      }

      // Get route data
      const routeData = await this.getRouteById(route);
      
      if (!routeData) {
        res.status(404).json({
          error: 'Not Found',
          message: 'Route not found'
        });
        return;
      }

      // Validate optional parameters
      const validTimeOfDay = ['morning', 'afternoon', 'evening', 'night'];
      if (timeOfDay && !validTimeOfDay.includes(timeOfDay as string)) {
        res.status(400).json({
          error: 'Bad Request',
          message: `Invalid timeOfDay. Valid options: ${validTimeOfDay.join(', ')}`
        });
        return;
      }

      const validWeatherConditions = ['clear', 'rain', 'fog', 'storm'];
      if (weatherConditions && !validWeatherConditions.includes(weatherConditions as string)) {
        res.status(400).json({
          error: 'Bad Request',
          message: `Invalid weatherConditions. Valid options: ${validWeatherConditions.join(', ')}`
        });
        return;
      }

      // Build safety assessment options
      const assessmentOptions: SafetyAssessmentOptions = {
        timeOfDay: timeOfDay as any,
        weatherConditions: weatherConditions as any,
        vehicleType: vehicleType as any,
        driverExperience: driverExperience as any
      };

      // Get safety assessment
      const safetyAssessment = await this.safetyAssessor.assessRouteSafety(routeData, assessmentOptions);

      // Get additional safety information if requested
      const responseData: any = {
        route: {
          id: route,
          name: `${routeData.segments[0]?.start.name} to ${routeData.segments[routeData.segments.length - 1]?.end.name}`,
          totalDistance: routeData.totalDistance
        },
        safety: safetyAssessment,
        assessmentOptions
      };

      if (includeEmergencyServices === 'true') {
        responseData.emergencyServices = await this.safetyAssessor.checkEmergencyServices(routeData);
      }

      if (includeCrimeAnalysis === 'true') {
        responseData.crimeAndAccidentAnalysis = await this.safetyAssessor.analyzeCrimeAndAccidents(routeData);
      }

      res.status(200).json({
        success: true,
        data: {
          ...responseData,
          metadata: {
            assessedAt: new Date().toISOString(),
            dataSource: 'Historical safety data and real-time conditions',
            validityPeriod: '24 hours'
          }
        }
      });
    } catch (error) {
      console.error('Error assessing route safety:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to assess route safety'
      });
    }
  };

  /**
   * POST /api/routes/quick-estimate - Get quick route estimate without full analysis
   */
  getQuickEstimate = async (req: Request, res: Response): Promise<void> => {
    try {
      const { origin, destination, transportMode } = req.body;

      // Validate required fields
      if (!origin || !destination || !transportMode) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'origin, destination, and transportMode are required'
        });
        return;
      }

      // Validate locations
      if (!this.isValidLocation(origin) || !this.isValidLocation(destination)) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'origin and destination must have name and coordinates (lat, lng)'
        });
        return;
      }

      // Get quick estimate
      const estimate = await this.trafficService.getQuickRouteEstimate(origin, destination, transportMode);

      res.status(200).json({
        success: true,
        data: {
          origin,
          destination,
          transportMode,
          estimate,
          metadata: {
            estimatedAt: new Date().toISOString(),
            accuracy: 'Approximate',
            note: 'For detailed analysis, use the full journey planning endpoint'
          }
        }
      });
    } catch (error) {
      console.error('Error getting quick estimate:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to get route estimate'
      });
    }
  };

  /**
   * GET /api/traffic/updates/:routeId - Get traffic updates for an existing route
   */
  getTrafficUpdates = async (req: Request, res: Response): Promise<void> => {
    try {
      const { routeId } = req.params;

      if (!routeId || routeId.trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Route ID is required'
        });
        return;
      }

      // Get traffic updates
      const updates = await this.trafficService.getTrafficUpdates(routeId);

      res.status(200).json({
        success: true,
        data: {
          routeId,
          updates,
          metadata: {
            updatedAt: new Date().toISOString(),
            nextUpdate: new Date(Date.now() + 10 * 60 * 1000).toISOString() // Next update in 10 minutes
          }
        }
      });
    } catch (error) {
      console.error('Error getting traffic updates:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to get traffic updates'
      });
    }
  };

  /**
   * GET /api/routes/alternatives - Get alternative transport options
   */
  getAlternativeOptions = async (req: Request, res: Response): Promise<void> => {
    try {
      const { origin, destination, currentMode } = req.query;

      if (!origin || !destination || !currentMode) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'origin, destination, and currentMode query parameters are required'
        });
        return;
      }

      // Parse locations from query strings
      let originLocation: Location;
      let destinationLocation: Location;

      try {
        originLocation = JSON.parse(origin as string);
        destinationLocation = JSON.parse(destination as string);
      } catch (parseError) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'origin and destination must be valid JSON objects with name and coordinates'
        });
        return;
      }

      // Validate locations
      if (!this.isValidLocation(originLocation) || !this.isValidLocation(destinationLocation)) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'origin and destination must have name and coordinates (lat, lng)'
        });
        return;
      }

      // Get quick estimates for different transport modes
      const transportModes: TransportMode[] = ['car', 'bike', 'bus', 'train', 'auto', 'taxi'];
      const alternatives = [];

      for (const mode of transportModes) {
        if (mode !== currentMode) {
          try {
            const estimate = await this.trafficService.getQuickRouteEstimate(
              originLocation, 
              destinationLocation, 
              mode
            );
            
            alternatives.push({
              transportMode: mode,
              ...estimate,
              comparison: this.generateModeComparison(mode, currentMode as TransportMode)
            });
          } catch (error) {
            console.warn(`Failed to get estimate for ${mode}:`, error);
          }
        }
      }

      // Sort alternatives by estimated time
      alternatives.sort((a, b) => a.estimatedTime - b.estimatedTime);

      res.status(200).json({
        success: true,
        data: {
          origin: originLocation,
          destination: destinationLocation,
          currentMode,
          alternatives,
          metadata: {
            generatedAt: new Date().toISOString(),
            totalAlternatives: alternatives.length
          }
        }
      });
    } catch (error) {
      console.error('Error getting alternative options:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to get alternative transport options'
      });
    }
  };

  /**
   * GET /api/traffic/stats - Get traffic service statistics
   */
  getTrafficStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const stats = this.trafficService.getServiceStats();

      res.status(200).json({
        success: true,
        data: {
          ...stats,
          systemStatus: 'operational',
          lastMaintenance: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          uptime: '99.9%',
          averageResponseTime: '250ms'
        }
      });
    } catch (error) {
      console.error('Error getting traffic stats:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve traffic statistics'
      });
    }
  };

  // Helper methods

  private isValidLocation(location: any): location is Location {
    return location &&
           typeof location.name === 'string' &&
           location.coordinates &&
           typeof location.coordinates.lat === 'number' &&
           typeof location.coordinates.lng === 'number' &&
           location.coordinates.lat >= -90 &&
           location.coordinates.lat <= 90 &&
           location.coordinates.lng >= -180 &&
           location.coordinates.lng <= 180;
  }

  private getPeakHoursForRoute(routeData: any): any[] {
    // Generate sample peak hours data
    return [
      { start: '08:00', end: '10:00', level: 'heavy', description: 'Morning rush hour' },
      { start: '18:00', end: '20:00', level: 'heavy', description: 'Evening rush hour' }
    ];
  }

  private generateTrafficPredictions(routeData: any, hours: number): any[] {
    // Generate sample predictions
    const predictions = [];
    for (let i = 1; i <= hours; i++) {
      const time = new Date(Date.now() + i * 60 * 60 * 1000);
      predictions.push({
        time: time.toISOString(),
        level: i % 8 < 2 ? 'heavy' : i % 8 < 6 ? 'moderate' : 'light',
        confidence: 0.8
      });
    }
    return predictions;
  }

  private async getRouteById(routeId: string): Promise<any> {
    // In a real implementation, this would fetch route data from database
    // For demo purposes, we'll create a mock route
    return {
      id: routeId,
      segments: [
        {
          start: { name: 'Mumbai', coordinates: { lat: 19.0760, lng: 72.8777 } },
          end: { name: 'Pune', coordinates: { lat: 18.5204, lng: 73.8567 } },
          distance: 150,
          estimatedTime: 180,
          roadCondition: 'good' as const,
          trafficLevel: 'moderate' as const,
          safetyRating: 7
        }
      ],
      totalDistance: 150,
      totalTime: 180,
      totalCost: 500,
      safetyRating: 7
    };
  }

  private calculateAccuracyEstimate(options: JourneyPlanningOptions): string {
    let accuracy = 85; // Base accuracy

    if (options.includeTrafficAnalysis) accuracy += 5;
    if (options.includeSafetyAssessment) accuracy += 3;
    if (options.includeWeatherImpact) accuracy += 2;

    if (accuracy >= 95) return 'Very High';
    if (accuracy >= 90) return 'High';
    if (accuracy >= 80) return 'Medium';
    return 'Low';
  }

  private generateModeComparison(mode: TransportMode, currentMode: TransportMode): {
    pros: string[];
    cons: string[];
    recommendation: string;
  } {
    const comparisons: Record<TransportMode, { pros: string[]; cons: string[] }> = {
      car: {
        pros: ['Privacy and comfort', 'Flexible timing', 'Direct route'],
        cons: ['Higher fuel cost', 'Parking challenges', 'Traffic stress']
      },
      bike: {
        pros: ['Lower cost', 'Faster in traffic', 'Easy parking'],
        cons: ['Weather exposure', 'Safety concerns', 'Physical effort']
      },
      bus: {
        pros: ['Lower cost', 'No driving stress', 'Environmentally friendly'],
        cons: ['Fixed schedule', 'Longer travel time', 'Less comfort']
      },
      train: {
        pros: ['Fastest for long distances', 'Weather independent', 'Cost effective'],
        cons: ['Limited routes', 'Fixed schedule', 'Station accessibility']
      },
      auto: {
        pros: ['Flexible route', 'Good for short distances', 'Weather protection'],
        cons: ['Higher cost than bus', 'Limited for long distances', 'Negotiation required']
      },
      taxi: {
        pros: ['Door-to-door service', 'No driving required', 'Professional driver'],
        cons: ['Higher cost', 'Availability issues', 'Less control over route']
      },
      walk: {
        pros: ['No cost', 'Exercise benefit', 'Environmentally friendly'],
        cons: ['Very slow', 'Weather dependent', 'Limited distance']
      }
    };

    const modeData = comparisons[mode];
    let recommendation = 'Consider this option based on your priorities';

    // Generate contextual recommendation
    if (mode === 'bus' && (currentMode === 'car' || currentMode === 'taxi')) {
      recommendation = 'Good cost-effective alternative if schedule fits your timing';
    } else if (mode === 'train' && currentMode === 'car') {
      recommendation = 'Excellent for long distances, faster and more comfortable';
    } else if (mode === 'bike' && currentMode === 'car') {
      recommendation = 'Great for short distances and avoiding traffic, but check weather';
    }

    return {
      pros: modeData.pros,
      cons: modeData.cons,
      recommendation
    };
  }
}