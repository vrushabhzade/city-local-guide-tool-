import { Router } from 'express';
import { TranslationController } from '../controllers/translationController';

const router = Router();
const translationController = new TranslationController();

// Translation routes
router.post('/', translationController.translateText);
router.post('/batch', translationController.translateBatch);

// Slang explorer route
router.get('/slang', translationController.getSlangData);

// Phrase routes
router.get('/phrases/search', translationController.searchPhrases);
router.get('/phrases/random', translationController.getRandomPhrases);
router.get('/phrases/stats', translationController.getPhraseStats);
router.get('/phrases/:category', translationController.getPhrasesByCategory);

// Pronunciation routes
router.get('/pronunciation/:text', translationController.getPronunciationGuide);

export { router as translationRoutes };