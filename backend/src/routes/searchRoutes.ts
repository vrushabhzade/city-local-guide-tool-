import { Router } from 'express';
import { searchController } from '../controllers/searchController';

const router = Router();

/**
 * @route GET /api/search/suggestions
 * @desc Get search suggestions based on user input
 * @query q - Search query string (required, min 2 characters)
 * @query limit - Maximum number of suggestions to return (optional, default: 8)
 * @access Public
 */
router.get('/suggestions', searchController.getSuggestions.bind(searchController));

/**
 * @route GET /api/search
 * @desc Perform comprehensive search across all categories
 * @query q - Search query string (required)
 * @query categories - Comma-separated list of categories to search (optional)
 * @query cityTier - Comma-separated list of city tiers (optional)
 * @query culturalType - Comma-separated list of cultural content types (optional)
 * @query foodCategory - Comma-separated list of food categories (optional)
 * @query dietaryType - Comma-separated list of dietary types (optional)
 * @query mealTime - Comma-separated list of meal times (optional)
 * @query spiceLevel - Comma-separated list of spice levels (optional)
 * @query priceMin - Minimum price filter (optional)
 * @query priceMax - Maximum price filter (optional)
 * @query location - Location filter (optional)
 * @query limit - Maximum number of results to return (optional, default: 20)
 * @query offset - Number of results to skip for pagination (optional, default: 0)
 * @query sortBy - Sort criteria: relevance, name, category (optional, default: relevance)
 * @query sortOrder - Sort order: asc, desc (optional, default: desc)
 * @access Public
 */
router.get('/', searchController.search.bind(searchController));

/**
 * @route GET /api/search/popular
 * @desc Get popular search terms
 * @access Public
 */
router.get('/popular', searchController.getPopularSearches.bind(searchController));

export { router as searchRoutes };