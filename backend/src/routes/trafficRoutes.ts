import { Router } from 'express';
import { TrafficController } from '../controllers/trafficController';

const router = Router();
const trafficController = new TrafficController();

// Route planning endpoints
router.post('/', trafficController.planJourney);
router.post('/quick-estimate', trafficController.getQuickEstimate);
router.get('/alternatives', trafficController.getAlternativeOptions);

// Traffic information endpoints
router.get('/traffic/:route', trafficController.getTrafficInfo);
router.get('/traffic/updates/:routeId', trafficController.getTrafficUpdates);

// Safety assessment endpoints
router.get('/safety/:route', trafficController.getSafetyAssessment);

// Service statistics
router.get('/stats', trafficController.getTrafficStats);

export { router as trafficRoutes };