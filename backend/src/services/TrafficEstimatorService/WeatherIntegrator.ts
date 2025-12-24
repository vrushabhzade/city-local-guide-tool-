import { 
  WeatherImpactAssessment, 
  WeatherImpact, 
  Route, 
  Location,
  TravelRecommendation 
} from '../../../../shared/src/types/Traffic';

export interface WeatherData {
  location: Location;
  current: {
    temperature: number; // Celsius
    humidity: number; // Percentage
    visibility: number; // Kilometers
    windSpeed: number; // km/h
    condition: string;
    pressure: number; // hPa
    uvIndex: number;
  };
  forecast: {
    hourly: HourlyForecast[];
    daily: DailyForecast[];
  };
  alerts: WeatherAlert[];
}

export interface HourlyForecast {
  time: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  precipitationChance: number;
  visibility: number;
}

export interface DailyForecast {
  date: string;
  minTemp: number;
  maxTemp: number;
  condition: string;
  precipitationChance: number;
  windSpeed: number;
  sunrise: string;
  sunset: string;
}

export interface WeatherAlert {
  type: 'thunderstorm' | 'heavy_rain' | 'fog' | 'cyclone' | 'heat_wave' | 'cold_wave';
  severity: 'minor' | 'moderate' | 'severe' | 'extreme';
  description: string;
  startTime: string;
  endTime: string;
  affectedAreas: string[];
}

export interface MonsoonData {
  season: 'pre_monsoon' | 'monsoon' | 'post_monsoon' | 'winter';
  intensity: 'light' | 'moderate' | 'heavy' | 'very_heavy';
  expectedDuration: string;
  peakMonths: string[];
  averageRainfall: number; // mm
  floodRiskAreas: string[];
}

export class WeatherIntegrator {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  // Note: API key is defined for future integration with weather services
  // private readonly WEATHER_API_KEY = process.env.WEATHER_API_KEY; // For future API integration
  private readonly WEATHER_CACHE_TTL = 30 * 60 * 1000; // 30 minutes
  private weatherCache = new Map<string, { data: WeatherData; timestamp: number }>();

  // Maharashtra monsoon patterns
  private readonly MONSOON_PATTERNS: Record<string, MonsoonData> = {
    mumbai: {
      season: 'monsoon',
      intensity: 'very_heavy',
      expectedDuration: 'June to September',
      peakMonths: ['July', 'August'],
      averageRainfall: 2200,
      floodRiskAreas: ['Sion', 'Kurla', 'Andheri', 'Malad', 'Dahisar']
    },
    pune: {
      season: 'monsoon',
      intensity: 'moderate',
      expectedDuration: 'June to September',
      peakMonths: ['July', 'August'],
      averageRainfall: 722,
      floodRiskAreas: ['Sinhagad Road', 'Katraj', 'Warje']
    },
    nagpur: {
      season: 'monsoon',
      intensity: 'moderate',
      expectedDuration: 'June to September',
      peakMonths: ['July', 'August'],
      averageRainfall: 1205,
      floodRiskAreas: ['Nag River areas', 'Pench River areas']
    }
  };

  /**
   * Assess weather impact on travel for a route
   */
  async assessWeatherImpact(
    route: Route,
    departureTime?: Date
  ): Promise<WeatherImpactAssessment> {
    const currentTime = departureTime || new Date();
    
    // Get weather data for route start point
    const startLocation = route.segments[0]?.start;
    if (!startLocation) {
      throw new Error('Route must have at least one segment');
    }

    const weatherData = await this.getWeatherData(startLocation);
    const currentWeather = weatherData.current;
    
    // Assess impact level
    const impact = this.calculateWeatherImpact(currentWeather, route);
    
    // Generate recommendations
    const recommendations = this.generateWeatherRecommendations(weatherData, route, impact);
    
    // Generate warnings
    const warnings = this.generateWeatherWarnings(weatherData, route);
    
    // Suggest alternative timings
    const alternativeTimings = this.suggestAlternativeTimings(weatherData, currentTime);

    return {
      currentWeather,
      impact,
      recommendations,
      warnings,
      alternativeTimings
    };
  }

  /**
   * Get monsoon impact assessment for seasonal travel
   */
  getMonsoonImpact(location: Location, month: number): {
    impact: WeatherImpact;
    recommendations: string[];
    floodRisk: boolean;
    alternativeRoutes: string[];
  } {
    const cityName = this.extractCityName(location.name);
    const monsoonData = this.MONSOON_PATTERNS[cityName.toLowerCase()];
    
    if (!monsoonData) {
      return {
        impact: 'minimal',
        recommendations: ['Check local weather conditions before travel'],
        floodRisk: false,
        alternativeRoutes: []
      };
    }

    const isMonsoonMonth = this.isMonsoonMonth(month);
    const isPeakMonsoon = monsoonData.peakMonths.some(m => 
      this.getMonthNumber(m) === month
    );

    let impact: WeatherImpact = 'minimal';
    const recommendations: string[] = [];
    let floodRisk = false;

    if (isPeakMonsoon) {
      impact = monsoonData.intensity === 'very_heavy' ? 'severe' : 'moderate';
      floodRisk = true;
      recommendations.push('Avoid travel during peak monsoon hours (evening)');
      recommendations.push('Check flood warnings before departure');
      recommendations.push('Carry emergency supplies and waterproof gear');
    } else if (isMonsoonMonth) {
      impact = 'moderate';
      recommendations.push('Monitor weather forecasts closely');
      recommendations.push('Plan for potential delays due to rain');
    }

    const alternativeRoutes = floodRisk ? this.getFloodAlternativeRoutes(cityName) : [];

    return {
      impact,
      recommendations,
      floodRisk,
      alternativeRoutes
    };
  }

  /**
   * Generate weather-based travel recommendations
   */
  generateTravelRecommendations(
    route: Route,
    weatherData: WeatherData,
    departureTime: Date
  ): TravelRecommendation[] {
    const recommendations: TravelRecommendation[] = [];
    
    // Temperature-based recommendations
    if (weatherData.current.temperature > 40) {
      recommendations.push({
        type: 'weather',
        priority: 'high',
        message: 'Extreme heat conditions - avoid midday travel',
        reasoning: `Temperature is ${weatherData.current.temperature}°C, which can cause heat exhaustion`,
        actionRequired: true
      });
    }

    // Visibility-based recommendations
    if (weatherData.current.visibility < 1) {
      recommendations.push({
        type: 'weather',
        priority: 'critical',
        message: 'Extremely poor visibility - consider postponing travel',
        reasoning: `Visibility is only ${weatherData.current.visibility}km, creating dangerous driving conditions`,
        actionRequired: true
      });
    } else if (weatherData.current.visibility < 5) {
      recommendations.push({
        type: 'weather',
        priority: 'high',
        message: 'Reduced visibility - drive with extreme caution',
        reasoning: `Visibility is ${weatherData.current.visibility}km, requiring reduced speed and increased following distance`,
        actionRequired: true
      });
    }

    // Wind-based recommendations
    if (weatherData.current.windSpeed > 50) {
      recommendations.push({
        type: 'weather',
        priority: 'high',
        message: 'High wind conditions - avoid two-wheelers',
        reasoning: `Wind speed is ${weatherData.current.windSpeed} km/h, which can affect vehicle stability`,
        actionRequired: true
      });
    }

    // Precipitation recommendations
    const nextHourForecast = weatherData.forecast.hourly[0];
    if (nextHourForecast && nextHourForecast.precipitationChance > 70) {
      recommendations.push({
        type: 'weather',
        priority: 'medium',
        message: 'Heavy rain expected - prepare for wet conditions',
        reasoning: `${nextHourForecast.precipitationChance}% chance of precipitation in the next hour`,
        actionRequired: false
      });
    }

    // Alert-based recommendations
    weatherData.alerts.forEach(alert => {
      let priority: TravelRecommendation['priority'] = 'medium';
      if (alert.severity === 'severe' || alert.severity === 'extreme') {
        priority = 'critical';
      }

      recommendations.push({
        type: 'weather',
        priority,
        message: `Weather alert: ${alert.description}`,
        reasoning: `${alert.type} alert in effect from ${alert.startTime} to ${alert.endTime}`,
        actionRequired: alert.severity === 'extreme'
      });
    });

    return recommendations;
  }

  /**
   * Get weather data for a location
   */
  private async getWeatherData(location: Location): Promise<WeatherData> {
    const cacheKey = `${location.coordinates.lat}_${location.coordinates.lng}`;
    const cached = this.weatherCache.get(cacheKey);

    // Return cached data if still valid
    if (cached && Date.now() - cached.timestamp < this.WEATHER_CACHE_TTL) {
      return cached.data;
    }

    // In a real implementation, this would call a weather API
    // For now, we'll simulate weather data
    const weatherData = this.simulateWeatherData(location);
    
    // Cache the result
    this.weatherCache.set(cacheKey, {
      data: weatherData,
      timestamp: Date.now()
    });

    return weatherData;
  }

  /**
   * Simulate weather data for demonstration
   */
  private simulateWeatherData(location: Location): WeatherData {
    const now = new Date();
    const month = now.getMonth() + 1;
    
    // Simulate weather based on location and season
    const cityName = this.extractCityName(location.name);
    const isMonsoon = this.isMonsoonMonth(month);
    
    let temperature = 25;
    let humidity = 60;
    let visibility = 10;
    let windSpeed = 15;
    let condition = 'clear';

    // Adjust for monsoon season
    if (isMonsoon) {
      temperature = Math.random() * 10 + 25; // 25-35°C
      humidity = Math.random() * 20 + 70; // 70-90%
      visibility = Math.random() * 8 + 2; // 2-10km
      windSpeed = Math.random() * 20 + 10; // 10-30 km/h
      condition = Math.random() > 0.5 ? 'rain' : 'cloudy';
    } else {
      // Summer/Winter conditions
      if (month >= 3 && month <= 5) { // Summer
        temperature = Math.random() * 15 + 30; // 30-45°C
        humidity = Math.random() * 30 + 40; // 40-70%
        condition = 'clear';
      } else { // Winter
        temperature = Math.random() * 10 + 15; // 15-25°C
        humidity = Math.random() * 20 + 50; // 50-70%
        condition = 'clear';
      }
    }

    // Generate hourly forecast
    const hourlyForecast: HourlyForecast[] = [];
    for (let i = 0; i < 24; i++) {
      const forecastTime = new Date(now.getTime() + i * 60 * 60 * 1000);
      hourlyForecast.push({
        time: forecastTime.toISOString(),
        temperature: temperature + (Math.random() - 0.5) * 5,
        humidity: Math.max(30, Math.min(95, humidity + (Math.random() - 0.5) * 20)),
        windSpeed: Math.max(5, windSpeed + (Math.random() - 0.5) * 10),
        condition: condition,
        precipitationChance: isMonsoon ? Math.random() * 80 : Math.random() * 20,
        visibility: Math.max(1, visibility + (Math.random() - 0.5) * 3)
      });
    }

    // Generate daily forecast
    const dailyForecast: DailyForecast[] = [];
    for (let i = 0; i < 7; i++) {
      const forecastDate = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
      dailyForecast.push({
        date: forecastDate.toISOString().split('T')[0],
        minTemp: temperature - 5,
        maxTemp: temperature + 5,
        condition: condition,
        precipitationChance: isMonsoon ? Math.random() * 70 + 20 : Math.random() * 30,
        windSpeed: windSpeed,
        sunrise: '06:30',
        sunset: '18:30'
      });
    }

    // Generate alerts for severe conditions
    const alerts: WeatherAlert[] = [];
    if (temperature > 42) {
      alerts.push({
        type: 'heat_wave',
        severity: 'severe',
        description: 'Heat wave conditions with temperatures exceeding 42°C',
        startTime: now.toISOString(),
        endTime: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
        affectedAreas: [cityName]
      });
    }

    if (isMonsoon && Math.random() > 0.7) {
      alerts.push({
        type: 'heavy_rain',
        severity: 'moderate',
        description: 'Heavy rainfall expected with possible waterlogging',
        startTime: now.toISOString(),
        endTime: new Date(now.getTime() + 6 * 60 * 60 * 1000).toISOString(),
        affectedAreas: [cityName]
      });
    }

    return {
      location,
      current: {
        temperature,
        humidity,
        visibility,
        windSpeed,
        condition,
        pressure: 1013 + (Math.random() - 0.5) * 20,
        uvIndex: Math.floor(Math.random() * 11)
      },
      forecast: {
        hourly: hourlyForecast,
        daily: dailyForecast
      },
      alerts
    };
  }

  /**
   * Calculate weather impact level
   */
  private calculateWeatherImpact(
    weather: WeatherData['current'],
    route: Route
  ): WeatherImpact {
    let impactScore = 0;

    // Temperature impact
    if (weather.temperature > 45 || weather.temperature < 5) {
      impactScore += 3;
    } else if (weather.temperature > 40 || weather.temperature < 10) {
      impactScore += 2;
    } else if (weather.temperature > 35 || weather.temperature < 15) {
      impactScore += 1;
    }

    // Visibility impact
    if (weather.visibility < 1) {
      impactScore += 4;
    } else if (weather.visibility < 3) {
      impactScore += 3;
    } else if (weather.visibility < 5) {
      impactScore += 2;
    } else if (weather.visibility < 8) {
      impactScore += 1;
    }

    // Wind impact
    if (weather.windSpeed > 60) {
      impactScore += 3;
    } else if (weather.windSpeed > 40) {
      impactScore += 2;
    } else if (weather.windSpeed > 25) {
      impactScore += 1;
    }

    // Condition impact
    if (weather.condition.includes('storm') || weather.condition.includes('cyclone')) {
      impactScore += 4;
    } else if (weather.condition.includes('heavy rain')) {
      impactScore += 3;
    } else if (weather.condition.includes('rain') || weather.condition.includes('fog')) {
      impactScore += 2;
    } else if (weather.condition.includes('cloudy')) {
      impactScore += 1;
    }

    // Convert score to impact level
    if (impactScore >= 8) return 'dangerous';
    if (impactScore >= 6) return 'severe';
    if (impactScore >= 3) return 'moderate';
    if (impactScore >= 1) return 'minimal';
    return 'none';
  }

  /**
   * Generate weather-specific recommendations
   */
  private generateWeatherRecommendations(
    weatherData: WeatherData,
    route: Route,
    impact: WeatherImpact
  ): string[] {
    const recommendations: string[] = [];
    const weather = weatherData.current;

    // General recommendations based on impact level
    if (impact === 'dangerous') {
      recommendations.push('Consider postponing travel due to dangerous weather conditions');
      recommendations.push('If travel is essential, use public transport or wait for conditions to improve');
    } else if (impact === 'severe') {
      recommendations.push('Exercise extreme caution and reduce travel speed significantly');
      recommendations.push('Ensure vehicle is in excellent condition and carry emergency supplies');
    }

    // Specific weather condition recommendations
    if (weather.condition.includes('rain')) {
      recommendations.push('Reduce speed and increase following distance');
      recommendations.push('Use headlights and avoid sudden maneuvers');
      recommendations.push('Check for waterlogged areas and alternative routes');
    }

    if (weather.condition.includes('fog')) {
      recommendations.push('Use fog lights and drive at very low speeds');
      recommendations.push('Follow road markings closely and avoid overtaking');
      recommendations.push('Consider waiting for fog to clear if visibility is extremely poor');
    }

    if (weather.temperature > 40) {
      recommendations.push('Carry extra water and avoid midday travel');
      recommendations.push('Ensure air conditioning is working and vehicle is well-maintained');
      recommendations.push('Take frequent breaks in shaded areas');
    }

    if (weather.windSpeed > 30) {
      recommendations.push('Avoid two-wheelers and high-profile vehicles');
      recommendations.push('Maintain firm grip on steering wheel');
      recommendations.push('Be cautious of crosswinds on bridges and open areas');
    }

    // Alert-based recommendations
    weatherData.alerts.forEach(alert => {
      recommendations.push(`Weather Alert: ${alert.description} - Plan accordingly`);
    });

    return recommendations;
  }

  /**
   * Generate weather warnings
   */
  private generateWeatherWarnings(weatherData: WeatherData, route: Route): string[] {
    const warnings: string[] = [];
    const weather = weatherData.current;

    if (weather.visibility < 2) {
      warnings.push('DANGER: Extremely poor visibility conditions');
    }

    if (weather.temperature > 45) {
      warnings.push('EXTREME HEAT: Risk of heat stroke and vehicle overheating');
    }

    if (weather.windSpeed > 50) {
      warnings.push('HIGH WINDS: Risk of vehicle instability');
    }

    weatherData.alerts.forEach(alert => {
      if (alert.severity === 'severe' || alert.severity === 'extreme') {
        warnings.push(`WEATHER ALERT: ${alert.description.toUpperCase()}`);
      }
    });

    return warnings;
  }

  /**
   * Suggest alternative departure timings based on weather forecast
   */
  private suggestAlternativeTimings(weatherData: WeatherData, currentTime: Date): string[] {
    const alternatives: string[] = [];
    const hourlyForecast = weatherData.forecast.hourly;

    // Find better weather windows in the next 24 hours
    for (let i = 1; i < hourlyForecast.length; i++) {
      const forecast = hourlyForecast[i];
      const forecastTime = new Date(forecast.time);
      
      if (this.isWeatherBetter(forecast, weatherData.current)) {
        const timeString = forecastTime.toLocaleTimeString('en-IN', { 
          hour: '2-digit', 
          minute: '2-digit' 
        });
        alternatives.push(`${timeString} - Better conditions expected`);
        
        if (alternatives.length >= 3) break; // Limit to 3 suggestions
      }
    }

    if (alternatives.length === 0) {
      alternatives.push('No significantly better weather windows found in next 24 hours');
    }

    return alternatives;
  }

  /**
   * Check if forecasted weather is better than current
   */
  private isWeatherBetter(forecast: HourlyForecast, current: WeatherData['current']): boolean {
    const forecastScore = this.calculateWeatherScore(forecast);
    const currentScore = this.calculateWeatherScore({
      temperature: current.temperature,
      visibility: current.visibility,
      windSpeed: current.windSpeed,
      precipitationChance: current.condition.includes('rain') ? 80 : 20
    });

    return forecastScore > currentScore + 2; // Require significant improvement
  }

  /**
   * Calculate weather score for comparison
   */
  private calculateWeatherScore(weather: {
    temperature: number;
    visibility: number;
    windSpeed: number;
    precipitationChance: number;
  }): number {
    let score = 10;

    // Temperature penalty
    if (weather.temperature > 40 || weather.temperature < 10) score -= 3;
    else if (weather.temperature > 35 || weather.temperature < 15) score -= 1;

    // Visibility bonus/penalty
    if (weather.visibility > 8) score += 2;
    else if (weather.visibility < 3) score -= 4;
    else if (weather.visibility < 5) score -= 2;

    // Wind penalty
    if (weather.windSpeed > 40) score -= 3;
    else if (weather.windSpeed > 25) score -= 1;

    // Precipitation penalty
    if (weather.precipitationChance > 70) score -= 3;
    else if (weather.precipitationChance > 40) score -= 1;

    return Math.max(0, score);
  }

  // Helper methods

  private extractCityName(locationName: string): string {
    const cityKeywords = ['mumbai', 'pune', 'nagpur', 'nashik', 'aurangabad', 'solapur', 'kolhapur'];
    const lowerName = locationName.toLowerCase();
    
    for (const city of cityKeywords) {
      if (lowerName.includes(city)) {
        return city;
      }
    }
    
    return 'unknown';
  }

  private isMonsoonMonth(month: number): boolean {
    return month >= 6 && month <= 9; // June to September
  }

  private getMonthNumber(monthName: string): number {
    const months = {
      'january': 1, 'february': 2, 'march': 3, 'april': 4,
      'may': 5, 'june': 6, 'july': 7, 'august': 8,
      'september': 9, 'october': 10, 'november': 11, 'december': 12
    };
    return months[monthName.toLowerCase() as keyof typeof months] || 0;
  }

  private getFloodAlternativeRoutes(cityName: string): string[] {
    const alternatives: Record<string, string[]> = {
      mumbai: [
        'Use Western Express Highway instead of Eastern Express Highway',
        'Avoid Sion-Panvel highway during heavy rains',
        'Consider train travel during peak monsoon'
      ],
      pune: [
        'Avoid Sinhagad Road and use Katraj-Dehu Road bypass',
        'Use Pune-Solapur highway instead of Pune-Satara road',
        'Consider Mumbai-Pune expressway for long-distance travel'
      ],
      nagpur: [
        'Use Ring Road to avoid city center flooding',
        'Avoid areas near Nag River during heavy rains'
      ]
    };

    return alternatives[cityName.toLowerCase()] || [];
  }

  /**
   * Clear weather cache
   */
  clearCache(): void {
    this.weatherCache.clear();
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; oldestEntry: number | null } {
    const now = Date.now();
    let oldestEntry: number | null = null;

    for (const [, value] of this.weatherCache) {
      if (oldestEntry === null || value.timestamp < oldestEntry) {
        oldestEntry = value.timestamp;
      }
    }

    return {
      size: this.weatherCache.size,
      oldestEntry: oldestEntry ? now - oldestEntry : null
    };
  }
}