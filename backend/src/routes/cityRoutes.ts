import { Router } from 'express';
import { CityController } from '../controllers/cityController';

const router = Router();
const cityController = new CityController();

// City information routes
router.get('/search', cityController.searchCities);
router.get('/stats', cityController.getCityStats);
router.get('/:name', cityController.getCityDetails);
router.get('/:name/attractions', cityController.getCityAttractions);
router.get('/:name/distance', cityController.calculateDistanceFromCity);

export { router as cityRoutes };