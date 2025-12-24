import { GeoPoint, ClimateInfo, Season, Accessibility } from '../../../../shared/src/types/City';

export interface WeatherCondition {
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  description: string;
}

export interface SeasonalRecommendation {
  season: string;
  months: string[];
  suitability: 'excellent' | 'good' | 'fair' | 'poor';
  reasons: string[];
  activities: string[];
  packingTips: string[];
}

export interface AccessibilityAssessment {
  overallRating: number; // 1-10 scale
  airConnectivity: {
    rating: number;
    nearestAirport: string;
    distance: number;
    flightFrequency: string;
  };
  railConnectivity: {
    rating: number;
    majorStations: string[];
    trainFrequency: string;
  };
  roadConnectivity: {
    rating: number;
    majorHighways: string[];
    roadCondition: string;
  };
  recommendations: string[];
}

export class GeographicService {
  /**
   * Calculate distance between two geographic points using Haversine formula
   */
  static calculateDistance(point1: GeoPoint, point2: GeoPoint): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (point2.lat - point1.lat) * Math.PI / 180;
    const dLng = (point2.lng - point1.lng) * Math.PI / 180;
    
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(point1.lat * Math.PI / 180) * Math.cos(point2.lat * Math.PI / 180) *
      Math.sin(dLng/2) * Math.sin(dLng/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  /**
   * Determine the current season based on date and location
   */
  static getCurrentSeason(date: Date, climate: ClimateInfo): Season | null {
    const month = date.toLocaleString('en-US', { month: 'long' }).toLowerCase();
    
    return climate.seasons.find(season => 
      season.months.some(seasonMonth => 
        seasonMonth.toLowerCase().includes(month) || month.includes(seasonMonth.toLowerCase())
      )
    ) || null;
  }

  /**
   * Get seasonal recommendations for visiting a city
   */
  static getSeasonalRecommendations(climate: ClimateInfo): SeasonalRecommendation[] {
    return climate.seasons.map(season => {
      const avgTemp = (season.temperature.min + season.temperature.max) / 2;
      let suitability: 'excellent' | 'good' | 'fair' | 'poor';
      const reasons: string[] = [];
      const activities: string[] = [];
      const packingTips: string[] = [];

      // Determine suitability based on temperature and rainfall
      if (avgTemp >= 20 && avgTemp <= 30 && season.rainfall < 100) {
        suitability = 'excellent';
        reasons.push('Pleasant temperature and low rainfall');
        activities.push('Outdoor sightseeing', 'Photography', 'Walking tours');
        packingTips.push('Light cotton clothing', 'Comfortable walking shoes');
      } else if (avgTemp >= 15 && avgTemp <= 35 && season.rainfall < 200) {
        suitability = 'good';
        reasons.push('Moderate weather conditions');
        activities.push('Indoor attractions', 'Cultural sites', 'Museums');
        packingTips.push('Layered clothing', 'Light jacket for evenings');
      } else if (season.rainfall > 300) {
        suitability = 'poor';
        reasons.push('Heavy monsoon season');
        activities.push('Indoor activities', 'Monsoon festivals');
        packingTips.push('Waterproof clothing', 'Umbrella', 'Quick-dry fabrics');
      } else {
        suitability = 'fair';
        reasons.push('Manageable weather with some limitations');
        activities.push('Early morning or evening activities');
        packingTips.push('Weather-appropriate clothing');
      }

      // Add temperature-specific recommendations
      if (avgTemp > 35) {
        reasons.push('Very hot weather');
        packingTips.push('Sun protection', 'Hydration essentials', 'Light colors');
      } else if (avgTemp < 15) {
        reasons.push('Cool weather');
        packingTips.push('Warm clothing', 'Layers for temperature variation');
      }

      return {
        season: season.name,
        months: season.months,
        suitability,
        reasons,
        activities,
        packingTips
      };
    });
  }

  /**
   * Determine the best time to visit based on climate data
   */
  static getBestVisitTime(climate: ClimateInfo): {
    bestMonths: string[];
    reason: string;
    alternativeMonths: string[];
    avoidMonths: string[];
  } {
    const recommendations = this.getSeasonalRecommendations(climate);
    
    const excellent = recommendations.filter(r => r.suitability === 'excellent');
    const good = recommendations.filter(r => r.suitability === 'good');
    const poor = recommendations.filter(r => r.suitability === 'poor');

    const bestMonths = excellent.length > 0 
      ? excellent.flatMap(r => r.months)
      : good.flatMap(r => r.months);

    const alternativeMonths = excellent.length > 0 
      ? good.flatMap(r => r.months)
      : [];

    const avoidMonths = poor.flatMap(r => r.months);

    const reason = excellent.length > 0
      ? `Optimal weather conditions with ${excellent.map(r => r.reasons.join(', ')).join('; ')}`
      : good.length > 0
      ? `Good weather conditions with ${good.map(r => r.reasons.join(', ')).join('; ')}`
      : 'Weather conditions vary throughout the year';

    return {
      bestMonths,
      reason,
      alternativeMonths,
      avoidMonths
    };
  }

  /**
   * Check if current date falls within monsoon period
   */
  static isMonsooonSeason(date: Date, climate: ClimateInfo): boolean {
    const currentMonth = date.getMonth() + 1; // JavaScript months are 0-indexed
    const currentDay = date.getDate();
    
    const monsoonStart = new Date(climate.monsoonPeriod.start);
    const monsoonEnd = new Date(climate.monsoonPeriod.end);
    
    const startMonth = monsoonStart.getMonth() + 1;
    const startDay = monsoonStart.getDate();
    const endMonth = monsoonEnd.getMonth() + 1;
    const endDay = monsoonEnd.getDate();

    // Handle monsoon period that spans across year boundary
    if (startMonth > endMonth) {
      return (currentMonth > startMonth || 
              (currentMonth === startMonth && currentDay >= startDay) ||
              currentMonth < endMonth ||
              (currentMonth === endMonth && currentDay <= endDay));
    } else {
      return (currentMonth > startMonth || 
              (currentMonth === startMonth && currentDay >= startDay)) &&
             (currentMonth < endMonth || 
              (currentMonth === endMonth && currentDay <= endDay));
    }
  }

  /**
   * Assess accessibility of a city based on transportation infrastructure
   */
  static assessAccessibility(accessibility: Accessibility): AccessibilityAssessment {
    // Air connectivity assessment
    const airportCount = accessibility.airports.length;
    const nearestAirport = accessibility.airports.reduce((nearest, airport) => 
      airport.distance < nearest.distance ? airport : nearest
    , accessibility.airports[0] || { distance: Infinity, name: 'None', code: '', connectivity: '' });

    const airRating = airportCount === 0 ? 1 :
                     nearestAirport.distance <= 50 ? 9 :
                     nearestAirport.distance <= 100 ? 7 :
                     nearestAirport.distance <= 200 ? 5 : 3;

    // Rail connectivity assessment
    const majorStations = accessibility.railwayStations
      .filter(station => station.category === 'major' || station.category === 'junction')
      .map(station => station.name);
    
    const railRating = accessibility.railwayStations.length === 0 ? 1 :
                      majorStations.length >= 2 ? 9 :
                      majorStations.length === 1 ? 7 :
                      accessibility.railwayStations.length >= 2 ? 5 : 3;

    // Road connectivity assessment
    const nationalHighways = accessibility.highways.filter(h => h.type === 'national').length;
    const expressways = accessibility.highways.filter(h => h.type === 'expressway').length;
    
    const roadRating = (nationalHighways + expressways * 2) >= 3 ? 9 :
                      (nationalHighways + expressways) >= 2 ? 7 :
                      accessibility.highways.length >= 1 ? 5 : 3;

    const overallRating = Math.round((airRating + railRating + roadRating) / 3);

    // Generate recommendations
    const recommendations: string[] = [];
    
    if (airRating < 5) {
      recommendations.push(`Consider flying to ${nearestAirport.name} (${nearestAirport.distance}km away) and taking ground transport`);
    }
    
    if (railRating >= 7) {
      recommendations.push('Excellent rail connectivity - trains are recommended for comfortable travel');
    } else if (railRating < 5) {
      recommendations.push('Limited rail options - consider road transport or nearby major stations');
    }
    
    if (roadRating >= 7) {
      recommendations.push('Well-connected by highways - road travel is convenient');
    } else if (roadRating < 5) {
      recommendations.push('Road connectivity may be limited - check route conditions before travel');
    }

    return {
      overallRating,
      airConnectivity: {
        rating: airRating,
        nearestAirport: nearestAirport.name || 'None available',
        distance: nearestAirport.distance || 0,
        flightFrequency: nearestAirport.connectivity || 'Not available'
      },
      railConnectivity: {
        rating: railRating,
        majorStations,
        trainFrequency: majorStations.length > 0 ? 'Regular services available' : 'Limited services'
      },
      roadConnectivity: {
        rating: roadRating,
        majorHighways: accessibility.highways.map(h => `${h.number} (${h.name})`),
        roadCondition: accessibility.highways.length > 0 ? 'Generally good' : 'Variable conditions'
      },
      recommendations
    };
  }

  /**
   * Get climate summary for a city
   */
  static getClimateSummary(climate: ClimateInfo): {
    overview: string;
    temperatureRange: { min: number; max: number };
    rainfallPattern: string;
    bestVisitingSeason: string;
    monsoonWarning?: string;
  } {
    const allTemps = climate.seasons.flatMap(s => [s.temperature.min, s.temperature.max]);
    const minTemp = Math.min(...allTemps);
    const maxTemp = Math.max(...allTemps);
    
    const totalRainfall = climate.seasons.reduce((sum, season) => sum + season.rainfall, 0);
    const avgRainfall = totalRainfall / climate.seasons.length;
    
    let rainfallPattern: string;
    if (avgRainfall < 50) {
      rainfallPattern = 'Low rainfall throughout the year';
    } else if (avgRainfall < 150) {
      rainfallPattern = 'Moderate rainfall with seasonal variation';
    } else {
      rainfallPattern = 'High rainfall, especially during monsoon season';
    }

    const overview = `${climate.seasons.length} distinct seasons with temperatures ranging from ${minTemp}°C to ${maxTemp}°C. ${rainfallPattern}.`;
    
    const monsoonWarning = avgRainfall > 200 
      ? 'Heavy monsoon rains may affect travel plans during monsoon season'
      : undefined;

    return {
      overview,
      temperatureRange: { min: minTemp, max: maxTemp },
      rainfallPattern,
      bestVisitingSeason: climate.bestVisitTime,
      monsoonWarning
    };
  }

  /**
   * Calculate elevation category and its implications
   */
  static getElevationInfo(elevation: number): {
    category: 'sea-level' | 'low' | 'moderate' | 'high' | 'very-high';
    description: string;
    implications: string[];
  } {
    let category: 'sea-level' | 'low' | 'moderate' | 'high' | 'very-high';
    let description: string;
    const implications: string[] = [];

    if (elevation <= 100) {
      category = 'sea-level';
      description = 'Near sea level';
      implications.push('Warm and humid climate', 'Good for most travelers');
    } else if (elevation <= 500) {
      category = 'low';
      description = 'Low elevation';
      implications.push('Mild climate variation', 'Comfortable for all age groups');
    } else if (elevation <= 1500) {
      category = 'moderate';
      description = 'Moderate elevation';
      implications.push('Cooler temperatures', 'Pleasant climate', 'May need light warm clothing');
    } else if (elevation <= 3000) {
      category = 'high';
      description = 'High elevation';
      implications.push('Significantly cooler climate', 'Possible altitude effects for some', 'Warm clothing recommended');
    } else {
      category = 'very-high';
      description = 'Very high elevation';
      implications.push('Cold climate', 'Altitude acclimatization may be needed', 'Heavy warm clothing essential');
    }

    return { category, description, implications };
  }
}