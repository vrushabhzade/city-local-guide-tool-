import mongoose, { Schema, Document } from 'mongoose';
import { CityFoodProfile as ICityFoodProfileType } from '../../../shared/src/types/CityFoodProfile';

// Sub-schemas for complex nested objects
const TimeRangeSchema = new Schema({
  start: { type: String, required: true }, // HH:MM format
  end: { type: String, required: true },   // HH:MM format
  description: String
});

const SeasonalFoodSchema = new Schema({
  season: { type: String, enum: ['summer', 'monsoon', 'winter', 'spring'], required: true },
  foods: [String],
  harvestConnection: String,
  culturalSignificance: String
});

const FestivalFoodSchema = new Schema({
  festival: { type: String, required: true },
  foods: [String],
  preparation: String,
  significance: String,
  communityRole: String
});

const WeatherFoodSchema = new Schema({
  weather: { type: String, enum: ['hot', 'cold', 'rainy', 'humid', 'dry'], required: true },
  foods: [String],
  culturalReason: String,
  healthBenefits: [String]
});

const CityFoodCultureSchema = new Schema({
  breakfastCulture: {
    timing: TimeRangeSchema,
    significance: { type: String, required: true },
    commonFoods: [String],
    culturalImportance: { type: String, required: true },
    socialAspects: [String],
    workingClassTradition: { type: Boolean, default: false }
  },
  eveningSnackCulture: {
    timing: TimeRangeSchema,
    socialAspect: { type: String, required: true },
    popularSnacks: [String],
    gatheringTraditions: [String],
    marketCulture: String,
    communityBonding: String
  },
  regionalSpecialties: {
    signatureDishes: [String],
    culturalPride: [String],
    uniqueIngredients: [String],
    historicalSignificance: String,
    touristDraws: [String],
    localSecrets: [String]
  },
  seasonalTraditions: {
    harvestFoods: [SeasonalFoodSchema],
    festivalFoods: [FestivalFoodSchema],
    weatherBasedPreferences: [WeatherFoodSchema],
    agriculturalConnections: [String]
  }
});

const VendorTypeCountSchema = new Schema({
  type: { type: String, required: true },
  count: { type: Number, required: true, min: 0 },
  percentage: { type: Number, required: true, min: 0, max: 100 },
  characteristics: [String]
});

const MarketAreaSchema = new Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['traditional', 'modern', 'street', 'organized'], required: true },
  vendorCount: { type: Number, required: true, min: 0 },
  specialties: [String],
  operatingHours: TimeRangeSchema,
  culturalSignificance: String,
  touristFriendly: { type: Boolean, default: false }
});

const VendorCommunitySchema = new Schema({
  community: { type: String, required: true },
  specialization: [String],
  traditions: [String],
  contribution: String,
  preservation: [String]
});

const VendorEcosystemSchema = new Schema({
  totalVendors: { type: Number, required: true, min: 0 },
  vendorTypes: [VendorTypeCountSchema],
  famousEstablishments: [String],
  emergingVendors: [String],
  marketAreas: [MarketAreaSchema],
  vendorCommunities: [VendorCommunitySchema]
});

const CulturalSignificanceSchema = new Schema({
  foodTraditions: [String],
  communityGatherings: [String],
  celebrationFoods: [String],
  workingClassHeritage: [String],
  religiousConnections: [String],
  socialCustoms: [String]
});

const FoodRecommendationSchema = new Schema({
  foodId: { type: Schema.Types.ObjectId, ref: 'ComprehensiveFood', required: true },
  name: { type: String, required: true },
  reason: { type: String, required: true },
  bestVendors: [String],
  timing: String,
  culturalContext: String,
  difficulty: { type: String, enum: ['easy', 'moderate', 'challenging'], required: true }
});

const CulturalExperienceSchema = new Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  foods: [String],
  vendors: [String],
  timing: String,
  culturalLearning: [String],
  respectfulApproach: [String]
});

const TouristGuidanceSchema = new Schema({
  mustTryFoods: [FoodRecommendationSchema],
  beginnerFriendly: [FoodRecommendationSchema],
  adventurousOptions: [FoodRecommendationSchema],
  culturalExperiences: [CulturalExperienceSchema],
  safetyTips: [String],
  etiquetteGuidance: [String]
});

const PriceRangeSchema = new Schema({
  min: { type: Number, required: true },
  max: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  typical: Number,
  lastUpdated: { type: Date, default: Date.now }
});

const CostRangeSchema = new Schema({
  breakfast: PriceRangeSchema,
  snacks: PriceRangeSchema,
  specialties: PriceRangeSchema,
  beverages: PriceRangeSchema,
  overall: PriceRangeSchema
});

const RecommendedAreaSchema = new Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['market', 'street', 'commercial', 'residential'], required: true },
  specialties: [String],
  safetyRating: { type: Number, min: 1, max: 5, required: true },
  touristFriendly: { type: Boolean, default: false },
  accessibility: [String],
  bestTiming: [TimeRangeSchema]
});

const TimingAdviceSchema = new Schema({
  category: { type: String, required: true },
  optimalTiming: TimeRangeSchema,
  crowdLevel: String,
  freshness: String,
  culturalContext: String,
  alternatives: [String]
});

const PhraseSuggestionSchema = new Schema({
  english: { type: String, required: true },
  local: { type: String, required: true },
  pronunciation: { type: String, required: true },
  context: { type: String, required: true },
  culturalNote: String
});

const LanguageSupportSchema = new Schema({
  primaryLanguage: { type: String, required: true },
  commonLanguages: [String],
  vendorLanguageSkills: { type: Number, min: 1, max: 5, required: true },
  translationNeeds: [String],
  helpfulPhrases: [PhraseSuggestionSchema]
});

const PaymentMethodInfoSchema = new Schema({
  method: { type: String, required: true },
  acceptance: { type: Number, min: 0, max: 100, required: true }, // percentage
  reliability: { type: Number, min: 1, max: 5, required: true },
  recommendations: [String]
});

const PracticalInfoSchema = new Schema({
  averageCosts: CostRangeSchema,
  safetyConsiderations: [String],
  bestAreas: [RecommendedAreaSchema],
  timingGuidance: [TimingAdviceSchema],
  languageSupport: LanguageSupportSchema,
  paymentMethods: [PaymentMethodInfoSchema]
});

// Main schema
const CityFoodProfileSchema = new Schema({
  cityId: { type: Schema.Types.ObjectId, ref: 'City', required: true, unique: true, index: true },
  cityName: { type: String, required: true, index: true },
  tier: { type: Number, enum: [1, 2, 3], required: true, index: true },
  foodCulture: CityFoodCultureSchema,
  vendorEcosystem: VendorEcosystemSchema,
  culturalSignificance: CulturalSignificanceSchema,
  touristGuidance: TouristGuidanceSchema,
  practicalInfo: PracticalInfoSchema,
  seasonalProfile: {
    peakFoodSeason: String,
    offSeason: String,
    yearRoundAvailability: [String],
    seasonalSpecialties: [SeasonalFoodSchema]
  },
  uniqueAspects: {
    signature: String,
    culturalPride: [String],
    hiddenGems: [String],
    localSecrets: [String]
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  lastValidated: { type: Date, default: Date.now },
  validationStatus: {
    culturalAccuracy: { type: Boolean, default: false },
    vendorAccuracy: { type: Boolean, default: false },
    pricingAccuracy: { type: Boolean, default: false },
    communityApproved: { type: Boolean, default: false }
  }
});

// Indexes for efficient querying
CityFoodProfileSchema.index({ cityName: 'text' });
CityFoodProfileSchema.index({ tier: 1, 'validationStatus.communityApproved': 1 });
CityFoodProfileSchema.index({ 'foodCulture.regionalSpecialties.signatureDishes': 1 });

// Pre-save middleware to update the updatedAt field
CityFoodProfileSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

export interface ICityFoodProfile extends Omit<ICityFoodProfileType, '_id'>, Document {}

export const CityFoodProfile = mongoose.model<ICityFoodProfile>('CityFoodProfile', CityFoodProfileSchema);