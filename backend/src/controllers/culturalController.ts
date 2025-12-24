import { Request, Response } from 'express';
import { CulturalContentRepository } from '../services/CulturalGuideService/CulturalContentRepository';
import { FestivalCalendarService } from '../services/CulturalGuideService/FestivalCalendarService';
import { ReligiousContextService } from '../services/CulturalGuideService/ReligiousContextService';

export class CulturalController {
  private culturalRepository: CulturalContentRepository;
  private festivalService: FestivalCalendarService;
  private religiousService: ReligiousContextService;

  constructor() {
    this.culturalRepository = new CulturalContentRepository();
    this.festivalService = new FestivalCalendarService(this.culturalRepository);
    this.religiousService = new ReligiousContextService(this.culturalRepository);
  }

  /**
   * GET /api/culture - Get all cultural content
   */
  getAllCulturalContent = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        type,
        tags,
        seasonality,
        region,
        limit = '50',
        offset = '0'
      } = req.query;

      let culturalContent: any[] = [];

      try {
        // Try to get data from database first
        const filter: any = {};
        
        if (region) {
          filter.region = region as string;
        }
        
        if (type) {
          filter.type = type;
        }
        
        if (tags) {
          filter.tags = Array.isArray(tags) 
            ? tags 
            : (tags as string).split(',').map(t => t.trim());
        }
        
        if (seasonality) {
          filter.seasonality = seasonality as string;
        }

        culturalContent = await this.culturalRepository.findAll(filter);
      } catch (dbError) {
        // If database fails, use fallback service
        console.warn('Database unavailable, using fallback cultural content');
        
        // Import fallback service
        const { FallbackService } = await import('../services/FallbackService/FallbackService');
        const fallbackService = FallbackService.getInstance();
        
        const fallbackData = fallbackService.getFallbackCulturalContent(region as string);
        
        // Transform fallback data to match expected format
        culturalContent = fallbackData.flatMap(regionData => [
          ...regionData.traditions.map(tradition => ({
            _id: `tradition-${tradition.name.toLowerCase().replace(/\s+/g, '-')}`,
            region: regionData.region,
            type: 'tradition',
            title: tradition.name,
            description: tradition.description,
            culturalContext: tradition.culturalContext || `Traditional practice in ${regionData.region}`,
            practicalGuidance: tradition.practicalGuidance,
            dosDonts: { 
              dos: tradition.practicalGuidance || [], 
              donts: tradition.donts || [] 
            },
            seasonality: 'year-round',
            communityRelevance: tradition.communityValues || ['local-community'],
            tags: ['tradition', 'culture'],
            // Additional fields from enhanced data
            localTraditions: tradition.communityValues,
            communityValues: tradition.communityValues,
            neighborhoods: regionData.neighborhoods?.map(n => `${n.name}: ${n.character}`),
            culturalIdentity: regionData.culturalIdentity
          })),
          ...regionData.festivals.map(festival => ({
            _id: `festival-${festival.name.toLowerCase().replace(/\s+/g, '-')}`,
            region: regionData.region,
            type: 'festival',
            title: festival.name,
            description: festival.description,
            culturalContext: festival.significance,
            practicalGuidance: ['Participate respectfully', 'Follow local customs'],
            dosDonts: { dos: ['Show respect', 'Join celebrations'], donts: ['Disrupt ceremonies'] },
            seasonality: festival.seasonality || 'seasonal',
            communityRelevance: ['religious', 'cultural'],
            tags: ['festival', 'celebration', 'religious'],
            // Additional fields
            duration: festival.seasonality,
            keyLocations: regionData.neighborhoods?.map(n => n.name),
            culturalIdentity: regionData.culturalIdentity
          }))
        ]);

        // Apply type filter to fallback data
        if (type) {
          culturalContent = culturalContent.filter(item => item.type === type);
        }
      }

      // Apply pagination
      const limitNum = Math.min(parseInt(limit as string), 100);
      const offsetNum = Math.max(parseInt(offset as string), 0);
      const paginatedResults = culturalContent.slice(offsetNum, offsetNum + limitNum);

      res.status(200).json({
        success: true,
        data: paginatedResults,
        metadata: {
          total: culturalContent.length,
          limit: limitNum,
          offset: offsetNum,
          hasMore: offsetNum + limitNum < culturalContent.length,
          filters: { type, tags, seasonality, region },
          availableTypes: ['tradition', 'festival', 'etiquette', 'religious'],
          lastUpdated: new Date().toISOString(),
          source: culturalContent.length > 0 ? 'fallback' : 'database'
        }
      });
    } catch (error) {
      console.error('Error fetching all cultural content:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve cultural information'
      });
    }
  };

  /**
   * GET /api/culture/:region - Get cultural content for a specific region
   */
  getCulturalContent = async (req: Request, res: Response): Promise<void> => {
    try {
      const { region } = req.params;
      const {
        type,
        tags,
        seasonality,
        includeEtiquette = 'true',
        includeReligious = 'false'
      } = req.query;

      if (!region || region.trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Region parameter is required'
        });
        return;
      }

      // Build filter based on query parameters
      const filter: any = { region: region.trim() };
      
      if (type) {
        filter.type = type;
      }
      
      if (tags) {
        filter.tags = Array.isArray(tags) 
          ? tags 
          : (tags as string).split(',').map(t => t.trim());
      }
      
      if (seasonality) {
        filter.seasonality = seasonality as string;
      }

      // Get cultural content
      const culturalContent = await this.culturalRepository.findAll(filter);

      // Organize content by type
      const organizedContent = {
        region: region,
        traditions: culturalContent.filter(c => c.type === 'tradition'),
        festivals: culturalContent.filter(c => c.type === 'festival'),
        etiquette: culturalContent.filter(c => c.type === 'etiquette'),
        religious: culturalContent.filter(c => c.type === 'religious'),
        totalCount: culturalContent.length
      };

      // Add additional services if requested
      const responseData: any = {
        ...organizedContent,
        metadata: {
          region,
          filters: filter,
          availableTypes: ['tradition', 'festival', 'etiquette', 'religious'],
          lastUpdated: new Date().toISOString()
        }
      };

      // Add etiquette guidelines if requested
      if (includeEtiquette === 'true') {
        try {
          responseData.etiquetteGuidelines = await this.religiousService.getRespectfulBehaviorGuidelines(region);
        } catch (error) {
          console.warn('Failed to fetch etiquette guidelines:', error);
        }
      }

      // Add religious context if requested
      if (includeReligious === 'true') {
        try {
          responseData.religiousSites = await this.religiousService.getReligiousSites(region);
        } catch (error) {
          console.warn('Failed to fetch religious sites:', error);
        }
      }

      res.status(200).json({
        success: true,
        data: responseData
      });
    } catch (error) {
      console.error('Error fetching cultural content:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve cultural information'
      });
    }
  };

  /**
   * GET /api/festivals/:region - Get festival information for a region
   */
  getFestivalInformation = async (req: Request, res: Response): Promise<void> => {
    try {
      const { region } = req.params;
      const {
        month,
        year,
        upcoming = 'false',
        days = '30',
        significance,
        season,
        includeCalendar = 'false'
      } = req.query;

      if (!region || region.trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Region parameter is required'
        });
        return;
      }

      const responseData: any = {
        region: region.trim(),
        festivals: [],
        metadata: {
          filters: {},
          totalCount: 0
        }
      };

      // Handle different query types
      if (upcoming === 'true') {
        const upcomingDays = Math.min(parseInt(days as string) || 30, 365);
        responseData.festivals = await this.festivalService.getUpcomingFestivals(region, upcomingDays);
        responseData.metadata.filters.upcoming = upcomingDays;
      } else if (month && year) {
        const monthNum = parseInt(month as string);
        const yearNum = parseInt(year as string);
        
        if (monthNum < 1 || monthNum > 12) {
          res.status(400).json({
            error: 'Bad Request',
            message: 'Month must be between 1 and 12'
          });
          return;
        }
        
        responseData.festivals = await this.festivalService.getFestivalsForMonth(monthNum, yearNum, region);
        responseData.metadata.filters = { month: monthNum, year: yearNum };
      } else if (significance) {
        responseData.festivals = await this.festivalService.getFestivalsBySignificance(significance as string, region);
        responseData.metadata.filters.significance = significance;
      } else if (season) {
        responseData.festivals = await this.festivalService.getSeasonalFestivals(season as string, region);
        responseData.metadata.filters.season = season;
      } else {
        // Get all festivals for the region
        const allFestivals = await this.culturalRepository.getFestivals(region);
        responseData.festivals = allFestivals.map(festival => ({
          id: festival._id,
          name: festival.title,
          description: festival.description,
          culturalContext: festival.culturalContext,
          seasonality: festival.seasonality,
          tags: festival.tags,
          practicalGuidance: festival.practicalGuidance,
          dosDonts: festival.dosDonts
        }));
      }

      responseData.metadata.totalCount = responseData.festivals.length;

      // Add yearly calendar if requested
      if (includeCalendar === 'true' && year) {
        const yearNum = parseInt(year as string);
        responseData.yearlyCalendar = await this.festivalService.getYearlyCalendar(yearNum, region);
      }

      res.status(200).json({
        success: true,
        data: responseData
      });
    } catch (error) {
      console.error('Error fetching festival information:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve festival information'
      });
    }
  };

  /**
   * GET /api/etiquette/:context - Get etiquette guides for specific contexts
   */
  getEtiquetteGuides = async (req: Request, res: Response): Promise<void> => {
    try {
      const { context } = req.params;
      const {
        region,
        includeReligious = 'false',
        includePhotography = 'false',
        includeGender = 'false'
      } = req.query;

      if (!context || context.trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Context parameter is required'
        });
        return;
      }

      const contextLower = context.toLowerCase().trim();
      const responseData: any = {
        context: context,
        region: region || 'general',
        guidelines: {},
        metadata: {
          availableContexts: ['religious', 'social', 'dining', 'business', 'festival', 'temple', 'general'],
          lastUpdated: new Date().toISOString()
        }
      };

      // Handle different etiquette contexts
      switch (contextLower) {
        case 'religious':
        case 'temple':
          responseData.guidelines = await this.religiousService.getTempleEtiquette(region as string);
          
          if (includeReligious === 'true') {
            responseData.religiousSites = await this.religiousService.getReligiousSites(region as string);
          }
          break;

        case 'social':
        case 'general':
          const socialNorms = await this.culturalRepository.getSocialNorms(region as string);
          responseData.guidelines = {
            context: 'social',
            generalGuidelines: socialNorms.flatMap(norm => norm.practicalGuidance),
            dressCodeRequirements: this.extractDressCodeFromContent(socialNorms),
            behaviorExpectations: socialNorms.flatMap(norm => norm.dosDonts.dos),
            commonMistakesToAvoid: socialNorms.flatMap(norm => norm.dosDonts.donts),
            culturalSensitivities: socialNorms.map(norm => norm.culturalContext)
          };
          break;

        case 'dining':
          const diningEtiquette = await this.culturalRepository.findAll({
            region: region as string,
            tags: ['dining', 'food', 'eating']
          });
          responseData.guidelines = {
            context: 'dining',
            generalGuidelines: diningEtiquette.flatMap(content => content.practicalGuidance),
            diningDos: diningEtiquette.flatMap(content => content.dosDonts.dos),
            diningDonts: diningEtiquette.flatMap(content => content.dosDonts.donts),
            culturalSignificance: diningEtiquette.map(content => content.culturalContext)
          };
          break;

        case 'festival':
          const festivalEtiquette = await this.culturalRepository.findAll({
            region: region as string,
            type: 'festival'
          });
          responseData.guidelines = {
            context: 'festival',
            generalGuidelines: festivalEtiquette.flatMap(content => content.practicalGuidance),
            participationGuidelines: festivalEtiquette.flatMap(content => content.dosDonts.dos),
            restrictionsAndTaboos: festivalEtiquette.flatMap(content => content.dosDonts.donts),
            culturalMeaning: festivalEtiquette.map(content => content.culturalContext)
          };
          break;

        default:
          // Search for context-specific etiquette
          const contextEtiquette = await this.culturalRepository.searchContent(context);
          const etiquetteContent = contextEtiquette.filter(content => content.type === 'etiquette');
          
          responseData.guidelines = {
            context: context,
            generalGuidelines: etiquetteContent.flatMap(content => content.practicalGuidance),
            dos: etiquetteContent.flatMap(content => content.dosDonts.dos),
            donts: etiquetteContent.flatMap(content => content.dosDonts.donts),
            culturalContext: etiquetteContent.map(content => content.culturalContext)
          };
      }

      // Add photography guidelines if requested
      if (includePhotography === 'true') {
        responseData.photographyGuidelines = await this.religiousService.getPhotographyGuidelines(region as string);
      }

      // Add gender-specific guidelines if requested
      if (includeGender === 'true') {
        const behaviorGuidelines = await this.religiousService.getRespectfulBehaviorGuidelines(region as string);
        responseData.genderConsiderations = behaviorGuidelines.genderConsiderations;
      }

      res.status(200).json({
        success: true,
        data: responseData
      });
    } catch (error) {
      console.error('Error fetching etiquette guides:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve etiquette information'
      });
    }
  };

  /**
   * GET /api/culture/search - Search cultural content
   */
  searchCulturalContent = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        q,
        region,
        type,
        tags,
        seasonality,
        limit = '20',
        offset = '0'
      } = req.query;

      if (!q || (q as string).trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Search query (q) is required'
        });
        return;
      }

      // Build search filter
      const filter: any = { searchQuery: (q as string).trim() };
      
      if (region) filter.region = region as string;
      if (type) filter.type = type;
      if (tags) {
        filter.tags = Array.isArray(tags) 
          ? tags 
          : (tags as string).split(',').map(t => t.trim());
      }
      if (seasonality) filter.seasonality = seasonality as string;

      // Perform search
      const searchResults = await this.culturalRepository.findAll(filter);

      // Apply pagination
      const limitNum = Math.min(parseInt(limit as string), 100);
      const offsetNum = Math.max(parseInt(offset as string), 0);
      const paginatedResults = searchResults.slice(offsetNum, offsetNum + limitNum);

      res.status(200).json({
        success: true,
        data: {
          results: paginatedResults,
          pagination: {
            total: searchResults.length,
            limit: limitNum,
            offset: offsetNum,
            hasMore: offsetNum + limitNum < searchResults.length
          },
          query: q,
          filters: filter
        }
      });
    } catch (error) {
      console.error('Error searching cultural content:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to search cultural content'
      });
    }
  };

  /**
   * GET /api/culture/types - Get available cultural content types
   */
  getCulturalTypes = async (req: Request, res: Response): Promise<void> => {
    try {
      const types = [
        {
          type: 'tradition',
          description: 'Local customs, practices, and traditional ways of life',
          examples: ['Wedding customs', 'Harvest traditions', 'Craft traditions']
        },
        {
          type: 'festival',
          description: 'Religious and cultural celebrations throughout the year',
          examples: ['Ganesh Chaturthi', 'Gudi Padwa', 'Diwali celebrations']
        },
        {
          type: 'etiquette',
          description: 'Social norms, behavioral guidelines, and cultural do\'s and don\'ts',
          examples: ['Greeting customs', 'Dining etiquette', 'Religious site behavior']
        },
        {
          type: 'religious',
          description: 'Religious sites, practices, and spiritual significance',
          examples: ['Temple protocols', 'Religious ceremonies', 'Sacred sites']
        }
      ];

      res.status(200).json({
        success: true,
        data: {
          types,
          totalTypes: types.length,
          usage: 'Use these types as filters in cultural content queries'
        }
      });
    } catch (error) {
      console.error('Error fetching cultural types:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve cultural types'
      });
    }
  };

  // Helper methods
  private extractDressCodeFromContent(content: any[]): string[] {
    const dressCodeItems: string[] = [];
    
    content.forEach(item => {
      const dressRelated = [
        ...item.practicalGuidance,
        ...item.dosDonts.dos,
        ...item.dosDonts.donts
      ].filter((guideline: string) =>
        guideline.toLowerCase().includes('dress') ||
        guideline.toLowerCase().includes('clothing') ||
        guideline.toLowerCase().includes('attire') ||
        guideline.toLowerCase().includes('wear')
      );
      
      dressCodeItems.push(...dressRelated);
    });
    
    return [...new Set(dressCodeItems)]; // Remove duplicates
  }
}