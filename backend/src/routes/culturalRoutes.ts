import { Router } from 'express';
import { CulturalController } from '../controllers/culturalController';

const router = Router();
const culturalController = new CulturalController();

// Cultural information routes
router.get('/search', culturalController.searchCulturalContent);
router.get('/types', culturalController.getCulturalTypes);
router.get('/', culturalController.getAllCulturalContent);
router.get('/:region', culturalController.getCulturalContent);

// Festival routes
router.get('/festivals/:region', culturalController.getFestivalInformation);

// Etiquette routes  
router.get('/etiquette/:context', culturalController.getEtiquetteGuides);

export { router as culturalRoutes };