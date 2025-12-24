// Types for seasonal availability and timing management
export interface SeasonalIngredient {
  name: string;
  localName: string;
  harvestSeason: DateRange;
  peakQuality: DateRange;
  availability: AvailabilityLevel;
  qualityIndicators: QualityMarker[];
  agriculturalSource: string;
}

export interface DateRange {
  start: Date;
  end: Date;
  description?: string;
}

export type AvailabilityLevel = 'abundant' | 'available' | 'limited' | 'rare' | 'unavailable';

export interface QualityMarker {
  indicator: string;
  description: string;
  importance: 'high' | 'medium' | 'low';
}

export interface FestivalTiming {
  festival: string;
  dates: DateRange[];
  lunarCalendar: boolean;
  regionalVariations: RegionalFestival[];
  associatedFoods: string[];
}

export interface RegionalFestival {
  region: string;
  localName: string;
  variations: string[];
  specialTraditions: string[];
}

export interface CrowdTiming {
  timeRange: TimeRange;
  crowdLevel: CrowdLevel;
  reason: string;
  recommendations: string[];
}

export interface TimeRange {
  start: string; // HH:MM format
  end: string; // HH:MM format
  description?: string;
}

export type CrowdLevel = 'very-low' | 'low' | 'moderate' | 'high' | 'very-high';

export type Month = 
  | 'january' | 'february' | 'march' | 'april' | 'may' | 'june'
  | 'july' | 'august' | 'september' | 'october' | 'november' | 'december';

export interface WeatherFood {
  weather: 'hot' | 'cold' | 'rainy' | 'humid' | 'dry';
  foods: string[];
  culturalReason: string;
  healthBenefits: string[];
}

export interface SeasonalFood {
  season: 'summer' | 'monsoon' | 'winter' | 'spring';
  foods: string[];
  harvestConnection: string;
  culturalSignificance: string;
}

export interface FestivalFood {
  festival: string;
  foods: string[];
  preparation: string;
  significance: string;
  communityRole: string;
}

// Main seasonal availability interface
export interface SeasonalAvailability {
  harvestBased: {
    ingredients: SeasonalIngredient[];
    peakSeason: DateRange;
    offSeason: DateRange;
    qualityIndicators: QualityMarker[];
  };
  festivalSpecific: {
    festivals: FestivalTiming[];
    specialPreparations: string[];
    culturalSignificance: string;
  };
  weatherBased: {
    monsoonSpecialties: string[];
    winterWarmingFoods: string[];
    summerCoolingOptions: string[];
    climatePreferences: string[];
  };
  vendorSchedule: {
    operatingMonths: Month[];
    dailyHours: TimeRange;
    crowdPatterns: CrowdTiming[];
    freshnessTiming: TimeRange;
  };
}

// City-specific seasonal profile
export interface CitySeasonalProfile {
  cityId: string;
  cityName: string;
  climate: {
    seasons: SeasonInfo[];
    monsoonPeriod: DateRange;
    bestVisitTime: string;
  };
  harvestCalendar: {
    crops: CropInfo[];
    peakHarvest: DateRange[];
    agriculturalTraditions: string[];
  };
  festivalCalendar: {
    majorFestivals: FestivalTiming[];
    foodTraditions: FestivalFood[];
    communityEvents: string[];
  };
  seasonalFoodCulture: {
    summerFoods: SeasonalFood[];
    monsoonFoods: SeasonalFood[];
    winterFoods: SeasonalFood[];
    yearRoundFoods: string[];
  };
}

export interface SeasonInfo {
  name: string;
  months: Month[];
  characteristics: string[];
  foodPreferences: string[];
  culturalActivities: string[];
}

export interface CropInfo {
  crop: string;
  localName: string;
  harvestMonths: Month[];
  quality: QualityMarker[];
  culturalUse: string[];
  economicImportance: string;
}