import { Request, Response } from 'express';
import { FoodRepository, FoodSearchOptions } from '../services/StreetFoodService/FoodRepository';
import { VendorLocationService, VendorSearchOptions } from '../services/StreetFoodService/VendorLocationService';
import { DietaryFilterService, DietaryFilterOptions } from '../services/StreetFoodService/DietaryFilterService';
import { EtiquetteService } from '../services/StreetFoodService/EtiquetteService';
import { 
  FoodSearchFilters, 
  FoodCategory, 
  DietaryType, 
  SpiceLevel,
  MealTime 
} from '../../../shared/src/types/Food';

export class FoodController {
  private foodRepository: FoodRepository;
  private vendorService: VendorLocationService;
  private dietaryService: DietaryFilterService;
  private etiquetteService: EtiquetteService;

  constructor() {
    this.foodRepository = new FoodRepository();
    this.vendorService = new VendorLocationService();
    this.dietaryService = new DietaryFilterService();
    this.etiquetteService = new EtiquetteService();
  }

  /**
   * GET /api/food/:region - Get regional food information
   */
  getRegionalFood = async (req: Request, res: Response): Promise<void> => {
    try {
      const { region } = req.params;
      const {
        category,
        spiceLevel,
        dietaryType,
        mealTime,
        includeVendors = 'true',
        includeCulturalContext = 'true',
        limit = '20',
        offset = '0'
      } = req.query;

      if (!region || region.trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Region parameter is required'
        });
        return;
      }

      // Build search filters
      const filters: FoodSearchFilters = {};
      
      if (category) {
        const validCategories: FoodCategory[] = ['breakfast', 'snack', 'festival', 'regional'];
        if (validCategories.includes(category as FoodCategory)) {
          filters.category = category as FoodCategory;
        }
      }

      if (spiceLevel) {
        const validSpiceLevels: SpiceLevel[] = ['mild', 'medium', 'spicy', 'very-spicy'];
        if (validSpiceLevels.includes(spiceLevel as SpiceLevel)) {
          filters.spiceLevel = spiceLevel as SpiceLevel;
        }
      }

      if (dietaryType) {
        const dietaryTypes = Array.isArray(dietaryType) 
          ? dietaryType as DietaryType[]
          : [dietaryType as DietaryType];
        filters.dietaryType = dietaryTypes;
      }

      if (mealTime) {
        const validMealTimes: MealTime[] = ['morning', 'afternoon', 'evening', 'night', 'anytime'];
        if (validMealTimes.includes(mealTime as MealTime)) {
          filters.mealTime = mealTime as MealTime;
        }
      }

      // Build search options
      const searchOptions: FoodSearchOptions = {
        limit: Math.min(parseInt(limit as string), 100),
        offset: Math.max(parseInt(offset as string), 0),
        sortBy: 'name',
        sortOrder: 'asc'
      };

      // Search for regional foods
      const { items: foods, totalCount } = await this.foodRepository.searchFoods(
        region,
        filters,
        searchOptions
      );

      // Enhance response with additional information
      const responseData: any = {
        region,
        foods: foods.map(food => ({
          id: food._id,
          name: food.name,
          localNames: food.localNames,
          category: food.category,
          description: food.culturalStory, // Use culturalStory as description
          spiceLevel: food.spiceLevel,
          dietaryTags: food.dietaryTags,
          priceRange: food.priceRange,
          mealTime: food.mealTime,
          bestSeason: food.bestSeason,
          vendors: includeVendors === 'true' ? food.vendors : undefined,
          culturalContext: includeCulturalContext === 'true' ? {
            historicalOrigin: food.historicalOrigin,
            culturalStory: food.culturalStory,
            festivalConnections: food.festivalConnections
          } : undefined
        })),
        totalCount,
        filters,
        pagination: {
          limit: searchOptions.limit,
          offset: searchOptions.offset,
          hasMore: searchOptions.offset! + searchOptions.limit! < totalCount
        }
      };

      // Add regional statistics if no specific filters
      if (!category && !spiceLevel && !dietaryType) {
        const stats = await this.foodRepository.getFoodStatistics();
        responseData.regionalStats = {
          totalFoods: stats.totalFoods,
          categoryCounts: stats.categoryCounts,
          festivalAssociations: stats.festivalAssociations
        };
      }

      res.status(200).json({
        success: true,
        data: responseData
      });
    } catch (error) {
      console.error('Error fetching regional food:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve regional food information'
      });
    }
  };

  /**
   * GET /api/food/search - Search for food items across all regions
   */
  searchFood = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        q,
        category,
        spiceLevel,
        dietaryType,
        mealTime,
        priceMin,
        priceMax,
        limit = '20',
        offset = '0',
        sortBy = 'name',
        sortOrder = 'asc'
      } = req.query;

      if (!q || (q as string).trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Search query (q) is required'
        });
        return;
      }

      // Build search filters
      const filters: FoodSearchFilters = {};
      
      if (category) filters.category = category as FoodCategory;
      if (spiceLevel) filters.spiceLevel = spiceLevel as SpiceLevel;
      if (dietaryType) {
        filters.dietaryType = Array.isArray(dietaryType) 
          ? dietaryType as DietaryType[]
          : [dietaryType as DietaryType];
      }
      if (mealTime) {
        const validMealTimes: MealTime[] = ['morning', 'afternoon', 'evening', 'night', 'anytime'];
        if (validMealTimes.includes(mealTime as MealTime)) {
          filters.mealTime = mealTime as MealTime;
        }
      }
      
      if (priceMin || priceMax) {
        filters.priceRange = {
          min: priceMin ? parseInt(priceMin as string) : 0,
          max: priceMax ? parseInt(priceMax as string) : 1000
        };
      }

      // Build search options
      const searchOptions: FoodSearchOptions = {
        limit: Math.min(parseInt(limit as string), 100),
        offset: Math.max(parseInt(offset as string), 0),
        sortBy: ['name', 'popularity', 'price'].includes(sortBy as string) 
          ? sortBy as 'name' | 'popularity' | 'price'
          : 'name',
        sortOrder: ['asc', 'desc'].includes(sortOrder as string) 
          ? sortOrder as 'asc' | 'desc'
          : 'asc'
      };

      // Perform search
      const { items: foods, totalCount } = await this.foodRepository.searchFoods(
        (q as string).trim(),
        filters,
        searchOptions
      );

      res.status(200).json({
        success: true,
        data: {
          query: q,
          results: foods.map(food => ({
            id: food._id,
            name: food.name,
            localNames: food.localNames,
            category: food.category,
            description: food.culturalStory, // Use culturalStory as description
            spiceLevel: food.spiceLevel,
            dietaryTags: food.dietaryTags,
            priceRange: food.priceRange,
            culturalStory: food.culturalStory,
            vendorCount: food.vendors.length
          })),
          totalCount,
          filters,
          pagination: {
            limit: searchOptions.limit,
            offset: searchOptions.offset,
            hasMore: searchOptions.offset! + searchOptions.limit! < totalCount
          }
        }
      });
    } catch (error) {
      console.error('Error searching food:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to search food items'
      });
    }
  };

  /**
   * GET /api/vendors/:foodId - Get vendor information for a specific food item
   */
  getVendorsForFood = async (req: Request, res: Response): Promise<void> => {
    try {
      const { foodId } = req.params;
      const {
        lat,
        lng,
        radius = '5',
        minRating = '1',
        maxPrice,
        openNow = 'false',
        sortBy = 'distance',
        includeStories = 'false'
      } = req.query;

      if (!foodId || foodId.trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Food ID is required'
        });
        return;
      }

      // Get the food item first
      const food = await this.foodRepository.getFoodById(foodId);
      if (!food) {
        res.status(404).json({
          error: 'Not Found',
          message: 'Food item not found'
        });
        return;
      }

      let vendors = food.vendors;
      let responseData: any = {
        food: {
          id: food._id,
          name: food.name,
          localNames: food.localNames,
          category: food.category,
          description: food.culturalStory // Use culturalStory as description
        },
        vendors: vendors.map(vendor => ({
          id: vendor.id,
          name: vendor.name,
          address: vendor.address,
          landmark: vendor.landmark,
          coordinates: vendor.coordinates,
          operatingHours: vendor.operatingHours,
          customerReviews: vendor.customerReviews,
          popularityScore: vendor.popularityScore,
          specialties: vendor.specialties,
          establishedYear: vendor.establishedYear
        })),
        totalVendors: vendors.length
      };

      // If location provided, filter by proximity and add distance info
      if (lat && lng) {
        const latitude = parseFloat(lat as string);
        const longitude = parseFloat(lng as string);

        if (isNaN(latitude) || isNaN(longitude)) {
          res.status(400).json({
            error: 'Bad Request',
            message: 'Invalid latitude or longitude values'
          });
          return;
        }

        // Use vendor service for location-based search
        const searchOptions: VendorSearchOptions = {
          radius: parseFloat(radius as string),
          minRating: parseFloat(minRating as string),
          maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
          openNow: openNow === 'true',
          sortBy: sortBy as any
        };

        const { vendors: nearbyVendors } = await this.vendorService.findVendorsNearby(
          latitude,
          longitude,
          searchOptions
        );

        // Filter to only vendors that serve this food
        const relevantVendors = nearbyVendors.filter(vendor =>
          food.vendors.some(foodVendor => foodVendor.id === vendor.id)
        );

        responseData.vendors = relevantVendors;
        responseData.totalVendors = relevantVendors.length;
        responseData.searchLocation = { lat: latitude, lng: longitude };
        responseData.searchRadius = parseFloat(radius as string);
      }

      // Add vendor stories if requested
      if (includeStories === 'true') {
        const vendorStories = await Promise.all(
          responseData.vendors.slice(0, 5).map(async (vendor: any) => {
            const { story } = await this.vendorService.getVendorDetails(vendor.id);
            return story;
          })
        );
        responseData.vendorStories = vendorStories.filter(story => story !== null);
      }

      res.status(200).json({
        success: true,
        data: responseData
      });
    } catch (error) {
      console.error('Error fetching vendors for food:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve vendor information'
      });
    }
  };

  /**
   * GET /api/food/:foodId/details - Get detailed information about a specific food item
   */
  getFoodDetails = async (req: Request, res: Response): Promise<void> => {
    try {
      const { foodId } = req.params;
      const {
        includeCultural = 'true',
        includeNutrition = 'true',
        includeVendors = 'true',
        includeEtiquette = 'true',
        includeDietaryAnalysis = 'false'
      } = req.query;

      if (!foodId || foodId.trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Food ID is required'
        });
        return;
      }

      const food = await this.foodRepository.getFoodById(foodId);
      if (!food) {
        res.status(404).json({
          error: 'Not Found',
          message: 'Food item not found'
        });
        return;
      }

      // Build comprehensive response
      const responseData: any = {
        id: food._id,
        name: food.name,
        localNames: food.localNames,
        category: food.category,
        description: food.culturalStory, // Use culturalStory as description
        ingredients: food.ingredients,
        preparation: food.preparation,
        spiceLevel: food.spiceLevel,
        dietaryTags: food.dietaryTags,
        priceRange: food.priceRange,
        mealTime: food.mealTime,
        bestSeason: food.bestSeason,
        eatingInstructions: food.eatingInstructions
      };

      // Add cultural context if requested
      if (includeCultural === 'true') {
        responseData.culturalContext = {
          historicalOrigin: food.historicalOrigin,
          culturalStory: food.culturalStory,
          festivalConnections: food.festivalConnections,
          tags: food.tags
        };
      }

      // Add nutritional information if requested
      if (includeNutrition === 'true') {
        responseData.nutritionalInfo = food.nutritionalInfo;
      }

      // Add vendor information if requested
      if (includeVendors === 'true') {
        responseData.vendors = food.vendors;
        responseData.vendorCount = food.vendors.length;
      }

      // Add eating etiquette if requested
      if (includeEtiquette === 'true') {
        responseData.etiquette = await this.etiquetteService.getEatingEtiquette(
          food.category
        );
      }

      // Add dietary analysis if requested
      if (includeDietaryAnalysis === 'true') {
        responseData.dietaryAnalysis = await this.dietaryService.getDietaryAnalysis(foodId);
      }

      res.status(200).json({
        success: true,
        data: responseData
      });
    } catch (error) {
      console.error('Error fetching food details:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve food details'
      });
    }
  };

  /**
   * POST /api/food/dietary-filter - Filter foods based on dietary restrictions
   */
  filterByDietaryRestrictions = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        dietaryTypes,
        allergens,
        spiceLevel,
        restrictions,
        includeAlternatives = true
      } = req.body;

      // Build dietary filter options
      const filterOptions: DietaryFilterOptions = {
        dietaryTypes,
        allergens,
        spiceLevel,
        restrictions,
        includeAlternatives
      };

      // Apply dietary filters
      const { suitable, alternatives, warnings } = await this.dietaryService.filterFoodsByDiet(
        filterOptions
      );

      res.status(200).json({
        success: true,
        data: {
          suitableFoods: suitable.map(food => ({
            id: food._id,
            name: food.name,
            localNames: food.localNames,
            category: food.category,
            description: food.culturalStory, // Use culturalStory as description
            dietaryTags: food.dietaryTags,
            spiceLevel: food.spiceLevel,
            priceRange: food.priceRange,
            allergens: food.nutritionalInfo.allergens
          })),
          alternatives: includeAlternatives ? alternatives : [],
          warnings,
          filterCriteria: filterOptions,
          totalSuitable: suitable.length,
          totalAlternatives: alternatives.length
        }
      });
    } catch (error) {
      console.error('Error filtering by dietary restrictions:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to filter foods by dietary restrictions'
      });
    }
  };

  /**
   * GET /api/food/categories - Get available food categories with counts
   */
  getFoodCategories = async (req: Request, res: Response): Promise<void> => {
    try {
      const stats = await this.foodRepository.getFoodStatistics();

      const categories = [
        {
          category: 'breakfast',
          description: 'Morning meals and breakfast items',
          count: stats.categoryCounts.breakfast || 0,
          examples: ['Poha', 'Upma', 'Misal Pav']
        },
        {
          category: 'snack',
          description: 'Light snacks and street food',
          count: stats.categoryCounts.snack || 0,
          examples: ['Vada Pav', 'Bhel Puri', 'Pani Puri']
        },
        {
          category: 'festival',
          description: 'Special foods for festivals and celebrations',
          count: stats.categoryCounts.festival || 0,
          examples: ['Modak', 'Puran Poli', 'Shrikhand']
        },
        {
          category: 'regional',
          description: 'Regional specialties and traditional dishes',
          count: stats.categoryCounts.regional || 0,
          examples: ['Kolhapuri Mutton', 'Nagpuri Saoji', 'Konkani Fish Curry']
        }
      ];

      res.status(200).json({
        success: true,
        data: {
          categories,
          totalCategories: categories.length,
          totalFoods: stats.totalFoods,
          lastUpdated: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('Error fetching food categories:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve food categories'
      });
    }
  };

  /**
   * GET /api/food/festivals/:festival - Get foods associated with a specific festival
   */
  getFoodsByFestival = async (req: Request, res: Response): Promise<void> => {
    try {
      const { festival } = req.params;

      if (!festival || festival.trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Festival parameter is required'
        });
        return;
      }

      const foods = await this.foodRepository.getFoodsByFestival(festival);

      res.status(200).json({
        success: true,
        data: {
          festival,
          foods: foods.map(food => ({
            id: food._id,
            name: food.name,
            localNames: food.localNames,
            category: food.category,
            description: food.culturalStory, // Use culturalStory as description
            culturalStory: food.culturalStory,
            festivalConnections: food.festivalConnections,
            dietaryTags: food.dietaryTags,
            priceRange: food.priceRange
          })),
          totalCount: foods.length
        }
      });
    } catch (error) {
      console.error('Error fetching foods by festival:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve festival foods'
      });
    }
  };

  /**
   * GET /api/food/popular - Get popular foods based on ratings and popularity
   */
  getPopularFoods = async (req: Request, res: Response): Promise<void> => {
    try {
      const { limit = '20', region } = req.query;

      let foods = await this.foodRepository.getPopularFoods(parseInt(limit as string));

      // Filter by region if specified
      if (region) {
        foods = foods.filter(food => 
          food.tags.some(tag => 
            tag.toLowerCase().includes((region as string).toLowerCase())
          ) ||
          food.historicalOrigin.toLowerCase().includes((region as string).toLowerCase())
        );
      }

      res.status(200).json({
        success: true,
        data: {
          foods: foods.map(food => ({
            id: food._id,
            name: food.name,
            localNames: food.localNames,
            category: food.category,
            description: food.culturalStory, // Use culturalStory as description
            averageRating: food.vendors.reduce((sum, v) => sum + v.customerReviews.averageRating, 0) / food.vendors.length,
            popularityScore: food.vendors.reduce((sum, v) => sum + v.popularityScore, 0) / food.vendors.length,
            priceRange: food.priceRange,
            vendorCount: food.vendors.length
          })),
          totalCount: foods.length,
          region: region || 'all',
          criteria: 'Based on vendor ratings and popularity scores'
        }
      });
    } catch (error) {
      console.error('Error fetching popular foods:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve popular foods'
      });
    }
  };

  /**
   * GET /api/food/stats - Get comprehensive food statistics
   */
  getFoodStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const [foodStats, vendorAnalytics] = await Promise.all([
        this.foodRepository.getFoodStatistics(),
        this.vendorService.getVendorAnalytics()
      ]);

      res.status(200).json({
        success: true,
        data: {
          foods: foodStats,
          vendors: vendorAnalytics,
          summary: {
            totalFoods: foodStats.totalFoods,
            totalVendors: vendorAnalytics.totalVendors,
            averageVendorRating: vendorAnalytics.averageRating,
            topCategories: Object.entries(foodStats.categoryCounts)
              .sort(([,a], [,b]) => b - a)
              .slice(0, 3)
              .map(([category, count]) => ({ category, count }))
          },
          lastUpdated: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('Error fetching food stats:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve food statistics'
      });
    }
  };
}