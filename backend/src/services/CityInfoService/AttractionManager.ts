import { Attraction, GeoPoint } from '../../../../shared/src/types/City';
import { GeographicService } from './GeographicService';

export interface AttractionFilters {
  category?: 'historical' | 'religious' | 'natural' | 'cultural' | 'modern';
  maxDistance?: number; // from city center in km
  hasEntryFee?: boolean;
  minDuration?: number; // in hours
  maxDuration?: number; // in hours
  accessibility?: 'high' | 'medium' | 'low';
}

export interface TouristDurationEstimate {
  attraction: Attraction;
  estimatedHours: number;
  factors: {
    size: 'small' | 'medium' | 'large';
    complexity: 'simple' | 'moderate' | 'complex';
    interactivity: 'low' | 'medium' | 'high';
  };
  recommendations: string[];
}

export interface HiddenGem {
  id: string;
  name: string;
  description: string;
  location: GeoPoint;
  category: string;
  whyHidden: string;
  bestTimeToVisit: string;
  accessInstructions: string;
  localTips: string[];
  difficulty: 'easy' | 'moderate' | 'challenging';
}

export interface LocalRecommendation {
  id: string;
  title: string;
  description: string;
  category: 'food' | 'activity' | 'shopping' | 'cultural' | 'nature';
  location?: GeoPoint;
  cost: 'free' | 'budget' | 'moderate' | 'expensive';
  duration: string;
  localInsight: string;
  bestTime: string;
  tips: string[];
}

export class AttractionManager {
  /**
   * Filter attractions based on criteria
   */
  static filterAttractions(attractions: Attraction[], filters: AttractionFilters, cityCenter: GeoPoint): Attraction[] {
    return attractions.filter(attraction => {
      // Category filter
      if (filters.category && attraction.category !== filters.category) {
        return false;
      }

      // Distance filter
      if (filters.maxDistance) {
        const distance = GeographicService.calculateDistance(cityCenter, attraction.coordinates);
        if (distance > filters.maxDistance) {
          return false;
        }
      }

      // Entry fee filter
      if (filters.hasEntryFee !== undefined) {
        const hasEntryFee = attraction.entryFee !== undefined && attraction.entryFee.amount > 0;
        if (filters.hasEntryFee !== hasEntryFee) {
          return false;
        }
      }

      // Duration filters
      const durationHours = this.parseDurationToHours(attraction.estimatedDuration);
      if (filters.minDuration && durationHours < filters.minDuration) {
        return false;
      }
      if (filters.maxDuration && durationHours > filters.maxDuration) {
        return false;
      }

      // Accessibility filter
      if (filters.accessibility) {
        const accessibilityLevel = this.assessAccessibilityLevel(attraction.accessibility);
        if (accessibilityLevel !== filters.accessibility) {
          return false;
        }
      }

      return true;
    });
  }

  /**
   * Sort attractions by various criteria
   */
  static sortAttractions(
    attractions: Attraction[], 
    sortBy: 'name' | 'category' | 'distance' | 'duration' | 'popularity',
    cityCenter: GeoPoint,
    order: 'asc' | 'desc' = 'asc'
  ): Attraction[] {
    const sorted = [...attractions].sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'category':
          comparison = a.category.localeCompare(b.category);
          break;
        case 'distance':
          const distanceA = GeographicService.calculateDistance(cityCenter, a.coordinates);
          const distanceB = GeographicService.calculateDistance(cityCenter, b.coordinates);
          comparison = distanceA - distanceB;
          break;
        case 'duration':
          const durationA = this.parseDurationToHours(a.estimatedDuration);
          const durationB = this.parseDurationToHours(b.estimatedDuration);
          comparison = durationA - durationB;
          break;
        case 'popularity':
          // Assume free attractions are more popular, then by category preference
          const popularityA = this.getPopularityScore(a);
          const popularityB = this.getPopularityScore(b);
          comparison = popularityB - popularityA; // Higher score first
          break;
      }

      return order === 'desc' ? -comparison : comparison;
    });

    return sorted;
  }

  /**
   * Estimate tourist duration for attractions
   */
  static estimateTouristDuration(attractions: Attraction[]): TouristDurationEstimate[] {
    return attractions.map(attraction => {
      const baseHours = this.parseDurationToHours(attraction.estimatedDuration);
      
      // Determine factors that affect duration
      const factors = this.analyzeDurationFactors(attraction);
      
      // Adjust base duration based on factors
      let adjustedHours = baseHours;
      
      // Size adjustment
      if (factors.size === 'large') adjustedHours *= 1.3;
      else if (factors.size === 'small') adjustedHours *= 0.8;
      
      // Complexity adjustment
      if (factors.complexity === 'complex') adjustedHours *= 1.2;
      else if (factors.complexity === 'simple') adjustedHours *= 0.9;
      
      // Interactivity adjustment
      if (factors.interactivity === 'high') adjustedHours *= 1.1;
      else if (factors.interactivity === 'low') adjustedHours *= 0.9;

      const recommendations = this.generateDurationRecommendations(attraction, factors, adjustedHours);

      return {
        attraction,
        estimatedHours: Math.round(adjustedHours * 10) / 10, // Round to 1 decimal
        factors,
        recommendations
      };
    });
  }

  /**
   * Generate hidden gems recommendations
   */
  static generateHiddenGems(cityName: string): HiddenGem[] {
    // This would typically come from a database or external service
    // For now, we'll generate some example hidden gems based on common patterns in Maharashtra
    const hiddenGems: HiddenGem[] = [
      {
        id: `${cityName.toLowerCase()}-hidden-1`,
        name: `Local Artisan Quarter`,
        description: `Traditional craftsmen working in age-old techniques, away from tourist crowds`,
        location: { lat: 0, lng: 0 }, // Would be populated with actual coordinates
        category: 'cultural',
        whyHidden: 'Located in residential area, not well-marked for tourists',
        bestTimeToVisit: 'Morning hours (9 AM - 12 PM) when artisans are most active',
        accessInstructions: 'Take local bus or auto-rickshaw, ask locals for directions',
        localTips: [
          'Carry cash for small purchases',
          'Learn a few Marathi phrases to connect with artisans',
          'Respect their work space and ask before taking photos'
        ],
        difficulty: 'moderate'
      },
      {
        id: `${cityName.toLowerCase()}-hidden-2`,
        name: `Heritage Step Well`,
        description: `Ancient water conservation structure with intricate architecture`,
        location: { lat: 0, lng: 0 },
        category: 'historical',
        whyHidden: 'Not maintained as tourist site, requires local knowledge to find',
        bestTimeToVisit: 'Early morning or late afternoon for best lighting',
        accessInstructions: 'Walk from main market area, follow narrow lanes',
        localTips: [
          'Wear comfortable shoes for uneven surfaces',
          'Bring water and snacks',
          'Be careful near water areas'
        ],
        difficulty: 'easy'
      }
    ];

    return hiddenGems;
  }

  /**
   * Generate local recommendations
   */
  static generateLocalRecommendations(cityName: string): LocalRecommendation[] {
    const recommendations: LocalRecommendation[] = [
      {
        id: `${cityName.toLowerCase()}-rec-1`,
        title: 'Morning Chai at Local Tapri',
        description: 'Experience authentic local tea culture at neighborhood tea stalls',
        category: 'food',
        cost: 'budget',
        duration: '30 minutes',
        localInsight: 'Locals gather here for morning news and community discussions',
        bestTime: '6:00 AM - 9:00 AM',
        tips: [
          'Try the local biscuits with tea',
          'Engage in friendly conversation with regulars',
          'Learn how locals take their tea preferences'
        ]
      },
      {
        id: `${cityName.toLowerCase()}-rec-2`,
        title: 'Evening Walk in Residential Areas',
        description: 'Observe daily life and local architecture in residential neighborhoods',
        category: 'cultural',
        cost: 'free',
        duration: '1-2 hours',
        localInsight: 'Best way to understand how locals live and interact',
        bestTime: '5:00 PM - 7:00 PM',
        tips: [
          'Respect privacy of residents',
          'Greet people with "Namaskar"',
          'Notice the variety in house designs and decorations'
        ]
      },
      {
        id: `${cityName.toLowerCase()}-rec-3`,
        title: 'Local Market Shopping',
        description: 'Shop for authentic local products and interact with vendors',
        category: 'shopping',
        cost: 'moderate',
        duration: '2-3 hours',
        localInsight: 'Markets are social hubs where community bonds are strengthened',
        bestTime: 'Morning hours for fresh produce, evening for general items',
        tips: [
          'Learn basic bargaining phrases in Marathi',
          'Carry a cloth bag for purchases',
          'Try seasonal fruits and local specialties'
        ]
      }
    ];

    return recommendations;
  }

  /**
   * Create a suggested itinerary based on attractions and time available
   */
  static createItinerary(
    attractions: Attraction[], 
    availableHours: number, 
    cityCenter: GeoPoint,
    preferences?: {
      categories?: string[];
      maxTravelTime?: number;
      includeHiddenGems?: boolean;
    }
  ): {
    itinerary: Array<{
      attraction: Attraction;
      startTime: string;
      duration: number;
      travelTime: number;
    }>;
    totalDuration: number;
    recommendations: string[];
  } {
    // Filter attractions based on preferences
    let filteredAttractions = attractions;
    if (preferences?.categories) {
      filteredAttractions = attractions.filter(a => 
        preferences.categories!.includes(a.category)
      );
    }

    // Sort by distance to minimize travel time
    const sortedAttractions = this.sortAttractions(filteredAttractions, 'distance', cityCenter);
    
    // Build itinerary within time constraints
    const itinerary: Array<{
      attraction: Attraction;
      startTime: string;
      duration: number;
      travelTime: number;
    }> = [];

    let currentTime = 9; // Start at 9 AM
    let totalUsedTime = 0;
    let lastLocation = cityCenter;

    for (const attraction of sortedAttractions) {
      const duration = this.parseDurationToHours(attraction.estimatedDuration);
      const travelTime = GeographicService.calculateDistance(lastLocation, attraction.coordinates) * 0.5; // Assume 30 min per km
      
      if (totalUsedTime + duration + travelTime <= availableHours) {
        currentTime += travelTime;
        
        itinerary.push({
          attraction,
          startTime: this.formatTime(currentTime),
          duration,
          travelTime
        });

        currentTime += duration;
        totalUsedTime += duration + travelTime;
        lastLocation = attraction.coordinates;
      }
    }

    const recommendations = this.generateItineraryRecommendations(itinerary, availableHours - totalUsedTime);

    return {
      itinerary,
      totalDuration: totalUsedTime,
      recommendations
    };
  }

  // Helper methods

  private static parseDurationToHours(duration: string): number {
    // Parse duration strings like "2-3 hours", "1 hour", "30 minutes"
    const hourMatch = duration.match(/(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*hours?/i);
    const minuteMatch = duration.match(/(\d+)\s*(?:-\s*(\d+))?\s*minutes?/i);

    if (hourMatch) {
      const min = parseFloat(hourMatch[1]);
      const max = hourMatch[2] ? parseFloat(hourMatch[2]) : min;
      return (min + max) / 2;
    }

    if (minuteMatch) {
      const min = parseInt(minuteMatch[1]);
      const max = minuteMatch[2] ? parseInt(minuteMatch[2]) : min;
      return ((min + max) / 2) / 60;
    }

    return 2; // Default 2 hours if parsing fails
  }

  private static assessAccessibilityLevel(accessibility: string): 'high' | 'medium' | 'low' {
    const lower = accessibility.toLowerCase();
    if (lower.includes('wheelchair') || lower.includes('accessible') || lower.includes('easy')) {
      return 'high';
    }
    if (lower.includes('limited') || lower.includes('stairs') || lower.includes('moderate')) {
      return 'medium';
    }
    return 'low';
  }

  private static getPopularityScore(attraction: Attraction): number {
    let score = 0;
    
    // Free attractions are more popular
    if (!attraction.entryFee || attraction.entryFee.amount === 0) score += 3;
    
    // Category popularity (subjective weights)
    const categoryScores = {
      'historical': 4,
      'religious': 3,
      'cultural': 4,
      'natural': 5,
      'modern': 2
    };
    score += categoryScores[attraction.category] || 2;
    
    // Shorter duration attractions are more accessible
    const duration = this.parseDurationToHours(attraction.estimatedDuration);
    if (duration <= 2) score += 2;
    else if (duration <= 4) score += 1;
    
    return score;
  }

  private static analyzeDurationFactors(attraction: Attraction): {
    size: 'small' | 'medium' | 'large';
    complexity: 'simple' | 'moderate' | 'complex';
    interactivity: 'low' | 'medium' | 'high';
  } {
    const description = attraction.description.toLowerCase();
    
    // Determine size based on description keywords
    let size: 'small' | 'medium' | 'large' = 'medium';
    if (description.includes('small') || description.includes('compact')) size = 'small';
    if (description.includes('large') || description.includes('vast') || description.includes('complex')) size = 'large';
    
    // Determine complexity
    let complexity: 'simple' | 'moderate' | 'complex' = 'moderate';
    if (description.includes('simple') || description.includes('basic')) complexity = 'simple';
    if (description.includes('complex') || description.includes('intricate') || description.includes('detailed')) complexity = 'complex';
    
    // Determine interactivity
    let interactivity: 'low' | 'medium' | 'high' = 'medium';
    if (description.includes('museum') || description.includes('gallery')) interactivity = 'high';
    if (description.includes('view') || description.includes('monument')) interactivity = 'low';
    
    return { size, complexity, interactivity };
  }

  private static generateDurationRecommendations(
    attraction: Attraction, 
    factors: any, 
    estimatedHours: number
  ): string[] {
    const recommendations: string[] = [];
    
    if (estimatedHours > 4) {
      recommendations.push('Plan for a full day visit with breaks');
      recommendations.push('Bring snacks and water');
    } else if (estimatedHours > 2) {
      recommendations.push('Allow half a day for comfortable exploration');
    } else {
      recommendations.push('Can be combined with other nearby attractions');
    }
    
    if (factors.interactivity === 'high') {
      recommendations.push('Interactive experience - allow extra time for engagement');
    }
    
    if (attraction.category === 'religious') {
      recommendations.push('Check opening hours and dress code requirements');
    }
    
    return recommendations;
  }

  private static formatTime(hours: number): string {
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    const period = wholeHours >= 12 ? 'PM' : 'AM';
    const displayHours = wholeHours > 12 ? wholeHours - 12 : wholeHours === 0 ? 12 : wholeHours;
    
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  }

  private static generateItineraryRecommendations(itinerary: any[], remainingTime: number): string[] {
    const recommendations: string[] = [];
    
    if (remainingTime > 2) {
      recommendations.push('You have extra time - consider adding a local restaurant or market visit');
    }
    
    if (itinerary.length > 3) {
      recommendations.push('Busy itinerary - consider transportation between attractions');
    }
    
    recommendations.push('Start early to make the most of your day');
    recommendations.push('Keep some flexibility for spontaneous discoveries');
    
    return recommendations;
  }
}