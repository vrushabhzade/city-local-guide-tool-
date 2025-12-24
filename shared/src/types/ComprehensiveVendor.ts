import { TimeRange } from "./ComprehensiveFood";

// Enhanced types for comprehensive vendor management
export interface DetailedLocation {
  coordinates: GeoPoint;
  address: DetailedAddress;
  landmarks: Landmark[];
  accessibilityInfo: AccessibilityData;
}

export interface GeoPoint {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface DetailedAddress {
  street: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  landmarks: string[];
  accessInstructions: string;
  nearbyTransport: string[];
}

export interface Landmark {
  name: string;
  type: 'temple' | 'market' | 'station' | 'hospital' | 'school' | 'monument' | 'other';
  distance: number; // in meters
  direction: string;
}

export interface AccessibilityData {
  wheelchairAccessible: boolean;
  publicTransport: TransportAccess[];
  parking: ParkingInfo;
  walkingDistance: WalkingInfo;
}

export interface TransportAccess {
  type: 'bus' | 'train' | 'metro' | 'auto' | 'taxi';
  nearestStop: string;
  distance: number; // in meters
  frequency: string;
  cost: PriceRange;
}

export interface ParkingInfo {
  available: boolean;
  type: 'street' | 'paid' | 'free' | 'private';
  capacity: number;
  cost?: number;
  restrictions?: string[];
}

export interface WalkingInfo {
  pedestrianFriendly: boolean;
  averageWalkTime: number; // in minutes
  safetyRating: number; // 1-5 scale
  weatherConsiderations: string[];
}

export interface OperatingSchedule {
  daily: DailySchedule[];
  seasonal: SeasonalSchedule[];
  exceptions: ScheduleException[];
}

export interface DailySchedule {
  day: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  hours: TimeRange[];
  specialNotes?: string;
}

export interface SeasonalSchedule {
  season: 'summer' | 'monsoon' | 'winter' | 'festival';
  months: string[];
  hours: TimeRange[];
  specialItems?: string[];
}

export interface ScheduleException {
  date: Date;
  reason: string;
  alternativeHours?: TimeRange;
  closed: boolean;
}

export interface VendorStory {
  foundingYear: number;
  founderName: string;
  familyTradition: string;
  challenges: string[];
  achievements: string[];
  communityImpact: string;
}

export interface FamilyHistory {
  generationsInBusiness: number;
  familyHistory: string;
  traditionalRecipes: boolean;
  culturalContributions: string[];
  familySecrets: string[];
}

export interface PriceRange {
  min: number;
  max: number;
  currency: 'INR';
  typical: number;
  lastUpdated: Date;
}

export interface PriceVariation {
  item: string;
  normalPrice: number;
  seasonalPrice: number;
  reason: string;
  duration: string;
}

export interface CrowdInfo {
  peakHours: TimeRange[];
  quietHours: TimeRange[];
  weekendDifference: boolean;
  festivalCrowds: CrowdLevel;
  recommendations: string[];
}

export type CrowdLevel = 'very-low' | 'low' | 'moderate' | 'high' | 'very-high';

export interface HygieneScore {
  rating: number; // 1-5 scale
  lastInspection: Date;
  certifications: string[];
  observations: string[];
  improvements: string[];
}

export interface TouristRating {
  friendliness: number; // 1-5 scale
  languageSupport: number; // 1-5 scale
  patience: number; // 1-5 scale
  culturalExplanation: number; // 1-5 scale
  overallExperience: number; // 1-5 scale
}

export type PaymentOption = 'cash' | 'upi' | 'card' | 'paytm' | 'gpay' | 'phonepe';

export type Language = 'marathi' | 'hindi' | 'english' | 'gujarati' | 'kannada' | 'tamil';

export interface MediaFeature {
  outlet: string;
  date: Date;
  title: string;
  type: 'newspaper' | 'tv' | 'online' | 'magazine' | 'blog';
  link?: string;
}

export interface Award {
  title: string;
  organization: string;
  year: number;
  category: string;
  significance: string;
}

export interface PortionInfo {
  size: 'small' | 'medium' | 'large' | 'family';
  description: string;
  weight?: number; // in grams
  servings: number;
  value: number; // 1-5 scale
}

export interface QualityRating {
  freshness: number; // 1-5 scale
  taste: number; // 1-5 scale
  authenticity: number; // 1-5 scale
  consistency: number; // 1-5 scale
  presentation: number; // 1-5 scale
}

export interface CommunityReport {
  reporterId: string;
  reportType: 'accuracy' | 'closure' | 'pricing' | 'quality' | 'cultural';
  description: string;
  timestamp: Date;
  verified: boolean;
  action: string;
}

export type VendorType = 
  | 'family-business' 
  | 'street-vendor' 
  | 'market-stall' 
  | 'restaurant' 
  | 'mobile-vendor' 
  | 'seasonal-vendor';

// Main comprehensive vendor interface
export interface ComprehensiveVendor {
  _id?: string;
  name: string;
  establishmentName: string;
  vendorType: VendorType;
  location: DetailedLocation;
  operationalInfo: {
    hours: OperatingSchedule;
    availability: {
      yearRound: boolean;
      seasonalMonths: string[];
      festivalSpecial: SeasonalSchedule[];
    };
    crowdPatterns: CrowdInfo;
  };
  vendorProfile: {
    familyStory: FamilyHistory;
    specialties: {
      signatureDishes: string[];
      uniquePreparations: string[];
      secretIngredients: string[];
      customerFavorites: string[];
    };
    reputation: {
      localFamous: boolean;
      touristRecommended: boolean;
      mediaFeatures: MediaFeature[];
      awards: Award[];
    };
  };
  practicalInfo: {
    pricing: {
      priceRange: PriceRange;
      seasonalVariations: PriceVariation[];
      portionSizes: PortionInfo[];
      valueRating: number; // 1-5 scale
    };
    serviceInfo: {
      languagesSpoken: Language[];
      touristFriendliness: TouristRating;
      paymentMethods: PaymentOption[];
      orderingProcess: string[];
    };
    qualityIndicators: {
      hygieneRating: HygieneScore;
      freshnessIndicators: string[];
      qualityConsistency: QualityRating;
      ingredientQuality: QualityRating;
    };
  };
  culturalContext: {
    communityRole: string;
    culturalPreservation: string[];
    traditionalMethods: boolean;
    culturalEducation: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
  verificationStatus: {
    verified: boolean;
    verifiedBy: string;
    lastVerified: Date;
    communityReports: CommunityReport[];
  };
}