import { Request, Response } from 'express';
import { FoodItemManager } from '../services/ComprehensiveFoodService/FoodItemManager';
import { FoodDataSeeder } from '../services/ComprehensiveFoodService/FoodDataSeeder';
import { CulturalContextProcessor } from '../services/ComprehensiveFoodService/CulturalContextProcessor';
import { RecipeInformationService } from '../services/ComprehensiveFoodService/RecipeInformationService';
import { MultiLanguageSearchEngine } from '../services/ComprehensiveFoodService/MultiLanguageSearchEngine';

const foodManager = new FoodItemManager();
const foodSeeder = new FoodDataSeeder();
const culturalProcessor = new CulturalContextProcessor();
const recipeService = new RecipeInformationService();
const searchEngine = new MultiLanguageSearchEngine();

/**
 * Get comprehensive food information for a city
 */
export const getCityFoods = async (req: Request, res: Response): Promise<void> => {
  try {
    const { cityId } = req.params;
    const { category, mealTime, signature, validated } = req.query;

    const options = {
      category: category as string,
      mealTime: mealTime as string,
      signature: signature === 'true',
      validated: validated === 'true'
    };

    const foods = await foodManager.getFoodsByCity(cityId, options);
    
    res.json({
      success: true,
      data: foods,
      count: foods.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get city foods',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get comprehensive food details by ID
 */
export const getFoodDetails = async (req: Request, res: Response): Promise<void> => {
  try {
    const { foodId } = req.params;
    const food = await foodManager.getFoodById(foodId);
    
    if (!food) {
      res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
      return;
    }

    res.json({
      success: true,
      data: food
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get food details',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Search foods with cultural context
 */
export const searchFoods = async (req: Request, res: Response): Promise<void> => {
  try {
    const { q: searchTerm } = req.query;
    const { cityId, category, limit } = req.query;

    if (!searchTerm) {
      res.status(400).json({
        success: false,
        message: 'Search term is required'
      });
      return;
    }

    const options = {
      cityId: cityId as string,
      category: category as string,
      limit: limit ? parseInt(limit as string) : undefined
    };

    const foods = await foodManager.searchFoods(searchTerm as string, options);
    
    res.json({
      success: true,
      data: foods,
      count: foods.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to search foods',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get foods by meal timing
 */
export const getFoodsByMealTime = async (req: Request, res: Response): Promise<void> => {
  try {
    const { mealTime } = req.params;
    const { cityId } = req.query;

    const foods = await foodManager.getFoodsByMealTime(mealTime, cityId as string);
    
    res.json({
      success: true,
      data: foods,
      count: foods.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get foods by meal time',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get foods by dietary restrictions
 */
export const getFoodsByDiet = async (req: Request, res: Response): Promise<void> => {
  try {
    const { restrictions } = req.query;
    const { cityId } = req.query;

    if (!restrictions) {
      res.status(400).json({
        success: false,
        message: 'Dietary restrictions are required'
      });
      return;
    }

    const restrictionArray = (restrictions as string).split(',');
    const foods = await foodManager.getFoodsByDietaryRestrictions(restrictionArray, cityId as string);
    
    res.json({
      success: true,
      data: foods,
      count: foods.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get foods by dietary restrictions',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get signature foods for a city
 */
export const getSignatureFoods = async (req: Request, res: Response): Promise<void> => {
  try {
    const { cityId } = req.params;
    const foods = await foodManager.getSignatureFoods(cityId);
    
    res.json({
      success: true,
      data: foods,
      count: foods.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get signature foods',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get foods by festival
 */
export const getFoodsByFestival = async (req: Request, res: Response): Promise<void> => {
  try {
    const { festival } = req.params;
    const { cityId } = req.query;

    const foods = await foodManager.getFoodsByFestival(festival, cityId as string);
    
    res.json({
      success: true,
      data: foods,
      count: foods.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get foods by festival',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get foods by spice level
 */
export const getFoodsBySpiceLevel = async (req: Request, res: Response): Promise<void> => {
  try {
    const { minLevel, maxLevel } = req.query;
    const { cityId } = req.query;

    if (!minLevel || !maxLevel) {
      res.status(400).json({
        success: false,
        message: 'Min and max spice levels are required'
      });
      return;
    }

    const foods = await foodManager.getFoodsBySpiceLevel(
      parseInt(minLevel as string),
      parseInt(maxLevel as string),
      cityId as string
    );
    
    res.json({
      success: true,
      data: foods,
      count: foods.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get foods by spice level',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get city food statistics
 */
export const getCityFoodStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const { cityId } = req.params;
    const stats = await foodManager.getCityFoodStats(cityId);
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get city food statistics',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Add community feedback to food item
 */
export const addFoodFeedback = async (req: Request, res: Response): Promise<void> => {
  try {
    const { foodId } = req.params;
    const { userId, feedback, accuracy, culturalSensitivity } = req.body;

    if (!userId || !feedback || accuracy === undefined || culturalSensitivity === undefined) {
      res.status(400).json({
        success: false,
        message: 'All feedback fields are required'
      });
      return;
    }

    const updatedFood = await foodManager.addCommunityFeedback(foodId, {
      userId,
      feedback,
      accuracy,
      culturalSensitivity
    });
    
    res.json({
      success: true,
      data: updatedFood,
      message: 'Feedback added successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to add feedback',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Seed comprehensive Maharashtra food database
 */
export const seedFoodDatabase = async (req: Request, res: Response): Promise<void> => {
  try {
    await foodSeeder.seedMaharashtraFoodData();
    
    res.json({
      success: true,
      message: 'Maharashtra Street Food Database seeded successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to seed food database',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get foods by cultural influence
 */
export const getFoodsByCulturalInfluence = async (req: Request, res: Response): Promise<void> => {
  try {
    const { culture } = req.params;
    const { cityId } = req.query;

    const foods = await culturalProcessor.getFoodsByCulturalInfluence(culture, cityId as string);
    
    res.json({
      success: true,
      data: foods,
      count: foods.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get foods by cultural influence',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get foods by time period
 */
export const getFoodsByTimePeriod = async (req: Request, res: Response): Promise<void> => {
  try {
    const { timePeriod } = req.params;
    const { cityId } = req.query;

    const foods = await culturalProcessor.getFoodsByTimePeriod(timePeriod, cityId as string);
    
    res.json({
      success: true,
      data: foods,
      count: foods.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get foods by time period',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get working class foods
 */
export const getWorkingClassFoods = async (req: Request, res: Response): Promise<void> => {
  try {
    const { cityId } = req.query;

    const foods = await culturalProcessor.getWorkingClassFoods(cityId as string);
    
    res.json({
      success: true,
      data: foods,
      count: foods.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get working class foods',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get foods by original community
 */
export const getFoodsByOriginalCommunity = async (req: Request, res: Response): Promise<void> => {
  try {
    const { community } = req.params;
    const { cityId } = req.query;

    const foods = await culturalProcessor.getFoodsByOriginalCommunity(community, cityId as string);
    
    res.json({
      success: true,
      data: foods,
      count: foods.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get foods by original community',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get cultural statistics for a city
 */
export const getCulturalStatistics = async (req: Request, res: Response): Promise<void> => {
  try {
    const { cityId } = req.params;
    const stats = await culturalProcessor.getCulturalStatistics(cityId);
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get cultural statistics',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Update historical origin for a food item
 */
export const updateFoodHistoricalOrigin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { foodId } = req.params;
    const { timePeriod, culturalInfluences, evolutionStory, originalCommunity } = req.body;

    if (!timePeriod || !evolutionStory || !originalCommunity) {
      res.status(400).json({
        success: false,
        message: 'Time period, evolution story, and original community are required'
      });
      return;
    }

    const updatedFood = await culturalProcessor.updateHistoricalOrigin(foodId, {
      timePeriod,
      culturalInfluences: culturalInfluences || [],
      evolutionStory,
      originalCommunity
    });
    
    res.json({
      success: true,
      data: updatedFood,
      message: 'Historical origin updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update historical origin',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Add festival connection to a food item
 */
export const addFoodFestivalConnection = async (req: Request, res: Response): Promise<void> => {
  try {
    const { foodId } = req.params;
    const { festival, significance, preparationTradition, communityRole, seasonalTiming } = req.body;

    if (!festival || !significance) {
      res.status(400).json({
        success: false,
        message: 'Festival and significance are required'
      });
      return;
    }

    const updatedFood = await culturalProcessor.addFestivalConnection(foodId, {
      festival,
      significance,
      preparationTradition: preparationTradition || '',
      communityRole: communityRole || '',
      seasonalTiming: seasonalTiming || ''
    });
    
    res.json({
      success: true,
      data: updatedFood,
      message: 'Festival connection added successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to add festival connection',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Update social context for a food item
 */
export const updateFoodSocialContext = async (req: Request, res: Response): Promise<void> => {
  try {
    const { foodId } = req.params;
    const { classAssociations, workingClassOrigins, modernAdaptations, culturalPreservation } = req.body;

    const updatedFood = await culturalProcessor.updateSocialContext(foodId, {
      classAssociations: classAssociations || [],
      workingClassOrigins: workingClassOrigins || false,
      modernAdaptations: modernAdaptations || [],
      culturalPreservation: culturalPreservation || []
    });
    
    res.json({
      success: true,
      data: updatedFood,
      message: 'Social context updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update social context',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Update eating etiquette for a food item
 */
export const updateFoodEatingEtiquette = async (req: Request, res: Response): Promise<void> => {
  try {
    const { foodId } = req.params;
    const { traditionalMethod, utensilUsage, sharingCustoms, respectfulConsumption } = req.body;

    const updatedFood = await culturalProcessor.updateEatingEtiquette(foodId, {
      traditionalMethod: traditionalMethod || [],
      utensilUsage: utensilUsage || '',
      sharingCustoms: sharingCustoms || [],
      respectfulConsumption: respectfulConsumption || []
    });
    
    res.json({
      success: true,
      data: updatedFood,
      message: 'Eating etiquette updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update eating etiquette',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get preparation method for a food item
 */
export const getFoodPreparationMethod = async (req: Request, res: Response): Promise<void> => {
  try {
    const { foodId } = req.params;
    const preparationMethod = await recipeService.getPreparationMethod(foodId);
    
    if (!preparationMethod) {
      res.status(404).json({
        success: false,
        message: 'Preparation method not found'
      });
      return;
    }

    res.json({
      success: true,
      data: preparationMethod
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get preparation method',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Store preparation method for a food item
 */
export const storeFoodPreparationMethod = async (req: Request, res: Response): Promise<void> => {
  try {
    const { foodId } = req.params;
    const { technique, cookingTime, difficulty, traditionalTools, modernAdaptations, steps } = req.body;

    if (!technique || cookingTime === undefined || !difficulty) {
      res.status(400).json({
        success: false,
        message: 'Technique, cooking time, and difficulty are required'
      });
      return;
    }

    const preparationMethod = {
      technique,
      cookingTime,
      difficulty,
      traditionalTools: traditionalTools || [],
      modernAdaptations: modernAdaptations || [],
      steps: steps || []
    };

    const updatedFood = await recipeService.storePreparationMethod(foodId, preparationMethod);
    
    res.json({
      success: true,
      data: updatedFood,
      message: 'Preparation method stored successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to store preparation method',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Add ingredient substitution for a food item
 */
export const addFoodIngredientSubstitution = async (req: Request, res: Response): Promise<void> => {
  try {
    const { foodId } = req.params;
    const { originalIngredient, substitution, reason, culturalContext, difficultyChange, tasteImpact } = req.body;

    if (!originalIngredient || !substitution || !reason) {
      res.status(400).json({
        success: false,
        message: 'Original ingredient, substitution, and reason are required'
      });
      return;
    }

    const substitutionData = {
      originalIngredient,
      substitution,
      reason,
      culturalContext: culturalContext || '',
      difficultyChange: difficultyChange || 'same',
      tasteImpact: tasteImpact || 'minimal'
    };

    const updatedFood = await recipeService.addIngredientSubstitution(foodId, substitutionData);
    
    res.json({
      success: true,
      data: updatedFood,
      message: 'Ingredient substitution added successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to add ingredient substitution',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get ingredient substitutions for a food item
 */
export const getFoodIngredientSubstitutions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { foodId } = req.params;
    const substitutions = await recipeService.getIngredientSubstitutions(foodId);
    
    res.json({
      success: true,
      data: substitutions,
      count: substitutions.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get ingredient substitutions',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get foods by preparation difficulty
 */
export const getFoodsByDifficulty = async (req: Request, res: Response): Promise<void> => {
  try {
    const { difficulty } = req.params;
    const { cityId } = req.query;

    if (!['simple', 'moderate', 'complex'].includes(difficulty)) {
      res.status(400).json({
        success: false,
        message: 'Difficulty must be simple, moderate, or complex'
      });
      return;
    }

    const foods = await recipeService.getFoodsByDifficulty(
      difficulty as 'simple' | 'moderate' | 'complex',
      cityId as string
    );
    
    res.json({
      success: true,
      data: foods,
      count: foods.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get foods by difficulty',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get foods by cooking time range
 */
export const getFoodsByCookingTime = async (req: Request, res: Response): Promise<void> => {
  try {
    const { minTime, maxTime } = req.query;
    const { cityId } = req.query;

    if (!minTime || !maxTime) {
      res.status(400).json({
        success: false,
        message: 'Min and max cooking times are required'
      });
      return;
    }

    const foods = await recipeService.getFoodsByCookingTime(
      parseInt(minTime as string),
      parseInt(maxTime as string),
      cityId as string
    );
    
    res.json({
      success: true,
      data: foods,
      count: foods.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get foods by cooking time',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get cooking techniques for a food category
 */
export const getCookingTechniques = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category } = req.params;
    const techniques = await recipeService.getCookingTechniques(category);
    
    res.json({
      success: true,
      data: techniques,
      count: techniques.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get cooking techniques',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Suggest alternative preparations for dietary restrictions
 */
export const suggestAlternativePreparations = async (req: Request, res: Response): Promise<void> => {
  try {
    const { foodId } = req.params;
    const { dietaryRestriction } = req.query;

    if (!dietaryRestriction) {
      res.status(400).json({
        success: false,
        message: 'Dietary restriction is required'
      });
      return;
    }

    const alternatives = await recipeService.suggestAlternativePreparations(
      foodId,
      dietaryRestriction as string
    );
    
    res.json({
      success: true,
      data: alternatives,
      count: alternatives.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to suggest alternative preparations',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Update preparation with comprehensive analysis
 */
export const updatePreparationWithAnalysis = async (req: Request, res: Response): Promise<void> => {
  try {
    const { foodId } = req.params;
    const { ingredients, spices, technique, cookingTime } = req.body;

    if (!ingredients || !technique || cookingTime === undefined) {
      res.status(400).json({
        success: false,
        message: 'Ingredients, technique, and cooking time are required'
      });
      return;
    }

    const updatedFood = await recipeService.updatePreparationWithAnalysis(
      foodId,
      ingredients,
      spices || [],
      technique,
      cookingTime
    );
    
    res.json({
      success: true,
      data: updatedFood,
      message: 'Preparation updated with comprehensive analysis'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update preparation with analysis',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Advanced multi-language search with comprehensive filtering
 */
export const advancedFoodSearch = async (req: Request, res: Response): Promise<void> => {
  try {
    const { q: query } = req.query;
    const {
      cityId,
      category,
      mealTime,
      dietaryRestrictions,
      allergens,
      spiceLevel,
      culturalInfluence,
      festival,
      difficulty,
      cookingTime,
      validated,
      signature,
      limit,
      offset,
      sortBy,
      sortOrder,
      fuzzyThreshold,
      includePronunciation,
      includeIngredients,
      includeCulturalContext
    } = req.query;

    // Build filters
    const filters: any = {};
    if (cityId) filters.cityId = cityId as string;
    if (category) filters.category = category as string;
    if (mealTime) filters.mealTime = mealTime as string;
    if (validated !== undefined) filters.validated = validated === 'true';
    if (signature !== undefined) filters.signature = signature === 'true';
    if (culturalInfluence) filters.culturalInfluence = culturalInfluence as string;
    if (festival) filters.festival = festival as string;
    if (difficulty) filters.difficulty = difficulty as string;

    if (dietaryRestrictions) {
      filters.dietaryRestrictions = (dietaryRestrictions as string).split(',');
    }

    if (allergens) {
      filters.allergens = (allergens as string).split(',');
    }

    if (spiceLevel) {
      const [min, max] = (spiceLevel as string).split('-').map(Number);
      filters.spiceLevel = { min, max };
    }

    if (cookingTime) {
      const [min, max] = (cookingTime as string).split('-').map(Number);
      filters.cookingTime = { min, max };
    }

    // Build options
    const options: any = {};
    if (limit) options.limit = parseInt(limit as string);
    if (offset) options.offset = parseInt(offset as string);
    if (sortBy) options.sortBy = sortBy as string;
    if (sortOrder) options.sortOrder = sortOrder as string;
    if (fuzzyThreshold) options.fuzzyThreshold = parseFloat(fuzzyThreshold as string);
    if (includePronunciation !== undefined) options.includePronunciation = includePronunciation === 'true';
    if (includeIngredients !== undefined) options.includeIngredients = includeIngredients === 'true';
    if (includeCulturalContext !== undefined) options.includeCulturalContext = includeCulturalContext === 'true';

    const result = await searchEngine.search(query as string || '', filters, options);
    
    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to perform advanced search',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get popular searches and trending foods
 */
export const getPopularSearches = async (req: Request, res: Response): Promise<void> => {
  try {
    const { cityId } = req.query;

    const result = await searchEngine.getPopularSearches(cityId as string);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get popular searches',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Fuzzy search for foods with pronunciation support
 */
export const fuzzyFoodSearch = async (req: Request, res: Response): Promise<void> => {
  try {
    const { q: query, threshold, cityId } = req.query;

    if (!query) {
      res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
      return;
    }

    const filters: any = {};
    if (cityId) filters.cityId = cityId as string;

    const results = await searchEngine.fuzzySearch(
      query as string,
      filters,
      threshold ? parseFloat(threshold as string) : undefined
    );
    
    res.json({
      success: true,
      data: results,
      count: results.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to perform fuzzy search',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Pronunciation-based search for local language support
 */
export const pronunciationFoodSearch = async (req: Request, res: Response): Promise<void> => {
  try {
    const { q: query, cityId } = req.query;

    if (!query) {
      res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
      return;
    }

    const filters: any = {};
    if (cityId) filters.cityId = cityId as string;

    const results = await searchEngine.pronunciationSearch(query as string, filters);
    
    res.json({
      success: true,
      data: results,
      count: results.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to perform pronunciation search',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};