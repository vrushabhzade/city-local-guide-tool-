import { 
  Location, 
  Route, 
  RouteType, 
  TransportMode, 
  RouteSegment,
  CostBreakdown,
  TrafficLevel,
  RoadCondition
} from '../../../../shared/src/types/Traffic';

export interface RouteCalculationOptions {
  transportMode: TransportMode;
  routeTypes: RouteType[];
  maxAlternatives?: number;
  avoidTolls?: boolean;
  avoidHighways?: boolean;
  departureTime?: Date;
}

export interface RouteCalculationResult {
  primaryRoute: Route;
  alternativeRoutes: Route[];
  costBreakdown: CostBreakdown;
  recommendations: string[];
}

export class RouteCalculator {
  private readonly FUEL_PRICE_PER_LITER = 100; // INR
  private readonly AVERAGE_MILEAGE = {
    car: 15, // km/l
    bike: 40, // km/l
    auto: 25, // km/l
    taxi: 12 // km/l
  };

  private readonly TRANSPORT_COSTS = {
    car: { baseCost: 5, perKm: 8 },
    bike: { baseCost: 2, perKm: 3 },
    bus: { baseCost: 10, perKm: 1.5 },
    train: { baseCost: 15, perKm: 1 },
    auto: { baseCost: 20, perKm: 12 },
    taxi: { baseCost: 50, perKm: 15 },
    walk: { baseCost: 0, perKm: 0 }
  };

  /**
   * Calculate routes between origin and destination with multiple criteria
   */
  async calculateRoutes(
    origin: Location,
    destination: Location,
    options: RouteCalculationOptions
  ): Promise<RouteCalculationResult> {
    const routes: Route[] = [];
    
    // Generate routes for each requested type
    for (const routeType of options.routeTypes) {
      const route = await this.generateRoute(origin, destination, routeType, options);
      routes.push(route);
    }

    // Sort routes by preference (fastest first, then safest, then scenic)
    const sortedRoutes = this.sortRoutesByPreference(routes);
    const primaryRoute = sortedRoutes[0];
    const alternativeRoutes = sortedRoutes.slice(1);

    // Calculate comprehensive cost breakdown
    const costBreakdown = this.calculateCostBreakdown(primaryRoute, options.transportMode);

    // Generate recommendations
    const recommendations = this.generateRouteRecommendations(routes, options);

    return {
      primaryRoute,
      alternativeRoutes,
      costBreakdown,
      recommendations
    };
  }

  /**
   * Generate a specific type of route
   */
  private async generateRoute(
    origin: Location,
    destination: Location,
    routeType: RouteType,
    options: RouteCalculationOptions
  ): Promise<Route> {
    const routeId = `${routeType}_${Date.now()}`;
    
    // Calculate basic route parameters (for future use in complex routing)
    // const distance = this.calculateDistance(origin.coordinates, destination.coordinates);
    const segments = await this.generateRouteSegments(origin, destination, routeType, options);
    
    const totalDistance = segments.reduce((sum, segment) => sum + segment.distance, 0);
    const totalTime = segments.reduce((sum, segment) => sum + segment.estimatedTime, 0);
    const totalCost = this.calculateRouteCost(segments, options.transportMode);
    
    // Calculate ratings based on route type
    const safetyRating = this.calculateSafetyRating(segments);
    const trafficScore = this.calculateTrafficScore(segments);
    const scenicScore = routeType === 'scenic' ? this.calculateScenicScore(segments) : undefined;

    // Generate alternative route suggestions
    const alternativeRoutes = this.generateAlternativeRouteSuggestions(routeType);

    // Generate warnings and recommendations
    const warnings = this.generateRouteWarnings(segments, options);
    const recommendations = this.generateSegmentRecommendations(segments, routeType);

    return {
      id: routeId,
      type: routeType,
      segments,
      totalDistance,
      totalTime,
      totalCost,
      safetyRating,
      trafficScore,
      scenicScore,
      alternativeRoutes,
      warnings,
      recommendations
    };
  }

  /**
   * Generate route segments based on route type and preferences
   */
  private async generateRouteSegments(
    origin: Location,
    destination: Location,
    routeType: RouteType,
    options: RouteCalculationOptions
  ): Promise<RouteSegment[]> {
    const segments: RouteSegment[] = [];
    
    // For demo purposes, create segments based on route type
    // In a real implementation, this would integrate with mapping APIs
    
    const baseDistance = this.calculateDistance(origin.coordinates, destination.coordinates);
    const segmentCount = Math.max(2, Math.floor(baseDistance / 50)); // One segment per 50km
    
    for (let i = 0; i < segmentCount; i++) {
      const segmentDistance = baseDistance / segmentCount;
      const segment = this.createRouteSegment(
        i === 0 ? origin : this.interpolateLocation(origin, destination, i / segmentCount),
        i === segmentCount - 1 ? destination : this.interpolateLocation(origin, destination, (i + 1) / segmentCount),
        segmentDistance,
        routeType,
        options
      );
      segments.push(segment);
    }

    return segments;
  }

  /**
   * Create a route segment with appropriate characteristics
   */
  private createRouteSegment(
    start: Location,
    end: Location,
    distance: number,
    routeType: RouteType,
    options: RouteCalculationOptions
  ): RouteSegment {
    // Adjust characteristics based on route type
    let roadCondition: RoadCondition;
    let trafficLevel: TrafficLevel;
    let safetyRating: number;
    let estimatedTime: number;
    let tollCost: number | undefined;

    switch (routeType) {
      case 'fastest':
        roadCondition = 'good';
        trafficLevel = 'moderate';
        safetyRating = 7;
        estimatedTime = this.calculateTravelTime(distance, options.transportMode, 'fast');
        tollCost = options.avoidTolls ? undefined : distance * 0.5;
        break;
      case 'safest':
        roadCondition = 'excellent';
        trafficLevel = 'light';
        safetyRating = 9;
        estimatedTime = this.calculateTravelTime(distance, options.transportMode, 'safe');
        tollCost = options.avoidTolls ? undefined : distance * 0.3;
        break;
      case 'scenic':
        roadCondition = 'good';
        trafficLevel = 'light';
        safetyRating = 8;
        estimatedTime = this.calculateTravelTime(distance, options.transportMode, 'scenic');
        tollCost = options.avoidTolls ? undefined : distance * 0.2;
        break;
      case 'economical':
        roadCondition = 'fair';
        trafficLevel = 'moderate';
        safetyRating = 6;
        estimatedTime = this.calculateTravelTime(distance, options.transportMode, 'economical');
        tollCost = options.avoidTolls ? undefined : distance * 0.1;
        break;
    }

    const fuelCost = this.calculateFuelCost(distance, options.transportMode);

    return {
      start,
      end,
      distance,
      estimatedTime,
      roadCondition,
      trafficLevel,
      safetyRating,
      tollCost,
      fuelCost,
      description: `${routeType} route segment from ${start.name} to ${end.name}`
    };
  }

  /**
   * Calculate travel time based on transport mode and route characteristics
   */
  private calculateTravelTime(distance: number, mode: TransportMode, routeChar: string): number {
    const baseSpeed = {
      car: routeChar === 'fast' ? 80 : routeChar === 'safe' ? 60 : routeChar === 'scenic' ? 50 : 70,
      bike: routeChar === 'fast' ? 60 : routeChar === 'safe' ? 45 : routeChar === 'scenic' ? 40 : 55,
      bus: routeChar === 'fast' ? 50 : routeChar === 'safe' ? 40 : routeChar === 'scenic' ? 35 : 45,
      train: 80,
      auto: 40,
      taxi: routeChar === 'fast' ? 70 : routeChar === 'safe' ? 55 : routeChar === 'scenic' ? 45 : 60,
      walk: 5
    };

    return (distance / baseSpeed[mode]) * 60; // Convert to minutes
  }

  /**
   * Calculate fuel cost for a given distance and transport mode
   */
  private calculateFuelCost(distance: number, mode: TransportMode): number | undefined {
    if (!this.AVERAGE_MILEAGE[mode as keyof typeof this.AVERAGE_MILEAGE]) {
      return undefined;
    }

    const mileage = this.AVERAGE_MILEAGE[mode as keyof typeof this.AVERAGE_MILEAGE];
    const fuelNeeded = distance / mileage;
    return fuelNeeded * this.FUEL_PRICE_PER_LITER;
  }

  /**
   * Calculate comprehensive cost breakdown
   */
  private calculateCostBreakdown(route: Route, transportMode: TransportMode): CostBreakdown {
    const fuel = route.segments.reduce((sum, segment) => sum + (segment.fuelCost || 0), 0);
    const tolls = route.segments.reduce((sum, segment) => sum + (segment.tollCost || 0), 0);
    const baseCost = this.TRANSPORT_COSTS[transportMode].baseCost;
    const perKmCost = this.TRANSPORT_COSTS[transportMode].perKm;
    
    const total = fuel + tolls + baseCost + (route.totalDistance * perKmCost);

    // Calculate comparison costs for different modes
    const comparison = {
      car: this.calculateModeTotal(route.totalDistance, 'car'),
      bike: this.calculateModeTotal(route.totalDistance, 'bike'),
      bus: this.calculateModeTotal(route.totalDistance, 'bus'),
      train: this.calculateModeTotal(route.totalDistance, 'train')
    };

    return {
      fuel,
      tolls,
      total,
      currency: 'INR',
      perKmCost: total / route.totalDistance,
      comparison
    };
  }

  /**
   * Calculate total cost for a specific transport mode
   */
  private calculateModeTotal(distance: number, mode: TransportMode): number {
    const costs = this.TRANSPORT_COSTS[mode];
    const fuelCost = this.calculateFuelCost(distance, mode) || 0;
    return costs.baseCost + (distance * costs.perKm) + fuelCost;
  }

  /**
   * Calculate distance between two coordinates (Haversine formula)
   */
  private calculateDistance(coord1: { lat: number; lng: number }, coord2: { lat: number; lng: number }): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(coord2.lat - coord1.lat);
    const dLng = this.toRadians(coord2.lng - coord1.lng);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(coord1.lat)) * Math.cos(this.toRadians(coord2.lat)) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Interpolate location between origin and destination
   */
  private interpolateLocation(origin: Location, destination: Location, ratio: number): Location {
    const lat = origin.coordinates.lat + (destination.coordinates.lat - origin.coordinates.lat) * ratio;
    const lng = origin.coordinates.lng + (destination.coordinates.lng - origin.coordinates.lng) * ratio;
    
    return {
      name: `Waypoint ${Math.round(ratio * 100)}%`,
      coordinates: { lat, lng }
    };
  }

  /**
   * Calculate safety rating for route segments
   */
  private calculateSafetyRating(segments: RouteSegment[]): number {
    const avgSafety = segments.reduce((sum, segment) => sum + segment.safetyRating, 0) / segments.length;
    return Math.round(avgSafety * 10) / 10;
  }

  /**
   * Calculate traffic score for route
   */
  private calculateTrafficScore(segments: RouteSegment[]): number {
    const trafficScores = {
      light: 9,
      moderate: 6,
      heavy: 3,
      severe: 1
    };

    const avgScore = segments.reduce((sum, segment) => {
      return sum + trafficScores[segment.trafficLevel];
    }, 0) / segments.length;

    return Math.round(avgScore * 10) / 10;
  }

  /**
   * Calculate scenic score for route
   */
  private calculateScenicScore(segments: RouteSegment[]): number {
    // Base scenic score on road condition and assume scenic routes have better views
    const scenicScores = {
      excellent: 9,
      good: 7,
      fair: 5,
      poor: 3,
      dangerous: 1
    };

    const avgScore = segments.reduce((sum, segment) => {
      return sum + scenicScores[segment.roadCondition];
    }, 0) / segments.length;

    return Math.round(avgScore * 10) / 10;
  }

  /**
   * Calculate total route cost
   */
  private calculateRouteCost(segments: RouteSegment[], transportMode: TransportMode): number {
    const totalFuel = segments.reduce((sum, segment) => sum + (segment.fuelCost || 0), 0);
    const totalTolls = segments.reduce((sum, segment) => sum + (segment.tollCost || 0), 0);
    const totalDistance = segments.reduce((sum, segment) => sum + segment.distance, 0);
    
    const baseCost = this.TRANSPORT_COSTS[transportMode].baseCost;
    const perKmCost = this.TRANSPORT_COSTS[transportMode].perKm * totalDistance;
    
    return totalFuel + totalTolls + baseCost + perKmCost;
  }

  /**
   * Sort routes by preference
   */
  private sortRoutesByPreference(routes: Route[]): Route[] {
    const typeOrder = { fastest: 1, safest: 2, scenic: 3, economical: 4 };
    return routes.sort((a, b) => typeOrder[a.type] - typeOrder[b.type]);
  }

  /**
   * Generate alternative route suggestions
   */
  private generateAlternativeRouteSuggestions(currentType: RouteType): string[] {
    const alternatives: Record<RouteType, string[]> = {
      fastest: ['safest', 'scenic', 'economical'],
      safest: ['fastest', 'scenic', 'economical'],
      scenic: ['fastest', 'safest', 'economical'],
      economical: ['fastest', 'safest', 'scenic']
    };

    return alternatives[currentType];
  }

  /**
   * Generate route warnings
   */
  private generateRouteWarnings(segments: RouteSegment[], options: RouteCalculationOptions): string[] {
    const warnings: string[] = [];

    // Check for poor road conditions
    const poorSegments = segments.filter(s => s.roadCondition === 'poor' || s.roadCondition === 'dangerous');
    if (poorSegments.length > 0) {
      warnings.push(`${poorSegments.length} segment(s) have poor road conditions`);
    }

    // Check for heavy traffic
    const heavyTrafficSegments = segments.filter(s => s.trafficLevel === 'heavy' || s.trafficLevel === 'severe');
    if (heavyTrafficSegments.length > 0) {
      warnings.push(`${heavyTrafficSegments.length} segment(s) have heavy traffic conditions`);
    }

    // Check for low safety ratings
    const unsafeSegments = segments.filter(s => s.safetyRating < 5);
    if (unsafeSegments.length > 0) {
      warnings.push(`${unsafeSegments.length} segment(s) have low safety ratings`);
    }

    // Check for high toll costs
    const totalTolls = segments.reduce((sum, s) => sum + (s.tollCost || 0), 0);
    if (totalTolls > 200) {
      warnings.push(`High toll costs expected: ₹${totalTolls.toFixed(0)}`);
    }

    return warnings;
  }

  /**
   * Generate segment-specific recommendations
   */
  private generateSegmentRecommendations(segments: RouteSegment[], routeType: RouteType): string[] {
    const recommendations: string[] = [];

    if (routeType === 'fastest') {
      recommendations.push('Consider departure time to avoid peak traffic hours');
      recommendations.push('Keep emergency contacts handy for highway travel');
    }

    if (routeType === 'safest') {
      recommendations.push('Maintain safe following distance');
      recommendations.push('Check weather conditions before departure');
    }

    if (routeType === 'scenic') {
      recommendations.push('Plan for photo stops and sightseeing breaks');
      recommendations.push('Carry extra fuel as scenic routes may have fewer fuel stations');
    }

    if (routeType === 'economical') {
      recommendations.push('Consider carpooling to reduce costs further');
      recommendations.push('Check for public transport alternatives');
    }

    return recommendations;
  }

  /**
   * Generate general route recommendations
   */
  private generateRouteRecommendations(routes: Route[], options: RouteCalculationOptions): string[] {
    const recommendations: string[] = [];

    // Compare routes and provide insights
    if (routes.length > 1) {
      const fastest = routes.find(r => r.type === 'fastest');
      const safest = routes.find(r => r.type === 'safest');
      
      if (fastest && safest) {
        const timeDiff = safest.totalTime - fastest.totalTime;
        if (timeDiff > 30) {
          recommendations.push(`Safest route takes ${Math.round(timeDiff)} minutes longer but has ${safest.safetyRating - fastest.safetyRating} points higher safety rating`);
        }
      }
    }

    // Transport mode specific recommendations
    if (options.transportMode === 'bike') {
      recommendations.push('Wear protective gear and check weather conditions');
      recommendations.push('Avoid highways during peak hours');
    }

    if (options.transportMode === 'car') {
      recommendations.push('Ensure vehicle is serviced and fuel tank is full');
      recommendations.push('Keep emergency kit and first aid supplies');
    }

    return recommendations;
  }
}