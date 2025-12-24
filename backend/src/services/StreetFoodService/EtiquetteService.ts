import { StreetFoodModel, StreetFoodDocument } from '../../models/StreetFood';
import { MealTime } from '../../../../shared/src/types/Food';

export interface EatingEtiquette {
  foodId: string;
  generalRules: string[];
  handWashing: {
    before: boolean;
    after: boolean;
    instructions: string[];
  };
  eatingMethod: {
    utensils: string[];
    handEating: boolean;
    instructions: string[];
  };
  sharing: {
    appropriate: boolean;
    guidelines: string[];
  };
  timing: {
    bestTime: string[];
    avoidTime: string[];
  };
  location: {
    streetSide: boolean;
    homeAppropriate: boolean;
    guidelines: string[];
  };
  culturalNotes: string[];
  dosDonts: {
    dos: string[];
    donts: string[];
  };
}

export interface MealTimeCategory {
  time: MealTime;
  foods: string[];
  culturalSignificance: string;
  typicalDuration: string;
  socialAspects: string[];
  accompaniments: string[];
}

export interface SeasonalAvailability {
  foodId: string;
  seasons: Array<{
    name: string;
    months: string[];
    availability: 'peak' | 'available' | 'limited' | 'unavailable';
    qualityNotes: string;
    priceImpact: 'higher' | 'normal' | 'lower';
    culturalRelevance: string;
  }>;
  festivalSpecial: Array<{
    festival: string;
    significance: string;
    preparation: string;
    availability: string;
  }>;
}

export interface CulturalCategory {
  name: string;
  description: string;
  foods: string[];
  significance: string;
  occasions: string[];
  regions: string[];
  socialClass: string[];
  ageGroups: string[];
}

export class EtiquetteService {
  private readonly mealTimeCategories: MealTimeCategory[] = [
    {
      time: 'morning',
      foods: ['poha', 'upma', 'misal pav', 'sabudana khichdi'],
      culturalSignificance: 'Light, energizing foods to start the day',
      typicalDuration: '15-30 minutes',
      socialAspects: ['Family breakfast', 'Quick street-side eating'],
      accompaniments: ['tea', 'coffee', 'fresh lime water']
    },
    {
      time: 'afternoon',
      foods: ['vada pav', 'bhel puri', 'pani puri', 'dosa'],
      culturalSignificance: 'Quick snacks between meals, social eating',
      typicalDuration: '10-20 minutes',
      socialAspects: ['Office break food', 'Social gathering snacks'],
      accompaniments: ['buttermilk', 'fresh juice', 'lassi']
    },
    {
      time: 'evening',
      foods: ['pav bhaji', 'dabeli', 'kachori', 'samosa'],
      culturalSignificance: 'Hearty snacks, social time with family/friends',
      typicalDuration: '20-45 minutes',
      socialAspects: ['Family time', 'Friends gathering', 'Date food'],
      accompaniments: ['tea', 'cold drinks', 'fresh fruit juice']
    },
    {
      time: 'night',
      foods: ['biryani', 'kebabs', 'full meals'],
      culturalSignificance: 'Substantial meals, celebration food',
      typicalDuration: '45-90 minutes',
      socialAspects: ['Family dinner', 'Special occasions', 'Celebrations'],
      accompaniments: ['rice', 'roti', 'raita', 'pickle']
    }
  ];

  private readonly culturalCategories: CulturalCategory[] = [
    {
      name: 'Festival Foods',
      description: 'Special foods prepared during religious and cultural festivals',
      foods: ['modak', 'puran poli', 'shrikhand', 'karanji'],
      significance: 'Religious and cultural importance, community bonding',
      occasions: ['Ganesh Chaturthi', 'Diwali', 'Gudi Padwa', 'Navratri'],
      regions: ['All Maharashtra'],
      socialClass: ['All classes'],
      ageGroups: ['All ages']
    },
    {
      name: 'Street Snacks',
      description: 'Quick, affordable snacks available on streets',
      foods: ['vada pav', 'bhel puri', 'pani puri', 'sev puri'],
      significance: 'Democratic food, accessible to all social classes',
      occasions: ['Daily snacking', 'Quick meals', 'Social gatherings'],
      regions: ['Urban Maharashtra'],
      socialClass: ['All classes'],
      ageGroups: ['Teenagers', 'Adults', 'Working professionals']
    },
    {
      name: 'Traditional Meals',
      description: 'Complete traditional meals with cultural significance',
      foods: ['thali', 'bhakri', 'zunka bhakar', 'pithla bhakri'],
      significance: 'Cultural identity, traditional cooking methods',
      occasions: ['Daily meals', 'Family gatherings', 'Cultural events'],
      regions: ['Rural and urban Maharashtra'],
      socialClass: ['All classes'],
      ageGroups: ['All ages']
    },
    {
      name: 'Monsoon Specials',
      description: 'Foods especially enjoyed during monsoon season',
      foods: ['bhutta', 'pakoda', 'vada pav', 'hot tea'],
      significance: 'Comfort food during rains, social bonding',
      occasions: ['Rainy days', 'Outdoor activities', 'Romantic moments'],
      regions: ['All Maharashtra'],
      socialClass: ['All classes'],
      ageGroups: ['All ages']
    }
  ];

  /**
   * Get eating etiquette for a specific food item
   */
  async getEatingEtiquette(foodId: string): Promise<EatingEtiquette | null> {
    const food = await StreetFoodModel.findById(foodId);
    if (!food) return null;

    // Generate etiquette based on food type and cultural context
    const etiquette: EatingEtiquette = {
      foodId,
      generalRules: this.generateGeneralRules(food),
      handWashing: this.getHandWashingRules(food),
      eatingMethod: this.getEatingMethod(food),
      sharing: this.getSharingGuidelines(food),
      timing: this.getTimingGuidelines(food),
      location: this.getLocationGuidelines(food),
      culturalNotes: this.getCulturalNotes(food),
      dosDonts: this.getDosDonts(food)
    };

    return etiquette;
  }

  /**
   * Categorize foods by meal time
   */
  async categorizeFoodsByMealTime(): Promise<MealTimeCategory[]> {
    const categories = [...this.mealTimeCategories];
    
    // Enhance with actual database data
    for (const category of categories) {
      const foods = await StreetFoodModel.find({
        mealTime: category.time
      }).select('name localNames');
      
      category.foods = foods.map(food => food.name);
    }

    return categories;
  }

  /**
   * Get foods appropriate for specific meal time
   */
  async getFoodsByMealTime(mealTime: MealTime): Promise<{
    foods: StreetFoodDocument[];
    etiquette: string[];
    culturalContext: string;
  }> {
    const foods = await StreetFoodModel.find({
      mealTime: mealTime
    });

    const category = this.mealTimeCategories.find(cat => cat.time === mealTime);
    
    return {
      foods,
      etiquette: this.getMealTimeEtiquette(mealTime),
      culturalContext: category?.culturalSignificance || ''
    };
  }

  /**
   * Get seasonal availability information
   */
  async getSeasonalAvailability(foodId: string): Promise<SeasonalAvailability | null> {
    const food = await StreetFoodModel.findById(foodId);
    if (!food) return null;

    const seasons = [
      {
        name: 'Summer',
        months: ['March', 'April', 'May'],
        availability: this.determineSeasonalAvailability(food, 'summer'),
        qualityNotes: this.getSeasonalQualityNotes(food, 'summer'),
        priceImpact: this.getSeasonalPriceImpact(food, 'summer'),
        culturalRelevance: this.getSeasonalCulturalRelevance(food, 'summer')
      },
      {
        name: 'Monsoon',
        months: ['June', 'July', 'August', 'September'],
        availability: this.determineSeasonalAvailability(food, 'monsoon'),
        qualityNotes: this.getSeasonalQualityNotes(food, 'monsoon'),
        priceImpact: this.getSeasonalPriceImpact(food, 'monsoon'),
        culturalRelevance: this.getSeasonalCulturalRelevance(food, 'monsoon')
      },
      {
        name: 'Winter',
        months: ['October', 'November', 'December', 'January', 'February'],
        availability: this.determineSeasonalAvailability(food, 'winter'),
        qualityNotes: this.getSeasonalQualityNotes(food, 'winter'),
        priceImpact: this.getSeasonalPriceImpact(food, 'winter'),
        culturalRelevance: this.getSeasonalCulturalRelevance(food, 'winter')
      }
    ] as SeasonalAvailability['seasons'];

    const festivalSpecial = food.festivalConnections.map(festival => ({
      festival,
      significance: this.getFestivalSignificance(food, festival),
      preparation: this.getFestivalPreparation(food, festival),
      availability: this.getFestivalAvailability(food, festival)
    }));

    return {
      foodId,
      seasons,
      festivalSpecial
    };
  }

  /**
   * Get cultural categories and their associated foods
   */
  async getCulturalCategories(): Promise<CulturalCategory[]> {
    const categories = [...this.culturalCategories];
    
    // Enhance with actual database data
    for (const category of categories) {
      const foods = await StreetFoodModel.find({
        $or: [
          { tags: { $in: category.foods } },
          { name: { $in: category.foods } },
          { category: category.name.toLowerCase().replace(' ', '-') }
        ]
      }).select('name');
      
      category.foods = foods.map(food => food.name);
    }

    return categories;
  }

  /**
   * Get eating instructions for a specific food
   */
  async getEatingInstructions(foodId: string): Promise<{
    stepByStep: string[];
    culturalContext: string;
    commonMistakes: string[];
    tips: string[];
  }> {
    const food = await StreetFoodModel.findById(foodId);
    if (!food) {
      throw new Error('Food not found');
    }

    return {
      stepByStep: food.eatingInstructions,
      culturalContext: this.getEatingCulturalContext(food),
      commonMistakes: this.getCommonEatingMistakes(food),
      tips: this.getEatingTips(food)
    };
  }

  /**
   * Private helper methods
   */
  private generateGeneralRules(food: StreetFoodDocument): string[] {
    const rules = [
      'Wash hands before and after eating',
      'Respect the vendor and other customers',
      'Pay the appropriate amount without bargaining excessively'
    ];

    if (food.spiceLevel === 'very-spicy') {
      rules.push('Have water or buttermilk ready for spicy food');
    }

    if (food.category === 'snack') {
      rules.push('Eat fresh, avoid food that has been sitting for long');
    }

    return rules;
  }

  private getHandWashingRules(food: StreetFoodDocument): EatingEtiquette['handWashing'] {
    return {
      before: true,
      after: true,
      instructions: [
        'Use soap and clean water',
        'Dry with clean cloth or air dry',
        'Use hand sanitizer if soap not available'
      ]
    };
  }

  private getEatingMethod(food: StreetFoodDocument): EatingEtiquette['eatingMethod'] {
    const handEatingFoods = ['bhakri', 'roti', 'rice dishes'];
    
    const isHandEating = handEatingFoods.some(item => 
      food.name.toLowerCase().includes(item) || 
      food.tags.includes(item)
    );

    return {
      utensils: isHandEating ? [] : ['spoon', 'fork'],
      handEating: isHandEating,
      instructions: isHandEating 
        ? ['Use right hand only', 'Keep left hand clean', 'Eat with fingertips']
        : ['Use appropriate utensils', 'Eat at moderate pace']
    };
  }

  private getSharingGuidelines(food: StreetFoodDocument): EatingEtiquette['sharing'] {
    const sharingFoods = ['pani puri', 'bhel puri', 'large thali'];
    const isSharing = sharingFoods.some(item => 
      food.name.toLowerCase().includes(item.split(' ')[0])
    );

    return {
      appropriate: isSharing,
      guidelines: isSharing 
        ? ['Share equally', 'Let elders eat first', 'Use separate utensils']
        : ['Individual portions recommended', 'Avoid sharing for hygiene']
    };
  }

  private getTimingGuidelines(food: StreetFoodDocument): EatingEtiquette['timing'] {
    const mealTimes = food.mealTime;
    
    return {
      bestTime: mealTimes.map(time => {
        switch (time) {
          case 'morning': return '7:00 AM - 10:00 AM';
          case 'afternoon': return '12:00 PM - 3:00 PM';
          case 'evening': return '4:00 PM - 7:00 PM';
          case 'night': return '7:00 PM - 10:00 PM';
          default: return 'Anytime';
        }
      }),
      avoidTime: ['Very late night', 'Very early morning']
    };
  }

  private getLocationGuidelines(food: StreetFoodDocument): EatingEtiquette['location'] {
    return {
      streetSide: true,
      homeAppropriate: true,
      guidelines: [
        'Choose clean, busy vendors',
        'Avoid isolated or unhygienic places',
        'Sit if seating available',
        'Stand aside if eating while standing'
      ]
    };
  }

  private getCulturalNotes(food: StreetFoodDocument): string[] {
    const notes = [food.culturalStory];
    
    if (food.festivalConnections.length > 0) {
      notes.push(`Special significance during: ${food.festivalConnections.join(', ')}`);
    }

    return notes;
  }

  private getDosDonts(food: StreetFoodDocument): EatingEtiquette['dosDonts'] {
    return {
      dos: [
        'Eat fresh and hot',
        'Respect local customs',
        'Tip if service is good',
        'Ask about ingredients if allergic'
      ],
      donts: [
        'Don\'t waste food',
        'Don\'t eat with left hand (traditional)',
        'Don\'t rush while eating',
        'Don\'t ignore hygiene'
      ]
    };
  }

  private getMealTimeEtiquette(mealTime: MealTime): string[] {
    const etiquetteMap: Record<MealTime, string[]> = {
      morning: ['Eat light', 'Have with tea/coffee', 'Quick and energizing'],
      afternoon: ['Social eating encouraged', 'Share with colleagues', 'Light snacks'],
      evening: ['Family time food', 'Enjoy leisurely', 'Good for socializing'],
      night: ['Substantial meals', 'Eat with family', 'Take time to enjoy'],
      anytime: ['Flexible timing', 'Suitable for any occasion']
    };

    return etiquetteMap[mealTime] || [];
  }

  private determineSeasonalAvailability(food: StreetFoodDocument, season: string): 'peak' | 'available' | 'limited' | 'unavailable' {
    if (food.bestSeason.includes(season)) return 'peak';
    if (food.bestSeason.length === 0) return 'available';
    return 'limited';
  }

  private getSeasonalQualityNotes(food: StreetFoodDocument, season: string): string {
    const qualityMap: Record<string, string> = {
      summer: 'Best quality ingredients, fresh preparation',
      monsoon: 'Extra care needed for hygiene, hot preparation preferred',
      winter: 'Hearty preparations, warming spices used'
    };
    return qualityMap[season] || 'Standard quality';
  }

  private getSeasonalPriceImpact(food: StreetFoodDocument, season: string): 'higher' | 'normal' | 'lower' {
    if (food.bestSeason.includes(season)) return 'normal';
    return 'higher';
  }

  private getSeasonalCulturalRelevance(food: StreetFoodDocument, season: string): string {
    const relevanceMap: Record<string, string> = {
      summer: 'Cooling foods preferred, lighter preparations',
      monsoon: 'Comfort foods, hot and spicy preparations popular',
      winter: 'Warming foods, hearty meals preferred'
    };
    return relevanceMap[season] || 'Available year-round';
  }

  private getFestivalSignificance(food: StreetFoodDocument, festival: string): string {
    return `Traditional food for ${festival}, holds cultural and religious importance`;
  }

  private getFestivalPreparation(food: StreetFoodDocument, festival: string): string {
    return `Special preparation methods used during ${festival} celebrations`;
  }

  private getFestivalAvailability(food: StreetFoodDocument, festival: string): string {
    return `Widely available during ${festival} season, often prepared at home and sold by vendors`;
  }

  private getEatingCulturalContext(food: StreetFoodDocument): string {
    return food.culturalStory + ' This food represents the rich culinary heritage of Maharashtra.';
  }

  private getCommonEatingMistakes(food: StreetFoodDocument): string[] {
    return [
      'Eating too fast without savoring',
      'Not checking freshness',
      'Ignoring spice level warnings',
      'Not following traditional eating methods'
    ];
  }

  private getEatingTips(food: StreetFoodDocument): string[] {
    const tips = [
      'Eat when freshly prepared',
      'Ask vendor about spice level',
      'Have cooling drinks ready if spicy'
    ];

    if (food.spiceLevel === 'very-spicy') {
      tips.push('Start with small portions to test tolerance');
    }

    return tips;
  }
}