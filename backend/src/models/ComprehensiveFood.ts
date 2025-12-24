import mongoose, { Schema, Document } from 'mongoose';
import { ComprehensiveFoodItem } from '../../../shared/src/types/ComprehensiveFood';

// Sub-schemas for complex nested objects
const DetailedIngredientSchema = new Schema({
  name: { type: String, required: true },
  localName: { type: String, required: true },
  quantity: String,
  optional: { type: Boolean, default: false },
  allergenInfo: {
    type: {
      allergenType: String,
      severity: { type: String, enum: ['mild', 'moderate', 'severe'] },
      description: String,
      alternatives: [String]
    }
  },
  nutritionalValue: String
});

const SpiceIngredientSchema = new Schema({
  name: { type: String, required: true },
  localName: { type: String, required: true },
  spiceLevel: { type: Number, min: 1, max: 10, required: true },
  essential: { type: Boolean, default: true },
  healthBenefits: [String]
});

const AllergenIngredientSchema = new Schema({
  name: { type: String, required: true },
  allergenType: { 
    type: String, 
    enum: ['gluten', 'dairy', 'nuts', 'soy', 'eggs', 'shellfish', 'sesame', 'mustard'],
    required: true 
  },
  severity: { type: String, enum: ['mild', 'moderate', 'severe'], required: true },
  crossContamination: { type: Boolean, default: false }
});

const PreparationMethodSchema = new Schema({
  technique: { type: String, required: true },
  cookingTime: { type: Number, required: true }, // in minutes
  difficulty: { type: String, enum: ['simple', 'moderate', 'complex'], required: true },
  traditionalTools: [String],
  modernAdaptations: [String],
  steps: [String]
});

const CulturalInfluenceSchema = new Schema({
  culture: { 
    type: String, 
    enum: ['Mughal', 'Portuguese', 'British', 'Marathi', 'Gujarati', 'South Indian', 'Other'],
    required: true 
  },
  period: { type: String, required: true },
  influence: { type: String, required: true },
  evidence: [String]
});

const CulturalContextSchema = new Schema({
  historicalOrigin: {
    timePeriod: { type: String, required: true },
    culturalInfluences: [CulturalInfluenceSchema],
    evolutionStory: { type: String, required: true },
    originalCommunity: { type: String, required: true }
  },
  festivalConnections: {
    festivals: [String],
    religiousSignificance: String,
    celebrationContext: String
  },
  socialContext: {
    classAssociations: [String],
    workingClassOrigins: { type: Boolean, default: false },
    modernAdaptations: [String],
    culturalPreservation: [String]
  },
  eatingEtiquette: {
    traditionalMethod: [String],
    utensilUsage: String,
    sharingCustoms: [String],
    respectfulConsumption: [String]
  }
});

const MacroNutrientSchema = new Schema({
  type: { type: String, enum: ['protein', 'carbohydrates', 'fat', 'fiber'], required: true },
  amount: { type: Number, required: true },
  unit: { type: String, enum: ['g', 'mg'], required: true },
  percentage: { type: Number, min: 0, max: 100 }
});

const NutritionalDataSchema = new Schema({
  calories: { type: Number, required: true },
  macronutrients: [MacroNutrientSchema],
  vitamins: [String],
  minerals: [String],
  healthBenefits: [String],
  dietaryWarnings: [String],
  portionSize: String
});

const RegionalNameSchema = new Schema({
  region: { type: String, required: true },
  name: { type: String, required: true },
  pronunciation: { type: String, required: true },
  usage: String
});

const LocalVariationSchema = new Schema({
  city: { type: String, required: true },
  variation: { type: String, required: true },
  uniqueAspects: [String],
  culturalReason: String
});

const DietaryTypeSchema = new Schema({
  type: { type: String, required: true },
  verified: { type: Boolean, default: false },
  notes: String
});

const AlternativeOptionSchema = new Schema({
  foodName: { type: String, required: true },
  similarity: { type: Number, min: 1, max: 10, required: true },
  culturalContext: { type: String, required: true },
  availability: String
});

const ModificationOptionSchema = new Schema({
  modification: { type: String, required: true },
  feasibility: { type: String, enum: ['easy', 'moderate', 'difficult'], required: true },
  vendorAccommodation: { type: Boolean, default: false },
  instructions: [String]
});

const CommunityFeedbackSchema = new Schema({
  userId: { type: String, required: true },
  feedback: { type: String, required: true },
  accuracy: { type: Number, min: 1, max: 5, required: true },
  culturalSensitivity: { type: Number, min: 1, max: 5, required: true },
  timestamp: { type: Date, default: Date.now },
  verified: { type: Boolean, default: false }
});

// Main schema
const ComprehensiveFoodSchema = new Schema({
  name: { type: String, required: true, index: true },
  localNames: {
    marathi: { type: String, required: true, index: true },
    hindi: { type: String, required: true, index: true },
    pronunciation: { type: String, required: true },
    regionalVariations: [RegionalNameSchema]
  },
  category: { 
    type: String, 
    enum: ['breakfast', 'evening-snack', 'regional-specialty', 'seasonal', 'festival', 'non-vegetarian', 'coastal', 'mughlai', 'street-food'],
    required: true,
    index: true
  },
  mealTiming: {
    category: { 
      type: String, 
      enum: ['early-morning', 'breakfast', 'mid-morning', 'lunch', 'afternoon', 'evening-snack', 'dinner', 'late-night'],
      required: true,
      index: true
    },
    optimalHours: {
      start: { type: String, required: true }, // HH:MM format
      end: { type: String, required: true },   // HH:MM format
      description: String
    },
    culturalContext: { type: String, required: true }
  },
  ingredients: {
    primary: [DetailedIngredientSchema],
    secondary: [DetailedIngredientSchema],
    spices: [SpiceIngredientSchema],
    allergens: [AllergenIngredientSchema]
  },
  preparation: PreparationMethodSchema,
  culturalContext: CulturalContextSchema,
  nutritionalProfile: NutritionalDataSchema,
  dietaryClassifications: {
    primary: [DietaryTypeSchema],
    restrictions: [{
      restriction: { type: String, required: true },
      severity: { type: String, enum: ['strict', 'moderate', 'flexible'], required: true },
      alternatives: [String]
    }],
    alternatives: [AlternativeOptionSchema],
    modifications: [ModificationOptionSchema]
  },
  citySpecific: {
    cityId: { type: Schema.Types.ObjectId, ref: 'City', required: true, index: true },
    localVariations: [LocalVariationSchema],
    regionalPride: { type: Boolean, default: false },
    signature: { type: Boolean, default: false, index: true }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  culturalValidation: {
    validated: { type: Boolean, default: false, index: true },
    validatedBy: String,
    validationDate: Date,
    communityFeedback: [CommunityFeedbackSchema]
  }
});

// Indexes for efficient querying
ComprehensiveFoodSchema.index({ 'citySpecific.cityId': 1, category: 1 });
ComprehensiveFoodSchema.index({ 'mealTiming.category': 1, 'citySpecific.cityId': 1 });
ComprehensiveFoodSchema.index({ 'localNames.marathi': 'text', 'localNames.hindi': 'text', name: 'text' });
ComprehensiveFoodSchema.index({ 'dietaryClassifications.primary.type': 1 });
ComprehensiveFoodSchema.index({ 'culturalValidation.validated': 1 });

// Pre-save middleware to update the updatedAt field
ComprehensiveFoodSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

export interface IComprehensiveFood extends Omit<ComprehensiveFoodItem, '_id'>, Document {}

export const ComprehensiveFood = mongoose.model<IComprehensiveFood>('ComprehensiveFood', ComprehensiveFoodSchema);