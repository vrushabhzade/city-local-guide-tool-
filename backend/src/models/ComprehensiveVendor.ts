import mongoose, { Schema, Document } from 'mongoose';
import { ComprehensiveVendor as IComprehensiveVendorType } from '../../../shared/src/types/ComprehensiveVendor';

// Sub-schemas for complex nested objects
const GeoPointSchema = new Schema({
  latitude: { type: Number, required: true, min: -90, max: 90 },
  longitude: { type: Number, required: true, min: -180, max: 180 },
  accuracy: Number
});

const DetailedAddressSchema = new Schema({
  street: { type: String, required: true },
  area: { type: String, required: true },
  city: { type: String, required: true, index: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  landmarks: [String],
  accessInstructions: String,
  nearbyTransport: [String]
});

const LandmarkSchema = new Schema({
  name: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['temple', 'market', 'station', 'hospital', 'school', 'monument', 'other'],
    required: true 
  },
  distance: { type: Number, required: true }, // in meters
  direction: String
});

const TransportAccessSchema = new Schema({
  type: { type: String, enum: ['bus', 'train', 'metro', 'auto', 'taxi'], required: true },
  nearestStop: { type: String, required: true },
  distance: { type: Number, required: true }, // in meters
  frequency: String,
  cost: {
    min: { type: Number, required: true },
    max: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    typical: Number,
    lastUpdated: { type: Date, default: Date.now }
  }
});

const ParkingInfoSchema = new Schema({
  available: { type: Boolean, required: true },
  type: { type: String, enum: ['street', 'paid', 'free', 'private'] },
  capacity: Number,
  cost: Number,
  restrictions: [String]
});

const WalkingInfoSchema = new Schema({
  pedestrianFriendly: { type: Boolean, required: true },
  averageWalkTime: { type: Number, required: true }, // in minutes
  safetyRating: { type: Number, min: 1, max: 5, required: true },
  weatherConsiderations: [String]
});

const AccessibilityDataSchema = new Schema({
  wheelchairAccessible: { type: Boolean, required: true },
  publicTransport: [TransportAccessSchema],
  parking: ParkingInfoSchema,
  walkingDistance: WalkingInfoSchema
});

const DetailedLocationSchema = new Schema({
  coordinates: { type: GeoPointSchema, required: true },
  address: { type: DetailedAddressSchema, required: true },
  landmarks: [LandmarkSchema],
  accessibilityInfo: AccessibilityDataSchema
});

const TimeRangeSchema = new Schema({
  start: { type: String, required: true }, // HH:MM format
  end: { type: String, required: true },   // HH:MM format
  description: String
});

const DailyScheduleSchema = new Schema({
  day: { 
    type: String, 
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    required: true 
  },
  hours: [TimeRangeSchema],
  specialNotes: String
});

const SeasonalScheduleSchema = new Schema({
  season: { type: String, enum: ['summer', 'monsoon', 'winter', 'festival'], required: true },
  months: [String],
  hours: [TimeRangeSchema],
  specialItems: [String]
});

const ScheduleExceptionSchema = new Schema({
  date: { type: Date, required: true },
  reason: { type: String, required: true },
  alternativeHours: TimeRangeSchema,
  closed: { type: Boolean, default: false }
});

const OperatingScheduleSchema = new Schema({
  daily: [DailyScheduleSchema],
  seasonal: [SeasonalScheduleSchema],
  exceptions: [ScheduleExceptionSchema]
});

const PriceRangeSchema = new Schema({
  min: { type: Number, required: true },
  max: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  typical: { type: Number, required: true },
  lastUpdated: { type: Date, default: Date.now }
});

const PriceVariationSchema = new Schema({
  item: { type: String, required: true },
  normalPrice: { type: Number, required: true },
  seasonalPrice: { type: Number, required: true },
  reason: { type: String, required: true },
  duration: String
});

const CrowdInfoSchema = new Schema({
  peakHours: [TimeRangeSchema],
  quietHours: [TimeRangeSchema],
  weekendDifference: { type: Boolean, default: false },
  festivalCrowds: { 
    type: String, 
    enum: ['very-low', 'low', 'moderate', 'high', 'very-high'],
    default: 'moderate'
  },
  recommendations: [String]
});

const FamilyHistorySchema = new Schema({
  generationsInBusiness: { type: Number, required: true, min: 1 },
  familyHistory: { type: String, required: true },
  traditionalRecipes: { type: Boolean, default: true },
  culturalContributions: [String],
  familySecrets: [String]
});

const MediaFeatureSchema = new Schema({
  outlet: { type: String, required: true },
  date: { type: Date, required: true },
  title: { type: String, required: true },
  type: { type: String, enum: ['newspaper', 'tv', 'online', 'magazine', 'blog'], required: true },
  link: String
});

const AwardSchema = new Schema({
  title: { type: String, required: true },
  organization: { type: String, required: true },
  year: { type: Number, required: true },
  category: String,
  significance: String
});

const PortionInfoSchema = new Schema({
  size: { type: String, enum: ['small', 'medium', 'large', 'family'], required: true },
  description: { type: String, required: true },
  weight: Number, // in grams
  servings: { type: Number, required: true },
  value: { type: Number, min: 1, max: 5, required: true }
});

const TouristRatingSchema = new Schema({
  friendliness: { type: Number, min: 1, max: 5, required: true },
  languageSupport: { type: Number, min: 1, max: 5, required: true },
  patience: { type: Number, min: 1, max: 5, required: true },
  culturalExplanation: { type: Number, min: 1, max: 5, required: true },
  overallExperience: { type: Number, min: 1, max: 5, required: true }
});

const HygieneScoreSchema = new Schema({
  rating: { type: Number, min: 1, max: 5, required: true },
  lastInspection: Date,
  certifications: [String],
  observations: [String],
  improvements: [String]
});

const QualityRatingSchema = new Schema({
  freshness: { type: Number, min: 1, max: 5, required: true },
  taste: { type: Number, min: 1, max: 5, required: true },
  authenticity: { type: Number, min: 1, max: 5, required: true },
  consistency: { type: Number, min: 1, max: 5, required: true },
  presentation: { type: Number, min: 1, max: 5, required: true }
});

const CommunityReportSchema = new Schema({
  reporterId: { type: String, required: true },
  reportType: { 
    type: String, 
    enum: ['accuracy', 'closure', 'pricing', 'quality', 'cultural'],
    required: true 
  },
  description: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  verified: { type: Boolean, default: false },
  action: String
});

// Main schema
const ComprehensiveVendorSchema = new Schema({
  name: { type: String, required: true, index: true },
  establishmentName: { type: String, required: true },
  vendorType: { 
    type: String, 
    enum: ['family-business', 'street-vendor', 'market-stall', 'restaurant', 'mobile-vendor', 'seasonal-vendor'],
    required: true,
    index: true
  },
  location: { type: DetailedLocationSchema, required: true },
  operationalInfo: {
    hours: OperatingScheduleSchema,
    availability: {
      yearRound: { type: Boolean, default: true },
      seasonalMonths: [String],
      festivalSpecial: [SeasonalScheduleSchema]
    },
    crowdPatterns: CrowdInfoSchema
  },
  vendorProfile: {
    familyStory: FamilyHistorySchema,
    specialties: {
      signatureDishes: [String],
      uniquePreparations: [String],
      secretIngredients: [String],
      customerFavorites: [String]
    },
    reputation: {
      localFamous: { type: Boolean, default: false, index: true },
      touristRecommended: { type: Boolean, default: false, index: true },
      mediaFeatures: [MediaFeatureSchema],
      awards: [AwardSchema]
    }
  },
  practicalInfo: {
    pricing: {
      priceRange: PriceRangeSchema,
      seasonalVariations: [PriceVariationSchema],
      portionSizes: [PortionInfoSchema],
      valueRating: { type: Number, min: 1, max: 5, required: true }
    },
    serviceInfo: {
      languagesSpoken: [{ 
        type: String, 
        enum: ['marathi', 'hindi', 'english', 'gujarati', 'kannada', 'tamil']
      }],
      touristFriendliness: TouristRatingSchema,
      paymentMethods: [{ 
        type: String, 
        enum: ['cash', 'upi', 'card', 'paytm', 'gpay', 'phonepe']
      }],
      orderingProcess: [String]
    },
    qualityIndicators: {
      hygieneRating: HygieneScoreSchema,
      freshnessIndicators: [String],
      qualityConsistency: QualityRatingSchema,
      ingredientQuality: QualityRatingSchema
    }
  },
  culturalContext: {
    communityRole: String,
    culturalPreservation: [String],
    traditionalMethods: { type: Boolean, default: true },
    culturalEducation: { type: Boolean, default: false }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  verificationStatus: {
    verified: { type: Boolean, default: false, index: true },
    verifiedBy: String,
    lastVerified: Date,
    communityReports: [CommunityReportSchema]
  }
});

// Geospatial index for location-based queries
ComprehensiveVendorSchema.index({ 'location.coordinates': '2dsphere' });

// Indexes for efficient querying
ComprehensiveVendorSchema.index({ 'location.address.city': 1, vendorType: 1 });
ComprehensiveVendorSchema.index({ 'vendorProfile.reputation.localFamous': 1 });
ComprehensiveVendorSchema.index({ 'vendorProfile.reputation.touristRecommended': 1 });
ComprehensiveVendorSchema.index({ 'verificationStatus.verified': 1 });
ComprehensiveVendorSchema.index({ name: 'text', establishmentName: 'text' });

// Pre-save middleware to update the updatedAt field
ComprehensiveVendorSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

export interface IComprehensiveVendor extends Omit<IComprehensiveVendorType, '_id'>, Document {}

export const ComprehensiveVendor = mongoose.model<IComprehensiveVendor>('ComprehensiveVendor', ComprehensiveVendorSchema);