// Enhanced types for comprehensive street food database
export interface DetailedIngredient {
  name: string;
  localName: string;
  quantity?: string;
  optional: boolean;
  allergenInfo?: AllergenInfo;
  nutritionalValue?: string;
}

export interface SpiceIngredient {
  name: string;
  localName: string;
  spiceLevel: number; // 1-10 scale
  essential: boolean;
  healthBenefits?: string[];
}

export interface AllergenIngredient {
  name: string;
  allergenType: AllergenType;
  severity: 'mild' | 'moderate' | 'severe';
  crossContamination: boolean;
}

export interface AllergenInfo {
  type: AllergenType;
  severity: 'mild' | 'moderate' | 'severe';
  description: string;
  alternatives?: string[];
}

export type AllergenType = 
  | 'gluten' 
  | 'dairy' 
  | 'nuts' 
  | 'soy' 
  | 'eggs' 
  | 'shellfish' 
  | 'sesame' 
  | 'mustard';

export interface PreparationMethod {
  technique: string;
  cookingTime: number;
  difficulty: 'simple' | 'moderate' | 'complex';
  traditionalTools: string[];
  modernAdaptations: string[];
  steps: string[];
}

export interface CulturalContext {
  historicalOrigin: {
    timePeriod: string;
    culturalInfluences: CulturalInfluence[];
    evolutionStory: string;
    originalCommunity: string;
  };
  festivalConnections: {
    festivals: string[];
    religiousSignificance: string;
    celebrationContext: string;
  };
  socialContext: {
    classAssociations: string[];
    workingClassOrigins: boolean;
    modernAdaptations: string[];
    culturalPreservation: string[];
  };
  eatingEtiquette: {
    traditionalMethod: string[];
    utensilUsage: string;
    sharingCustoms: string[];
    respectfulConsumption: string[];
  };
}

export interface CulturalInfluence {
  culture: 'Mughal' | 'Portuguese' | 'British' | 'Marathi' | 'Gujarati' | 'South Indian' | 'Other';
  period: string;
  influence: string;
  evidence: string[];
}

export interface FestivalConnection {
  festival: string;
  significance: string;
  preparationTradition: string;
  communityRole: string;
  seasonalTiming: string;
}

export interface CommunityInfo {
  community: string;
  role: string;
  traditions: string[];
  preservation: string[];
}

export interface NutritionalData {
  calories: number;
  macronutrients: MacroNutrient[];
  vitamins: string[];
  minerals: string[];
  healthBenefits: string[];
  dietaryWarnings: string[];
  portionSize: string;
  spiceLevel: number; // 1-10 scale
}

export interface MacroNutrient {
  type: 'protein' | 'carbohydrates' | 'fat' | 'fiber';
  amount: number;
  unit: 'g' | 'mg';
  percentage: number;
}

export type DietaryTag = 
  | 'vegetarian' 
  | 'vegan' 
  | 'gluten-free' 
  | 'dairy-free' 
  | 'nut-free' 
  | 'low-spice' 
  | 'high-protein' 
  | 'low-calorie';

export interface SpiceRating {
  level: number; // 1-10 scale
  description: string;
  tolerance: 'beginner' | 'moderate' | 'advanced' | 'expert';
  cooling: string[]; // foods/drinks to cool down
}

export type ComprehensiveFoodCategory = 
  | 'breakfast' 
  | 'evening-snack' 
  | 'regional-specialty' 
  | 'seasonal' 
  | 'festival' 
  | 'non-vegetarian' 
  | 'coastal' 
  | 'mughlai' 
  | 'street-food';

export type MealTimeCategory = 
  | 'early-morning' 
  | 'breakfast' 
  | 'mid-morning' 
  | 'lunch' 
  | 'afternoon' 
  | 'evening-snack' 
  | 'dinner' 
  | 'late-night';

export interface TimeRange {
  start: string; // HH:MM format
  end: string; // HH:MM format
  description?: string;
}

export interface RegionalName {
  region: string;
  name: string;
  pronunciation: string;
  usage: string;
}

export interface LocalVariation {
  city: string;
  variation: string;
  uniqueAspects: string[];
  culturalReason: string;
}

export interface SocialContext {
  classOrigin: string;
  modernStatus: string;
  socialOccasions: string[];
  economicSignificance: string;
}

export interface ComprehensiveDietaryType {
  type: string;
  verified: boolean;
  notes?: string;
}

export interface RestrictionInfo {
  restriction: string;
  severity: 'strict' | 'moderate' | 'flexible';
  alternatives: string[];
}

export interface AlternativeOption {
  foodName: string;
  similarity: number; // 1-10 scale
  culturalContext: string;
  availability: string;
}

export interface ModificationOption {
  modification: string;
  feasibility: 'easy' | 'moderate' | 'difficult';
  vendorAccommodation: boolean;
  instructions: string[];
}

export interface CommunityFeedback {
  userId: string;
  feedback: string;
  accuracy: number; // 1-5 scale
  culturalSensitivity: number; // 1-5 scale
  timestamp: Date;
  verified: boolean;
}

// Main comprehensive food item interface
export interface ComprehensiveFoodItem {
  _id: string;
  name: string;
  localNames: {
    marathi: string;
    hindi: string;
    pronunciation: string;
    regionalVariations: RegionalName[];
  };
  category: ComprehensiveFoodCategory;
  mealTiming: {
    category: MealTimeCategory;
    optimalHours: TimeRange;
    culturalContext: string;
  };
  ingredients: {
    primary: DetailedIngredient[];
    secondary: DetailedIngredient[];
    spices: SpiceIngredient[];
    allergens: AllergenIngredient[];
  };
  preparation: PreparationMethod;
  culturalContext: CulturalContext;
  nutritionalProfile: NutritionalData;
  dietaryClassifications: {
    primary: ComprehensiveDietaryType[];
    restrictions: RestrictionInfo[];
    alternatives: AlternativeOption[];
    modifications: ModificationOption[];
  };
  citySpecific: {
    cityId: string;
    localVariations: LocalVariation[];
    regionalPride: boolean;
    signature: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
  culturalValidation: {
    validated: boolean;
    validatedBy: string;
    validationDate: Date;
    communityFeedback: CommunityFeedback[];
  };
}