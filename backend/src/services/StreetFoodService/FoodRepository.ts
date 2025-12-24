import { StreetFoodModel, StreetFoodDocument } from '../../models/StreetFood';
import { StreetFoodItem, FoodSearchFilters, FoodCategory } from '../../../../shared/src/types/Food';
import { FilterQuery } from 'mongoose';

export interface CulturalContext {
  historicalOrigin: string;
  culturalSignificance: string;
  festivalAssociations: string[];
  communityConnection: string;
  ritualImportance?: string;
  modernAdaptations?: string;
}

export interface FoodSearchOptions {
  limit?: number;
  offset?: number;
  sortBy?: 'name' | 'popularity' | 'price' | 'rating';
  sortOrder?: 'asc' | 'desc';
}

export class FoodRepository {
  /**
   * Create a new street food item with cultural context
   */
  async createFood(foodData: Omit<StreetFoodItem, '_id' | 'createdAt' | 'updatedAt'>): Promise<StreetFoodDocument> {
    const food = new StreetFoodModel(foodData);
    return await food.save();
  }

  /**
   * Get food item by ID with full cultural context
   */
  async getFoodById(id: string): Promise<StreetFoodDocument | null> {
    return await StreetFoodModel.findById(id);
  }

  /**
   * Get food item by name (supports local names)
   */
  async getFoodByName(name: string): Promise<StreetFoodDocument | null> {
    return await StreetFoodModel.findOne({
      $or: [
        { name: new RegExp(name, 'i') },
        { 'localNames.marathi': new RegExp(name, 'i') },
        { 'localNames.hindi': new RegExp(name, 'i') }
      ]
    });
  }

  /**
   * Search foods with text query and filters
   */
  async searchFood(
    query: string, 
    filters: {
      category?: string[];
      dietaryTags?: string[];
      mealTime?: string[];
      spiceLevel?: string[];
      priceRange?: { min: number; max: number };
    } = {},
    options: { limit?: number } = {}
  ): Promise<StreetFoodDocument[]> {
    const searchQuery: FilterQuery<StreetFoodDocument> = {
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { 'localNames.marathi': { $regex: query, $options: 'i' } },
        { 'localNames.hindi': { $regex: query, $options: 'i' } },
        { culturalStory: { $regex: query, $options: 'i' } },
        { tags: { $regex: query, $options: 'i' } }
      ]
    };

    if (filters.category && filters.category.length > 0) {
      searchQuery.category = { $in: filters.category };
    }

    if (filters.dietaryTags && filters.dietaryTags.length > 0) {
      searchQuery.dietaryTags = { $in: filters.dietaryTags };
    }

    if (filters.mealTime && filters.mealTime.length > 0) {
      searchQuery.mealTime = { $in: filters.mealTime };
    }

    if (filters.spiceLevel && filters.spiceLevel.length > 0) {
      searchQuery.spiceLevel = { $in: filters.spiceLevel };
    }

    if (filters.priceRange) {
      searchQuery['priceRange.min'] = { $gte: filters.priceRange.min };
      searchQuery['priceRange.max'] = { $lte: filters.priceRange.max };
    }

    return await StreetFoodModel.find(searchQuery)
      .limit(options.limit || 10)
      .sort({ name: 1 });
  }

  /**
   * Search foods with comprehensive filtering
   */
  async searchFoods(
    query?: string, 
    filters?: FoodSearchFilters, 
    options: FoodSearchOptions = {}
  ): Promise<{ items: StreetFoodDocument[]; totalCount: number }> {
    const { limit = 20, offset = 0, sortBy = 'name', sortOrder = 'asc' } = options;
    
    let searchQuery: FilterQuery<StreetFoodDocument> = {};

    // Text search
    if (query) {
      searchQuery.$text = { $search: query };
    }

    // Apply filters
    if (filters) {
      if (filters.category) {
        searchQuery.category = filters.category;
      }

      if (filters.spiceLevel) {
        searchQuery.spiceLevel = filters.spiceLevel;
      }

      if (filters.mealTime) {
        searchQuery.mealTime = filters.mealTime;
      }

      if (filters.dietaryType && filters.dietaryType.length > 0) {
        searchQuery.dietaryTags = { $in: filters.dietaryType };
      }

      if (filters.priceRange) {
        searchQuery['priceRange.min'] = { $gte: filters.priceRange.min };
        searchQuery['priceRange.max'] = { $lte: filters.priceRange.max };
      }
    }

    // Build sort criteria
    let sortCriteria: any = {};
    switch (sortBy) {
      case 'popularity':
        sortCriteria = { 'vendors.popularityScore': sortOrder === 'asc' ? 1 : -1 };
        break;
      case 'price':
        sortCriteria = { 'priceRange.min': sortOrder === 'asc' ? 1 : -1 };
        break;
      case 'rating':
        sortCriteria = { 'vendors.customerReviews.averageRating': sortOrder === 'asc' ? 1 : -1 };
        break;
      default:
        sortCriteria = { name: sortOrder === 'asc' ? 1 : -1 };
    }

    const [items, totalCount] = await Promise.all([
      StreetFoodModel.find(searchQuery)
        .sort(sortCriteria)
        .skip(offset)
        .limit(limit),
      StreetFoodModel.countDocuments(searchQuery)
    ]);

    return { items, totalCount };
  }

  /**
   * Get foods by category with cultural context
   */
  async getFoodsByCategory(category: FoodCategory): Promise<StreetFoodDocument[]> {
    return await StreetFoodModel.find({ category }).sort({ name: 1 });
  }

  /**
   * Get foods associated with specific festivals
   */
  async getFoodsByFestival(festival: string): Promise<StreetFoodDocument[]> {
    return await StreetFoodModel.find({
      festivalConnections: new RegExp(festival, 'i')
    }).sort({ name: 1 });
  }

  /**
   * Get foods by historical origin/region
   */
  async getFoodsByOrigin(origin: string): Promise<StreetFoodDocument[]> {
    return await StreetFoodModel.find({
      $or: [
        { historicalOrigin: new RegExp(origin, 'i') },
        { tags: new RegExp(origin, 'i') }
      ]
    }).sort({ name: 1 });
  }

  /**
   * Get cultural significance data for a food item
   */
  async getCulturalContext(foodId: string): Promise<CulturalContext | null> {
    const food = await StreetFoodModel.findById(foodId);
    if (!food) return null;

    return {
      historicalOrigin: food.historicalOrigin,
      culturalSignificance: food.culturalStory,
      festivalAssociations: food.festivalConnections,
      communityConnection: food.tags.filter(tag => 
        tag.includes('community') || tag.includes('tradition')
      ).join(', '),
      ritualImportance: food.tags.find(tag => tag.includes('ritual')),
      modernAdaptations: food.tags.find(tag => tag.includes('modern'))
    };
  }

  /**
   * Track cultural significance and historical origins
   */
  async addCulturalContext(
    foodId: string, 
    context: Partial<CulturalContext>
  ): Promise<StreetFoodDocument | null> {
    const food = await StreetFoodModel.findById(foodId);
    if (!food) return null;

    if (context.historicalOrigin) {
      food.historicalOrigin = context.historicalOrigin;
    }

    if (context.culturalSignificance) {
      food.culturalStory = context.culturalSignificance;
    }

    if (context.festivalAssociations) {
      food.festivalConnections = [...new Set([
        ...food.festivalConnections,
        ...context.festivalAssociations
      ])];
    }

    // Add cultural tags
    const culturalTags = [];
    if (context.communityConnection) culturalTags.push(`community-${context.communityConnection}`);
    if (context.ritualImportance) culturalTags.push(`ritual-${context.ritualImportance}`);
    if (context.modernAdaptations) culturalTags.push(`modern-${context.modernAdaptations}`);

    food.tags = [...new Set([...food.tags, ...culturalTags])];

    return await food.save();
  }

  /**
   * Get foods by seasonal availability
   */
  async getFoodsBySeason(season: string): Promise<StreetFoodDocument[]> {
    return await StreetFoodModel.find({
      bestSeason: new RegExp(season, 'i')
    }).sort({ name: 1 });
  }

  /**
   * Get popular foods based on vendor ratings and popularity scores
   */
  async getPopularFoods(limit: number = 20): Promise<StreetFoodDocument[]> {
    return await StreetFoodModel.find()
      .sort({ 
        'vendors.popularityScore': -1,
        'vendors.customerReviews.averageRating': -1 
      })
      .limit(limit);
  }

  /**
   * Update food item
   */
  async updateFood(
    id: string, 
    updates: Partial<StreetFoodItem>
  ): Promise<StreetFoodDocument | null> {
    return await StreetFoodModel.findByIdAndUpdate(
      id, 
      updates, 
      { new: true, runValidators: true }
    );
  }

  /**
   * Delete food item
   */
  async deleteFood(id: string): Promise<boolean> {
    const result = await StreetFoodModel.findByIdAndDelete(id);
    return !!result;
  }

  /**
   * Get food statistics for cultural analysis
   */
  async getFoodStatistics(): Promise<{
    totalFoods: number;
    categoryCounts: Record<string, number>;
    festivalAssociations: Record<string, number>;
    regionalDistribution: Record<string, number>;
  }> {
    const [
      totalFoods,
      categoryStats,
      festivalStats,
      regionalStats
    ] = await Promise.all([
      StreetFoodModel.countDocuments(),
      StreetFoodModel.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      StreetFoodModel.aggregate([
        { $unwind: '$festivalConnections' },
        { $group: { _id: '$festivalConnections', count: { $sum: 1 } } }
      ]),
      StreetFoodModel.aggregate([
        { $unwind: '$tags' },
        { $match: { tags: /region|city|area/i } },
        { $group: { _id: '$tags', count: { $sum: 1 } } }
      ])
    ]);

    return {
      totalFoods,
      categoryCounts: categoryStats.reduce((acc: any, item: any) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      festivalAssociations: festivalStats.reduce((acc: any, item: any) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      regionalDistribution: regionalStats.reduce((acc: any, item: any) => {
        acc[item._id] = item.count;
        return acc;
      }, {})
    };
  }
}