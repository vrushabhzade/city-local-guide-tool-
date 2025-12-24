import { 
  SafetyRating, 
  Route, 
  Location, 
  RoadCondition,
  TrafficLevel 
} from '../../../../shared/src/types/Traffic';

export interface SafetyAssessmentOptions {
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night';
  weatherConditions?: 'clear' | 'rain' | 'fog' | 'storm';
  vehicleType?: 'car' | 'bike' | 'bus' | 'truck';
  driverExperience?: 'novice' | 'experienced' | 'expert';
}

export interface RoadSafetyData {
  roadId: string;
  accidentHistory: {
    totalAccidents: number;
    fatalAccidents: number;
    lastAccident: Date;
    commonCauses: string[];
  };
  crimeRate: {
    overall: number;
    vehicleTheft: number;
    robbery: number;
    lastIncident: Date;
  };
  infrastructure: {
    lighting: 'poor' | 'fair' | 'good' | 'excellent';
    signage: 'poor' | 'fair' | 'good' | 'excellent';
    roadMarkings: 'poor' | 'fair' | 'good' | 'excellent';
    barriers: boolean;
    emergencyPhones: boolean;
  };
}

export interface EmergencyService {
  type: 'police' | 'medical' | 'fire' | 'highway_patrol' | 'breakdown';
  name: string;
  phone: string;
  location: Location;
  responseTime: number; // minutes
  availability: '24/7' | 'day_only' | 'limited';
  coverage: string;
}

export class SafetyAssessor {
  // Sample safety data for Maharashtra highways and roads
  private readonly ROAD_SAFETY_DATA: Record<string, RoadSafetyData> = {
    'mumbai_pune_expressway': {
      roadId: 'mumbai_pune_expressway',
      accidentHistory: {
        totalAccidents: 45,
        fatalAccidents: 8,
        lastAccident: new Date('2024-01-15'),
        commonCauses: ['speeding', 'lane_changing', 'weather_conditions']
      },
      crimeRate: {
        overall: 2.1,
        vehicleTheft: 0.5,
        robbery: 0.3,
        lastIncident: new Date('2024-01-10')
      },
      infrastructure: {
        lighting: 'good',
        signage: 'excellent',
        roadMarkings: 'good',
        barriers: true,
        emergencyPhones: true
      }
    },
    'mumbai_nashik_highway': {
      roadId: 'mumbai_nashik_highway',
      accidentHistory: {
        totalAccidents: 67,
        fatalAccidents: 12,
        lastAccident: new Date('2024-01-20'),
        commonCauses: ['overtaking', 'vehicle_breakdown', 'poor_visibility']
      },
      crimeRate: {
        overall: 3.2,
        vehicleTheft: 1.1,
        robbery: 0.8,
        lastIncident: new Date('2024-01-18')
      },
      infrastructure: {
        lighting: 'fair',
        signage: 'good',
        roadMarkings: 'fair',
        barriers: false,
        emergencyPhones: false
      }
    }
  };

  // Emergency services database
  private readonly EMERGENCY_SERVICES: EmergencyService[] = [
    {
      type: 'police',
      name: 'Maharashtra Highway Police',
      phone: '100',
      location: { name: 'Mumbai', coordinates: { lat: 19.0760, lng: 72.8777 } },
      responseTime: 15,
      availability: '24/7',
      coverage: 'All major highways'
    },
    {
      type: 'medical',
      name: 'Emergency Medical Services',
      phone: '108',
      location: { name: 'Pune', coordinates: { lat: 18.5204, lng: 73.8567 } },
      responseTime: 20,
      availability: '24/7',
      coverage: 'Urban and highway areas'
    },
    {
      type: 'highway_patrol',
      name: 'Highway Patrol Unit',
      phone: '1033',
      location: { name: 'Expressway Control Room', coordinates: { lat: 18.9068, lng: 73.3450 } },
      responseTime: 12,
      availability: '24/7',
      coverage: 'Mumbai-Pune Expressway'
    },
    {
      type: 'breakdown',
      name: 'Highway Breakdown Service',
      phone: '1800-111-363',
      location: { name: 'Multiple Locations', coordinates: { lat: 19.0000, lng: 73.0000 } },
      responseTime: 30,
      availability: '24/7',
      coverage: 'Major highways'
    }
  ];

  /**
   * Assess safety for a complete route
   */
  async assessRouteSafety(
    route: Route,
    options: SafetyAssessmentOptions = {}
  ): Promise<SafetyRating> {
    const segmentRatings = route.segments.map(segment => 
      this.assessSegmentSafety(segment, options)
    );

    // Calculate overall safety rating
    const overall = this.calculateOverallSafety(segmentRatings);
    
    // Calculate factor-based ratings
    const factors = this.calculateSafetyFactors(route, options);
    
    // Identify risk factors
    const riskFactors = this.identifyRiskFactors(route, options);
    
    // Generate safety tips
    const safetyTips = this.generateSafetyTips(route, options, riskFactors);
    
    // Get relevant emergency contacts
    const emergencyContacts = this.getEmergencyContacts(route);

    return {
      overall,
      factors,
      riskFactors,
      safetyTips,
      emergencyContacts
    };
  }

  /**
   * Assess road conditions for a specific segment
   */
  assessRoadConditions(
    location: Location,
    roadCondition: RoadCondition,
    options: SafetyAssessmentOptions = {}
  ): number {
    let score = this.getRoadConditionBaseScore(roadCondition);

    // Adjust for weather conditions
    if (options.weatherConditions) {
      score *= this.getWeatherMultiplier(options.weatherConditions, roadCondition);
    }

    // Adjust for time of day
    if (options.timeOfDay) {
      score *= this.getTimeOfDayMultiplier(options.timeOfDay);
    }

    // Adjust for vehicle type
    if (options.vehicleType) {
      score *= this.getVehicleTypeMultiplier(options.vehicleType, roadCondition);
    }

    return Math.max(1, Math.min(10, score));
  }

  /**
   * Analyze crime rates and accident zones
   */
  analyzeCrimeAndAccidents(route: Route): {
    crimeRating: number;
    accidentRating: number;
    highRiskAreas: Location[];
    recommendations: string[];
  } {
    let totalCrimeScore = 0;
    let totalAccidentScore = 0;
    const highRiskAreas: Location[] = [];
    const recommendations: string[] = [];

    for (const segment of route.segments) {
      const roadData = this.getRoadSafetyData(segment.start, segment.end);
      
      if (roadData) {
        // Crime analysis
        const crimeScore = this.calculateCrimeScore(roadData.crimeRate);
        totalCrimeScore += crimeScore;
        
        // Accident analysis
        const accidentScore = this.calculateAccidentScore(roadData.accidentHistory);
        totalAccidentScore += accidentScore;
        
        // Identify high-risk areas
        if (crimeScore < 4 || accidentScore < 4) {
          highRiskAreas.push(segment.start);
        }
      }
    }

    const avgCrimeRating = totalCrimeScore / route.segments.length;
    const avgAccidentRating = totalAccidentScore / route.segments.length;

    // Generate recommendations based on analysis
    if (avgCrimeRating < 5) {
      recommendations.push('Avoid stopping in isolated areas');
      recommendations.push('Keep valuables out of sight');
      recommendations.push('Travel during daylight hours when possible');
    }

    if (avgAccidentRating < 5) {
      recommendations.push('Maintain safe following distance');
      recommendations.push('Reduce speed in accident-prone zones');
      recommendations.push('Stay alert for sudden traffic changes');
    }

    return {
      crimeRating: avgCrimeRating,
      accidentRating: avgAccidentRating,
      highRiskAreas,
      recommendations
    };
  }

  /**
   * Check emergency services availability along route
   */
  checkEmergencyServices(route: Route): {
    availability: number;
    nearbyServices: EmergencyService[];
    coverage: string[];
    responseTime: number;
  } {
    const nearbyServices: EmergencyService[] = [];
    const coverage: string[] = [];
    let totalResponseTime = 0;

    for (const segment of route.segments) {
      const services = this.findNearbyEmergencyServices(segment.start, 50); // 50km radius
      nearbyServices.push(...services);
      
      services.forEach(service => {
        if (!coverage.includes(service.coverage)) {
          coverage.push(service.coverage);
        }
        totalResponseTime += service.responseTime;
      });
    }

    // Remove duplicates
    const uniqueServices = nearbyServices.filter((service, index, self) => 
      index === self.findIndex(s => s.name === service.name)
    );

    const availability = this.calculateServiceAvailability(uniqueServices);
    const avgResponseTime = totalResponseTime / nearbyServices.length || 0;

    return {
      availability,
      nearbyServices: uniqueServices,
      coverage,
      responseTime: avgResponseTime
    };
  }

  /**
   * Assess safety for a single route segment
   */
  private assessSegmentSafety(segment: any, options: SafetyAssessmentOptions): number {
    let score = segment.safetyRating || 5;

    // Adjust based on road condition
    score *= this.getRoadConditionMultiplier(segment.roadCondition);
    
    // Adjust based on traffic level
    score *= this.getTrafficSafetyMultiplier(segment.trafficLevel);
    
    // Apply options-based adjustments
    if (options.timeOfDay) {
      score *= this.getTimeOfDayMultiplier(options.timeOfDay);
    }
    
    if (options.weatherConditions) {
      score *= this.getWeatherMultiplier(options.weatherConditions, segment.roadCondition);
    }

    return Math.max(1, Math.min(10, score));
  }

  /**
   * Calculate overall safety rating from segment ratings
   */
  private calculateOverallSafety(segmentRatings: number[]): number {
    if (segmentRatings.length === 0) return 5;
    
    // Use weighted average, giving more weight to lower scores (more dangerous segments)
    const weights = segmentRatings.map(rating => 11 - rating); // Invert so lower ratings get higher weights
    const weightedSum = segmentRatings.reduce((sum, rating, index) => sum + rating * weights[index], 0);
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    
    return Math.round((weightedSum / totalWeight) * 10) / 10;
  }

  /**
   * Calculate detailed safety factors
   */
  private calculateSafetyFactors(route: Route, options: SafetyAssessmentOptions): SafetyRating['factors'] {
    const roadCondition = this.calculateAverageRoadCondition(route);
    const trafficDiscipline = this.calculateTrafficDiscipline(route);
    const visibility = this.calculateVisibility(route, options);
    const emergencyServices = this.checkEmergencyServices(route).availability;
    const crimeAnalysis = this.analyzeCrimeAndAccidents(route);
    
    return {
      roadCondition,
      trafficDiscipline,
      visibility,
      emergencyServices,
      crimeRate: crimeAnalysis.crimeRating,
      accidentHistory: crimeAnalysis.accidentRating
    };
  }

  /**
   * Identify risk factors for the route
   */
  private identifyRiskFactors(route: Route, options: SafetyAssessmentOptions): string[] {
    const riskFactors: string[] = [];
    
    // Check for poor road conditions
    const poorSegments = route.segments.filter(s => 
      s.roadCondition === 'poor' || s.roadCondition === 'dangerous'
    );
    if (poorSegments.length > 0) {
      riskFactors.push(`${poorSegments.length} segment(s) with poor road conditions`);
    }

    // Check for heavy traffic
    const heavyTrafficSegments = route.segments.filter(s => 
      s.trafficLevel === 'heavy' || s.trafficLevel === 'severe'
    );
    if (heavyTrafficSegments.length > 0) {
      riskFactors.push(`${heavyTrafficSegments.length} segment(s) with heavy traffic`);
    }

    // Weather-related risks
    if (options.weatherConditions === 'rain') {
      riskFactors.push('Reduced visibility and slippery roads due to rain');
    }
    if (options.weatherConditions === 'fog') {
      riskFactors.push('Severely reduced visibility due to fog');
    }

    // Time-related risks
    if (options.timeOfDay === 'night') {
      riskFactors.push('Reduced visibility during night travel');
      riskFactors.push('Higher risk of fatigue and wildlife encounters');
    }

    // Vehicle-specific risks
    if (options.vehicleType === 'bike') {
      riskFactors.push('Higher vulnerability on two-wheeler');
      riskFactors.push('Weather exposure and reduced stability');
    }

    return riskFactors;
  }

  /**
   * Generate safety tips based on route and conditions
   */
  private generateSafetyTips(
    route: Route, 
    options: SafetyAssessmentOptions, 
    riskFactors: string[]
  ): string[] {
    const tips: string[] = [];

    // General safety tips
    tips.push('Maintain safe following distance');
    tips.push('Keep emergency contacts readily available');
    tips.push('Ensure vehicle is in good condition before travel');

    // Weather-specific tips
    if (options.weatherConditions === 'rain') {
      tips.push('Reduce speed and increase following distance');
      tips.push('Use headlights and avoid sudden maneuvers');
    }

    // Time-specific tips
    if (options.timeOfDay === 'night') {
      tips.push('Ensure headlights and taillights are working');
      tips.push('Take regular breaks to avoid fatigue');
      tips.push('Avoid overtaking unless absolutely necessary');
    }

    // Vehicle-specific tips
    if (options.vehicleType === 'bike') {
      tips.push('Wear protective gear including helmet and reflective clothing');
      tips.push('Be extra cautious around larger vehicles');
      tips.push('Avoid riding in blind spots of other vehicles');
    }

    // Route-specific tips based on risk factors
    if (riskFactors.some(factor => factor.includes('poor road conditions'))) {
      tips.push('Reduce speed on damaged road sections');
      tips.push('Watch for potholes and road debris');
    }

    return tips;
  }

  /**
   * Get emergency contacts relevant to the route
   */
  private getEmergencyContacts(route: Route): SafetyRating['emergencyContacts'] {
    const contacts: SafetyRating['emergencyContacts'] = [];
    
    // Add general emergency services
    contacts.push(
      { service: 'Police', number: '100', coverage: 'Statewide' },
      { service: 'Medical Emergency', number: '108', coverage: 'Statewide' },
      { service: 'Fire Service', number: '101', coverage: 'Statewide' }
    );

    // Add route-specific services
    const routeServices = this.checkEmergencyServices(route);
    routeServices.nearbyServices.forEach(service => {
      contacts.push({
        service: service.name,
        number: service.phone,
        coverage: service.coverage
      });
    });

    return contacts;
  }

  // Helper methods for calculations

  private getRoadConditionBaseScore(condition: RoadCondition): number {
    const scores = {
      excellent: 10,
      good: 8,
      fair: 6,
      poor: 4,
      dangerous: 2
    };
    return scores[condition];
  }

  private getRoadConditionMultiplier(condition: RoadCondition): number {
    const multipliers = {
      excellent: 1.2,
      good: 1.0,
      fair: 0.8,
      poor: 0.6,
      dangerous: 0.4
    };
    return multipliers[condition];
  }

  private getTrafficSafetyMultiplier(level: TrafficLevel): number {
    const multipliers = {
      light: 1.1,
      moderate: 1.0,
      heavy: 0.8,
      severe: 0.6
    };
    return multipliers[level];
  }

  private getWeatherMultiplier(weather: string, roadCondition: RoadCondition): number {
    const baseMultipliers = {
      clear: 1.0,
      rain: 0.7,
      fog: 0.5,
      storm: 0.3
    };
    
    let multiplier = baseMultipliers[weather as keyof typeof baseMultipliers] || 1.0;
    
    // Poor road conditions are more dangerous in bad weather
    if ((weather === 'rain' || weather === 'storm') && 
        (roadCondition === 'poor' || roadCondition === 'dangerous')) {
      multiplier *= 0.8;
    }
    
    return multiplier;
  }

  private getTimeOfDayMultiplier(timeOfDay: string): number {
    const multipliers = {
      morning: 1.0,
      afternoon: 1.1,
      evening: 0.9,
      night: 0.7
    };
    return multipliers[timeOfDay as keyof typeof multipliers] || 1.0;
  }

  private getVehicleTypeMultiplier(vehicleType: string, roadCondition: RoadCondition): number {
    const baseMultipliers = {
      car: 1.0,
      bike: 0.8,
      bus: 0.9,
      truck: 0.85
    };
    
    let multiplier = baseMultipliers[vehicleType as keyof typeof baseMultipliers] || 1.0;
    
    // Bikes are more affected by poor road conditions
    if (vehicleType === 'bike' && (roadCondition === 'poor' || roadCondition === 'dangerous')) {
      multiplier *= 0.7;
    }
    
    return multiplier;
  }

  private getRoadSafetyData(start: Location, end: Location): RoadSafetyData | null {
    // Simple matching based on location names
    // In a real implementation, this would use geographic matching
    const routeKey = `${start.name.toLowerCase()}_${end.name.toLowerCase()}`;
    
    for (const [key, data] of Object.entries(this.ROAD_SAFETY_DATA)) {
      if (routeKey.includes(key.split('_')[0]) || routeKey.includes(key.split('_')[1])) {
        return data;
      }
    }
    
    return null;
  }

  private calculateCrimeScore(crimeRate: RoadSafetyData['crimeRate']): number {
    // Convert crime rate to safety score (inverse relationship)
    const maxScore = 10;
    const crimeScore = Math.max(1, maxScore - crimeRate.overall);
    return crimeScore;
  }

  private calculateAccidentScore(accidentHistory: RoadSafetyData['accidentHistory']): number {
    // Calculate score based on accident frequency and severity
    const totalAccidents = accidentHistory.totalAccidents;
    const fatalityRate = accidentHistory.fatalAccidents / totalAccidents;
    
    let score = 10;
    
    // Reduce score based on total accidents (assuming per year)
    if (totalAccidents > 50) score -= 3;
    else if (totalAccidents > 30) score -= 2;
    else if (totalAccidents > 15) score -= 1;
    
    // Reduce score based on fatality rate
    if (fatalityRate > 0.2) score -= 3;
    else if (fatalityRate > 0.1) score -= 2;
    else if (fatalityRate > 0.05) score -= 1;
    
    return Math.max(1, score);
  }

  private findNearbyEmergencyServices(location: Location, radiusKm: number): EmergencyService[] {
    // Simple distance-based filtering
    // In a real implementation, this would use proper geographic calculations
    return this.EMERGENCY_SERVICES.filter(service => {
      const distance = this.calculateDistance(location.coordinates, service.location.coordinates);
      return distance <= radiusKm;
    });
  }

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

  private calculateServiceAvailability(services: EmergencyService[]): number {
    if (services.length === 0) return 1;
    
    const availabilityScores = {
      '24/7': 10,
      'day_only': 6,
      'limited': 3
    };
    
    const avgScore = services.reduce((sum, service) => {
      return sum + availabilityScores[service.availability];
    }, 0) / services.length;
    
    return Math.round(avgScore * 10) / 10;
  }

  private calculateAverageRoadCondition(route: Route): number {
    const conditionScores = route.segments.map(segment => 
      this.getRoadConditionBaseScore(segment.roadCondition)
    );
    
    return conditionScores.reduce((sum, score) => sum + score, 0) / conditionScores.length;
  }

  private calculateTrafficDiscipline(route: Route): number {
    // Estimate traffic discipline based on traffic levels and road conditions
    let totalScore = 0;
    
    for (const segment of route.segments) {
      let score = 7; // Base score
      
      // Heavy traffic usually means better discipline due to slower speeds
      if (segment.trafficLevel === 'heavy' || segment.trafficLevel === 'severe') {
        score += 1;
      } else if (segment.trafficLevel === 'light') {
        score -= 1; // Higher speeds, potentially more aggressive driving
      }
      
      // Better roads usually have better discipline
      if (segment.roadCondition === 'excellent' || segment.roadCondition === 'good') {
        score += 1;
      } else if (segment.roadCondition === 'poor' || segment.roadCondition === 'dangerous') {
        score -= 2;
      }
      
      totalScore += Math.max(1, Math.min(10, score));
    }
    
    return totalScore / route.segments.length;
  }

  private calculateVisibility(route: Route, options: SafetyAssessmentOptions): number {
    let baseScore = 8;
    
    // Adjust for weather
    if (options.weatherConditions === 'fog') baseScore -= 4;
    else if (options.weatherConditions === 'rain') baseScore -= 2;
    else if (options.weatherConditions === 'storm') baseScore -= 3;
    
    // Adjust for time of day
    if (options.timeOfDay === 'night') baseScore -= 2;
    else if (options.timeOfDay === 'evening') baseScore -= 1;
    
    // Adjust for road conditions (poor roads may have poor lighting/signage)
    const avgRoadCondition = this.calculateAverageRoadCondition(route);
    if (avgRoadCondition < 5) baseScore -= 1;
    
    return Math.max(1, Math.min(10, baseScore));
  }
}