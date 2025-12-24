import { Request, Response } from 'express';
import { TranslationEngine } from '../services/SlangTranslatorService/TranslationEngine';
import { PhraseRepository } from '../services/SlangTranslatorService/PhraseRepository';
import { PronunciationService } from '../services/SlangTranslatorService/PronunciationService';
import { 
  Language, 
  FormalityLevel, 
  PhraseCategory, 
  TranslationRequest 
} from '../../../shared/src/types/Translation';

export class TranslationController {
  private translationEngine: TranslationEngine;
  private phraseRepository: PhraseRepository;
  private pronunciationService: PronunciationService;

  constructor() {
    this.translationEngine = new TranslationEngine();
    this.phraseRepository = new PhraseRepository();
    this.pronunciationService = new PronunciationService();
  }

  /**
   * POST /api/translate - Bidirectional translation between English and local languages
   */
  translateText = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        text,
        sourceLanguage,
        targetLanguage,
        category,
        formalityLevel,
        region,
        includePronunciation = 'true',
        includeVariations = 'false'
      } = req.body;

      // Validate required fields
      if (!text || !sourceLanguage || !targetLanguage) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'text, sourceLanguage, and targetLanguage are required'
        });
        return;
      }

      // Validate language values
      const validLanguages: Language[] = ['english', 'marathi', 'hindi'];
      if (!validLanguages.includes(sourceLanguage) || !validLanguages.includes(targetLanguage)) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Invalid language. Supported languages: english, marathi, hindi'
        });
        return;
      }

      if (sourceLanguage === targetLanguage) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Source and target languages cannot be the same'
        });
        return;
      }

      // Build translation request
      const translationRequest: TranslationRequest = {
        text: text.trim(),
        sourceLanguage,
        targetLanguage,
        category: category as PhraseCategory,
        formalityLevel: formalityLevel as FormalityLevel,
        region
      };

      // Perform translation
      const translationResponse = await this.translationEngine.translate(translationRequest);

      // Enhance response based on query parameters
      const responseData: any = {
        ...translationResponse,
        metadata: {
          sourceLanguage,
          targetLanguage,
          category: category || 'general',
          formalityLevel: formalityLevel || 'casual',
          region: region || 'general'
        }
      };

      // Add pronunciation guide if requested
      if (includePronunciation === 'true' && translationResponse.translations.length > 0) {
        const firstTranslation = translationResponse.translations[0];
        responseData.detailedPronunciation = this.pronunciationService.generatePhoneticGuide(
          firstTranslation.translatedText,
          targetLanguage,
          region
        );
      }

      // Add regional variations if requested
      if (includeVariations === 'true' && translationResponse.translations.length > 0) {
        const firstTranslation = translationResponse.translations[0];
        responseData.regionalVariations = this.pronunciationService.getRegionalVariations(
          firstTranslation.translatedText,
          targetLanguage
        );
      }

      res.status(200).json({
        success: true,
        data: responseData
      });
    } catch (error) {
      console.error('Error translating text:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to translate text'
      });
    }
  };

  /**
   * GET /api/phrases/:category - Get phrase categories with optional filtering
   */
  getPhrasesByCategory = async (req: Request, res: Response): Promise<void> => {
    try {
      const { category } = req.params;
      const {
        formalityLevel,
        culturalSensitivity,
        tags,
        limit = '50',
        sortBy = 'frequency',
        region,
        difficulty = 'all'
      } = req.query;

      // Validate category
      const validCategories: PhraseCategory[] = [
        'greeting', 'market', 'food', 'transport', 'social', 'emergency', 
        'directions', 'accommodation', 'shopping', 'cultural'
      ];

      if (!validCategories.includes(category as PhraseCategory)) {
        res.status(400).json({
          error: 'Bad Request',
          message: `Invalid category. Valid categories: ${validCategories.join(', ')}`
        });
        return;
      }

      // Build search options
      const searchOptions: any = {
        formalityLevel: formalityLevel as FormalityLevel,
        culturalSensitivity: culturalSensitivity as 'low' | 'medium' | 'high',
        limit: Math.min(parseInt(limit as string), 100),
        sortBy: sortBy as string
      };

      if (tags) {
        searchOptions.tags = Array.isArray(tags) 
          ? tags 
          : (tags as string).split(',').map(t => t.trim());
      }

      // Get phrases based on difficulty level
      let phrases;
      if (difficulty === 'beginner') {
        phrases = await this.phraseRepository.getBeginnerPhrases(category as PhraseCategory);
      } else if (difficulty === 'advanced') {
        phrases = await this.phraseRepository.getAdvancedPhrases(category as PhraseCategory);
      } else {
        phrases = await this.phraseRepository.getPhrasesByCategory(
          category as PhraseCategory, 
          searchOptions
        );
      }

      // Filter by region if specified
      if (region) {
        phrases = phrases.filter(phrase => 
          phrase.regionalVariations.some(rv => 
            rv.region.toLowerCase().includes((region as string).toLowerCase())
          ) || phrase.regionalVariations.length === 0
        );
      }

      // Transform phrases for response
      const transformedPhrases = phrases.map(phrase => ({
        id: phrase._id,
        english: phrase.englishPhrase,
        marathi: phrase.marathiTranslation,
        hindi: phrase.hindiTranslation,
        pronunciation: phrase.pronunciation,
        category: phrase.category,
        formalityLevel: phrase.formalityLevel,
        context: phrase.context,
        culturalSensitivity: phrase.culturalSensitivity,
        tags: phrase.tags,
        usageFrequency: phrase.usageFrequency,
        regionalVariations: phrase.regionalVariations
      }));

      res.status(200).json({
        success: true,
        data: {
          category,
          phrases: transformedPhrases,
          totalCount: transformedPhrases.length,
          filters: {
            formalityLevel,
            culturalSensitivity,
            tags,
            region,
            difficulty
          },
          metadata: {
            availableDifficulties: ['all', 'beginner', 'advanced'],
            availableFormalityLevels: ['formal', 'casual', 'friendly'],
            availableSensitivityLevels: ['low', 'medium', 'high']
          }
        }
      });
    } catch (error) {
      console.error('Error fetching phrases by category:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve phrases'
      });
    }
  };

  /**
   * GET /api/pronunciation/:text - Get pronunciation guides for specific text
   */
  getPronunciationGuide = async (req: Request, res: Response): Promise<void> => {
    try {
      const { text } = req.params;
      const {
        language = 'marathi',
        region,
        includeAnalysis = 'true',
        includeVariations = 'false',
        includeComparison = 'false',
        compareWith
      } = req.query;

      if (!text || text.trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Text parameter is required'
        });
        return;
      }

      // Validate language
      const validLanguages: Language[] = ['english', 'marathi', 'hindi'];
      if (!validLanguages.includes(language as Language)) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Invalid language. Supported languages: english, marathi, hindi'
        });
        return;
      }

      const decodedText = decodeURIComponent(text);
      const responseData: any = {};

      // Generate basic pronunciation guide
      responseData.pronunciationGuide = this.pronunciationService.generatePhoneticGuide(
        decodedText,
        language as Language,
        region as string
      );

      // Add detailed analysis if requested
      if (includeAnalysis === 'true') {
        responseData.analysis = this.pronunciationService.analyzePronunciation(
          decodedText,
          language as Language
        );

        responseData.difficultyAssessment = this.pronunciationService.getDifficultyScore(
          decodedText,
          language as Language
        );

        responseData.breakdown = this.pronunciationService.breakDownWord(
          decodedText,
          language as Language
        );
      }

      // Add regional variations if requested
      if (includeVariations === 'true') {
        responseData.regionalVariations = this.pronunciationService.getRegionalVariations(
          decodedText,
          language as Language
        );
      }

      // Add language comparison if requested
      if (includeComparison === 'true' && compareWith) {
        const compareLanguage = compareWith as Language;
        if (validLanguages.includes(compareLanguage) && compareLanguage !== language) {
          responseData.languageComparison = this.pronunciationService.comparePronunciation(
            decodedText,
            compareLanguage,
            language as Language
          );
        }
      }

      // Add audio metadata
      responseData.audioMetadata = this.pronunciationService.generateAudioPronunciation(
        decodedText,
        language as Language,
        region as string
      );

      res.status(200).json({
        success: true,
        data: {
          text: decodedText,
          language,
          region: region || 'general',
          ...responseData
        }
      });
    } catch (error) {
      console.error('Error generating pronunciation guide:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to generate pronunciation guide'
      });
    }
  };

  /**
   * POST /api/translate/batch - Batch translation for multiple phrases
   */
  translateBatch = async (req: Request, res: Response): Promise<void> => {
    try {
      const { translations } = req.body;

      if (!translations || !Array.isArray(translations)) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'translations array is required'
        });
        return;
      }

      if (translations.length === 0) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'translations array cannot be empty'
        });
        return;
      }

      if (translations.length > 50) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Maximum 50 translations allowed per batch'
        });
        return;
      }

      // Validate each translation request
      const validLanguages: Language[] = ['english', 'marathi', 'hindi'];
      for (let i = 0; i < translations.length; i++) {
        const translation = translations[i];
        if (!translation.text || !translation.sourceLanguage || !translation.targetLanguage) {
          res.status(400).json({
            error: 'Bad Request',
            message: `Translation ${i + 1}: text, sourceLanguage, and targetLanguage are required`
          });
          return;
        }

        if (!validLanguages.includes(translation.sourceLanguage) || 
            !validLanguages.includes(translation.targetLanguage)) {
          res.status(400).json({
            error: 'Bad Request',
            message: `Translation ${i + 1}: Invalid language`
          });
          return;
        }
      }

      // Perform batch translation
      const results = await this.translationEngine.translateBatch(translations);

      res.status(200).json({
        success: true,
        data: {
          results,
          totalProcessed: results.length,
          metadata: {
            batchSize: translations.length,
            processedAt: new Date().toISOString()
          }
        }
      });
    } catch (error) {
      console.error('Error in batch translation:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to process batch translation'
      });
    }
  };

  /**
   * GET /api/phrases/search - Search phrases across all categories
   */
  searchPhrases = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        q,
        category,
        formalityLevel,
        culturalSensitivity,
        tags,
        limit = '20',
        sortBy = 'relevance'
      } = req.query;

      if (!q || (q as string).trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Search query (q) is required'
        });
        return;
      }

      // Build search options
      const searchOptions: any = {
        category: category as PhraseCategory,
        formalityLevel: formalityLevel as FormalityLevel,
        culturalSensitivity: culturalSensitivity as 'low' | 'medium' | 'high',
        limit: Math.min(parseInt(limit as string), 100),
        sortBy: sortBy as string
      };

      if (tags) {
        searchOptions.tags = Array.isArray(tags) 
          ? tags 
          : (tags as string).split(',').map(t => t.trim());
      }

      // Perform search
      const phrases = await this.phraseRepository.searchPhrases(
        (q as string).trim(),
        searchOptions
      );

      // Transform results
      const transformedPhrases = phrases.map(phrase => ({
        id: phrase._id,
        english: phrase.englishPhrase,
        marathi: phrase.marathiTranslation,
        hindi: phrase.hindiTranslation,
        pronunciation: phrase.pronunciation,
        category: phrase.category,
        formalityLevel: phrase.formalityLevel,
        context: phrase.context,
        culturalSensitivity: phrase.culturalSensitivity,
        tags: phrase.tags,
        usageFrequency: phrase.usageFrequency,
        relevanceScore: phrase.usageFrequency // Simplified relevance scoring
      }));

      res.status(200).json({
        success: true,
        data: {
          query: q,
          results: transformedPhrases,
          totalCount: transformedPhrases.length,
          filters: searchOptions
        }
      });
    } catch (error) {
      console.error('Error searching phrases:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to search phrases'
      });
    }
  };

  /**
   * GET /api/phrases/random - Get random phrases for practice
   */
  getRandomPhrases = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        count = '5',
        category,
        difficulty = 'all'
      } = req.query;

      const phraseCount = Math.min(parseInt(count as string), 20);

      let phrases;
      if (difficulty === 'beginner') {
        phrases = await this.phraseRepository.getBeginnerPhrases(category as PhraseCategory);
        phrases = phrases.slice(0, phraseCount);
      } else if (difficulty === 'advanced') {
        phrases = await this.phraseRepository.getAdvancedPhrases(category as PhraseCategory);
        phrases = phrases.slice(0, phraseCount);
      } else {
        phrases = await this.phraseRepository.getRandomPhrases(
          phraseCount,
          category as PhraseCategory
        );
      }

      // Transform phrases
      const transformedPhrases = phrases.map(phrase => ({
        id: phrase._id,
        english: phrase.englishPhrase,
        marathi: phrase.marathiTranslation,
        hindi: phrase.hindiTranslation,
        pronunciation: phrase.pronunciation,
        category: phrase.category,
        formalityLevel: phrase.formalityLevel,
        context: phrase.context,
        tags: phrase.tags
      }));

      res.status(200).json({
        success: true,
        data: {
          phrases: transformedPhrases,
          count: transformedPhrases.length,
          category: category || 'all',
          difficulty
        }
      });
    } catch (error) {
      console.error('Error fetching random phrases:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve random phrases'
      });
    }
  };

  /**
   * GET /api/translations/slang - Get comprehensive slang data for the explorer
   */
  getSlangData = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        category,
        search,
        limit = '50'
      } = req.query;

      // Try to get data from database first
      let slangEntries = [];
      
      try {
        // Attempt to get from phrase repository
        if (category && category !== 'all') {
          slangEntries = await this.phraseRepository.getPhrasesByCategory(
            category as PhraseCategory,
            { limit: parseInt(limit as string) }
          );
        } else {
          // Get all phrases if no category specified
          const stats = await this.phraseRepository.getPhraseStats();
          slangEntries = stats.mostPopular.slice(0, parseInt(limit as string));
        }
      } catch (dbError) {
        console.log('Database unavailable, using fallback slang data');
        // Use fallback service for slang data
        const { FallbackService } = await import('../services/FallbackService/FallbackService');
        const fallbackService = FallbackService.getInstance();
        await fallbackService.initialize();
        
        const fallbackTranslations = fallbackService.getFallbackTranslations();
        
        // Transform fallback data to match expected format
        slangEntries = fallbackTranslations.map((translation: any) => ({
          englishText: translation.englishText,
          marathiText: translation.marathiText,
          hindiText: translation.hindiText,
          pronunciation: translation.pronunciation,
          category: translation.category,
          meaning: translation.meaning,
          context: translation.context,
          culturalSignificance: translation.culturalSignificance,
          usageFrequency: translation.usageFrequency,
          toneVariations: translation.toneVariations,
          usageExamples: translation.usageExamples,
          regionalVariations: translation.regionalVariations,
          whenToUse: translation.whenToUse,
          whenToAvoid: translation.whenToAvoid,
          culturalNote: translation.culturalNote,
          relatedPhrases: translation.relatedPhrases,
          commonResponses: translation.commonResponses,
          bargainingFollowUps: translation.bargainingFollowUps,
          autoRickshawTerms: translation.autoRickshawTerms,
          driverRefusalResponses: translation.driverRefusalResponses,
          usageLevels: translation.usageLevels,
          handGesture: translation.handGesture
        }));
      }

      // Filter by search term if provided
      if (search) {
        const searchTerm = (search as string).toLowerCase();
        slangEntries = slangEntries.filter((entry: any) =>
          entry.englishText?.toLowerCase().includes(searchTerm) ||
          entry.marathiText?.toLowerCase().includes(searchTerm) ||
          entry.hindiText?.toLowerCase().includes(searchTerm) ||
          entry.meaning?.toLowerCase().includes(searchTerm) ||
          entry.context?.toLowerCase().includes(searchTerm)
        );
      }

      // Filter by category if provided
      if (category && category !== 'all') {
        slangEntries = slangEntries.filter((entry: any) => entry.category === category);
      }

      res.status(200).json({
        success: true,
        data: slangEntries,
        metadata: {
          totalCount: slangEntries.length,
          category: category || 'all',
          search: search || '',
          source: slangEntries.length > 0 ? 'database' : 'fallback'
        }
      });
    } catch (error) {
      console.error('Error fetching slang data:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve slang data'
      });
    }
  };

  /**
   * GET /api/phrases/stats - Get phrase repository statistics
   */
  getPhraseStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const stats = await this.phraseRepository.getPhraseStats();

      res.status(200).json({
        success: true,
        data: {
          ...stats,
          availableCategories: Object.keys(stats.byCategory),
          availableFormalityLevels: Object.keys(stats.byFormality),
          lastUpdated: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('Error fetching phrase stats:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve phrase statistics'
      });
    }
  };
}