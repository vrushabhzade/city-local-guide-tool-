import { z } from 'zod';
import { GeoPointSchema } from './City';

// Street food types and enums
export const FoodCategorySchema = z.enum(['breakfast', 'snack', 'lunch', 'dinner', 'dessert', 'beverage', 'festival', 'regional']);
export type FoodCategory = z.infer<typeof FoodCategorySchema>;

export const MealTimeSchema = z.enum(['morning', 'afternoon', 'evening', 'night', 'anytime']);
export type MealTime = z.infer<typeof MealTimeSchema>;

export const DietaryTypeSchema = z.enum(['vegetarian', 'vegan', 'non-vegetarian', 'jain', 'gluten-free']);
export type DietaryType = z.infer<typeof DietaryTypeSchema>;

export const SpiceLevelSchema = z.enum(['mild', 'medium', 'spicy', 'very-spicy']);
export type SpiceLevel = z.infer<typeof SpiceLevelSchema>;

export const IngredientSchema = z.object({
  name: z.string(),
  localName: z.string(),
  quantity: z.string().optional(),
  allergens: z.array(z.string()),
  nutritionalValue: z.string().optional()
});
export type Ingredient = z.infer<typeof IngredientSchema>;

export const NutritionalDataSchema = z.object({
  calories: z.number().optional(),
  protein: z.number().optional(),
  carbs: z.number().optional(),
  fat: z.number().optional(),
  fiber: z.number().optional(),
  sodium: z.number().optional(),
  healthBenefits: z.array(z.string()),
  allergens: z.array(z.string())
});
export type NutritionalData = z.infer<typeof NutritionalDataSchema>;

export const PriceRangeSchema = z.object({
  min: z.number(),
  max: z.number(),
  currency: z.literal('INR'),
  portionSize: z.string(),
  valueRating: z.number().min(1).max(5)
});
export type PriceRange = z.infer<typeof PriceRangeSchema>;

export const VendorLocationSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string(),
  coordinates: GeoPointSchema,
  landmark: z.string(),
  operatingHours: z.object({
    open: z.string(),
    close: z.string(),
    days: z.array(z.string())
  }),
  contactInfo: z.object({
    phone: z.string().optional(),
    whatsapp: z.string().optional()
  }),
  vendorStory: z.string(),
  establishedYear: z.number().optional(),
  specialties: z.array(z.string()),
  hygienRating: z.number().min(1).max(5),
  popularityScore: z.number().min(1).max(10),
  customerReviews: z.object({
    averageRating: z.number().min(1).max(5),
    totalReviews: z.number(),
    highlights: z.array(z.string())
  })
});
export type VendorLocation = z.infer<typeof VendorLocationSchema>;

export const SeasonInfoSchema = z.object({
  availability: z.enum(['year-round', 'seasonal', 'festival-only']),
  bestMonths: z.array(z.string()),
  seasonalVariations: z.string().optional(),
  festivalAssociation: z.array(z.string())
});
export type SeasonInfo = z.infer<typeof SeasonInfoSchema>;

export const DietaryInfoSchema = z.object({
  type: z.array(DietaryTypeSchema),
  allergens: z.array(z.string()),
  spiceLevel: SpiceLevelSchema,
  alternatives: z.array(z.object({
    restriction: z.string(),
    alternative: z.string(),
    description: z.string()
  })),
  healthConsiderations: z.array(z.string())
});
export type DietaryInfo = z.infer<typeof DietaryInfoSchema>;

export const CulturalSignificanceSchema = z.object({
  historicalOrigin: z.string(),
  culturalContext: z.string(),
  socialSignificance: z.string(),
  ritualImportance: z.string().optional(),
  communityConnection: z.string(),
  modernAdaptations: z.string().optional()
});
export type CulturalSignificance = z.infer<typeof CulturalSignificanceSchema>;

// Main Street Food interface
export const StreetFoodSchema = z.object({
  name: z.string(),
  localName: z.string(),
  pronunciation: z.string(),
  ingredients: z.array(IngredientSchema),
  preparation: z.string(),
  culturalSignificance: CulturalSignificanceSchema,
  historicalOrigin: z.string(),
  festivalAssociation: z.array(z.string()),
  vendorLocations: z.array(VendorLocationSchema),
  costRange: PriceRangeSchema,
  dietaryInfo: DietaryInfoSchema,
  eatingEtiquette: z.array(z.string()),
  seasonality: SeasonInfoSchema,
  nutritionalInfo: NutritionalDataSchema,
  servingStyle: z.string(),
  accompaniments: z.array(z.string()),
  regionalVariations: z.array(z.object({
    region: z.string(),
    variation: z.string(),
    differences: z.string()
  })),
  popularityRating: z.number().min(1).max(10),
  difficultyToFind: z.enum(['common', 'moderate', 'rare', 'very-rare'])
});
export type StreetFood = z.infer<typeof StreetFoodSchema>;

// Database model for Street Food Item
export const StreetFoodItemSchema = z.object({
  _id: z.string().optional(),
  name: z.string(),
  localNames: z.object({
    marathi: z.string(),
    hindi: z.string()
  }),
  category: FoodCategorySchema,
  ingredients: z.array(IngredientSchema),
  preparation: z.string(),
  culturalStory: z.string(),
  historicalOrigin: z.string(),
  festivalConnections: z.array(z.string()),
  nutritionalInfo: NutritionalDataSchema,
  vendors: z.array(VendorLocationSchema),
  priceRange: PriceRangeSchema,
  dietaryTags: z.array(z.string()),
  bestSeason: z.array(z.string()),
  eatingInstructions: z.array(z.string()),
  spiceLevel: SpiceLevelSchema,
  mealTime: z.array(MealTimeSchema),
  tags: z.array(z.string()),
  createdAt: z.date(),
  updatedAt: z.date()
});

export type StreetFoodItem = z.infer<typeof StreetFoodItemSchema>;

// Search and filter types
export const FoodSearchFiltersSchema = z.object({
  category: FoodCategorySchema.optional(),
  dietaryType: z.array(DietaryTypeSchema).optional(),
  spiceLevel: SpiceLevelSchema.optional(),
  mealTime: MealTimeSchema.optional(),
  priceRange: z.object({
    min: z.number(),
    max: z.number()
  }).optional(),
  location: z.string().optional(),
  availability: z.enum(['available', 'seasonal', 'all']).optional()
});
export type FoodSearchFilters = z.infer<typeof FoodSearchFiltersSchema>;

export const FoodSearchResultSchema = z.object({
  items: z.array(StreetFoodSchema),
  totalCount: z.number(),
  filters: FoodSearchFiltersSchema,
  suggestions: z.array(z.string()),
  popularItems: z.array(z.string())
});
export type FoodSearchResult = z.infer<typeof FoodSearchResultSchema>;