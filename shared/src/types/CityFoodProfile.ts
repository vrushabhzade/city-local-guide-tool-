// Types for comprehensive city food profiles
import { TimeRange, SeasonalFood, FestivalFood, WeatherFood } from './SeasonalAvailability';
import { PriceRange } from './ComprehensiveVendor';

export interface CityFoodCulture {
  breakfastCulture: {
    timing: TimeRange;
    significance: string;
    commonFoods: string[];
    culturalImportance: string;
    socialAspects: string[];
    workingClassTradition: boolean;
  };
  eveningSnackCulture: {
    timing: TimeRange;
    socialAspect: string;
    popularSnacks: string[];
    gatheringTraditions: string[];
    marketCulture: string;
    communityBonding: string;
  };
  regionalSpecialties: {
    signatureDishes: string[];
    culturalPride: string[];
    uniqueIngredients: string[];
    historicalSignificance: string;
    touristDraws: string[];
    localSecrets: string[];
  };
  seasonalTraditions: {
    harvestFoods: SeasonalFood[];
    festivalFoods: FestivalFood[];
    weatherBasedPreferences: WeatherFood[];
    agriculturalConnections: string[];
  };
}

export interface VendorEcosystem {
  totalVendors: number;
  vendorTypes: VendorTypeCount[];
  famousEstablishments: string[];
  emergingVendors: string[];
  marketAreas: MarketArea[];
  vendorCommunities: VendorCommunity[];
}

export interface VendorTypeCount {
  type: string;
  count: number;
  percentage: number;
  characteristics: string[];
}

export interface MarketArea {
  name: string;
  type: 'traditional' | 'modern' | 'street' | 'organized';
  vendorCount: number;
  specialties: string[];
  operatingHours: TimeRange;
  culturalSignificance: string;
  touristFriendly: boolean;
}

export interface VendorCommunity {
  community: string;
  specialization: string[];
  traditions: string[];
  contribution: string;
  preservation: string[];
}

export interface CulturalSignificance {
  foodTraditions: string[];
  communityGatherings: string[];
  celebrationFoods: string[];
  workingClassHeritage: string[];
  religiousConnections: string[];
  socialCustoms: string[];
}

export interface TouristGuidance {
  mustTryFoods: FoodRecommendation[];
  beginnerFriendly: FoodRecommendation[];
  adventurousOptions: FoodRecommendation[];
  culturalExperiences: CulturalExperience[];
  safetyTips: string[];
  etiquetteGuidance: string[];
}

export interface FoodRecommendation {
  foodId: string;
  name: string;
  reason: string;
  bestVendors: string[];
  timing: string;
  culturalContext: string;
  difficulty: 'easy' | 'moderate' | 'challenging';
}

export interface CulturalExperience {
  name: string;
  description: string;
  foods: string[];
  vendors: string[];
  timing: string;
  culturalLearning: string[];
  respectfulApproach: string[];
}

export interface PracticalInfo {
  averageCosts: CostRange;
  safetyConsiderations: string[];
  bestAreas: RecommendedArea[];
  timingGuidance: TimingAdvice[];
  languageSupport: LanguageSupport;
  paymentMethods: PaymentMethodInfo[];
}

export interface CostRange {
  breakfast: PriceRange;
  snacks: PriceRange;
  specialties: PriceRange;
  beverages: PriceRange;
  overall: PriceRange;
}

export interface RecommendedArea {
  name: string;
  type: 'market' | 'street' | 'commercial' | 'residential';
  specialties: string[];
  safetyRating: number; // 1-5 scale
  touristFriendly: boolean;
  accessibility: string[];
  bestTiming: TimeRange[];
}

export interface TimingAdvice {
  category: string;
  optimalTiming: TimeRange;
  crowdLevel: string;
  freshness: string;
  culturalContext: string;
  alternatives: string[];
}

export interface LanguageSupport {
  primaryLanguage: string;
  commonLanguages: string[];
  vendorLanguageSkills: number; // 1-5 scale
  translationNeeds: string[];
  helpfulPhrases: PhraseSuggestion[];
}

export interface PhraseSuggestion {
  english: string;
  local: string;
  pronunciation: string;
  context: string;
  culturalNote?: string;
}

export interface PaymentMethodInfo {
  method: string;
  acceptance: number; // percentage
  reliability: number; // 1-5 scale
  recommendations: string[];
}

// Main city food profile interface
export interface CityFoodProfile {
  _id?: string;
  cityId: string;
  cityName: string;
  tier: 1 | 2 | 3;
  foodCulture: CityFoodCulture;
  vendorEcosystem: VendorEcosystem;
  culturalSignificance: CulturalSignificance;
  touristGuidance: TouristGuidance;
  practicalInfo: PracticalInfo;
  seasonalProfile: {
    peakFoodSeason: string;
    offSeason: string;
    yearRoundAvailability: string[];
    seasonalSpecialties: SeasonalFood[];
  };
  uniqueAspects: {
    signature: string;
    culturalPride: string[];
    hiddenGems: string[];
    localSecrets: string[];
  };
  createdAt: Date;
  updatedAt: Date;
  lastValidated: Date;
  validationStatus: {
    culturalAccuracy: boolean;
    vendorAccuracy: boolean;
    pricingAccuracy: boolean;
    communityApproved: boolean;
  };
}