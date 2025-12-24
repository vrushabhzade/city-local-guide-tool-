import { Router } from 'express';
import { FoodController } from '../controllers/foodController';

const router = Router();
const foodController = new FoodController();

// Regional food routes
router.get('/search', foodController.searchFood);
router.get('/categories', foodController.getFoodCategories);
router.get('/popular', foodController.getPopularFoods);
router.get('/stats', foodController.getFoodStats);
router.get('/festivals/:festival', foodController.getFoodsByFestival);
router.get('/:region', foodController.getRegionalFood);

// Food details routes
router.get('/:foodId/details', foodController.getFoodDetails);

// Vendor routes
router.get('/vendors/:foodId', foodController.getVendorsForFood);

// Dietary filtering routes
router.post('/dietary-filter', foodController.filterByDietaryRestrictions);

export { router as foodRoutes };