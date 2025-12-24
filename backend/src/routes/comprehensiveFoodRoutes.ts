import { Router } from 'express';
import {
  getCityFoods,
  getFoodDetails,
  searchFoods,
  getFoodsByMealTime,
  getFoodsByDiet,
  getSignatureFoods,
  getFoodsByFestival,
  getFoodsBySpiceLevel,
  getCityFoodStats,
  addFoodFeedback,
  seedFoodDatabase,
  getFoodPreparationMethod,
  storeFoodPreparationMethod,
  addFoodIngredientSubstitution,
  getFoodIngredientSubstitutions,
  getFoodsByDifficulty,
  getFoodsByCookingTime,
  getCookingTechniques,
  suggestAlternativePreparations,
  updatePreparationWithAnalysis,
  advancedFoodSearch,
  getPopularSearches,
  fuzzyFoodSearch,
  pronunciationFoodSearch
} from '../controllers/comprehensiveFoodController';

const router = Router();

// City-based food routes
router.get('/cities/:cityId/foods', getCityFoods);
router.get('/cities/:cityId/signature', getSignatureFoods);
router.get('/cities/:cityId/stats', getCityFoodStats);

// Food item routes
router.get('/foods/:foodId', getFoodDetails);
router.post('/foods/:foodId/feedback', addFoodFeedback);

// Recipe and preparation routes
router.get('/foods/:foodId/preparation', getFoodPreparationMethod);
router.post('/foods/:foodId/preparation', storeFoodPreparationMethod);
router.post('/foods/:foodId/preparation/analyze', updatePreparationWithAnalysis);
router.get('/foods/:foodId/substitutions', getFoodIngredientSubstitutions);
router.post('/foods/:foodId/substitutions', addFoodIngredientSubstitution);
router.get('/foods/:foodId/alternatives', suggestAlternativePreparations);

// Search and filtering routes
router.get('/search', searchFoods);
router.get('/search/advanced', advancedFoodSearch);
router.get('/search/fuzzy', fuzzyFoodSearch);
router.get('/search/pronunciation', pronunciationFoodSearch);
router.get('/search/popular', getPopularSearches);
router.get('/meal-time/:mealTime', getFoodsByMealTime);
router.get('/dietary', getFoodsByDiet);
router.get('/festival/:festival', getFoodsByFestival);
router.get('/spice-level', getFoodsBySpiceLevel);
router.get('/difficulty/:difficulty', getFoodsByDifficulty);
router.get('/cooking-time', getFoodsByCookingTime);

// Cooking techniques and guidance
router.get('/techniques/:category', getCookingTechniques);

// Database management routes
router.post('/seed', seedFoodDatabase);

export default router;