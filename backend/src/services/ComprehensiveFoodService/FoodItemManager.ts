import { ComprehensiveFood, IComprehensiveFood } from '../../models/ComprehensiveFood';
import { ComprehensiveFoodItem } from '../../../../shared/src/types/ComprehensiveFood';

export class FoodItemManager {
  /**
   * Create a new comprehensive food item with cultural context
   */
  async createFoodItem(foodData: Partial<ComprehensiveFoodItem>): Promise<IComprehensiveFood> {
    try {
      const food = new ComprehensiveFood(foodData);
      return await food.save();
    } catch (error) {
      throw new Error(`Failed to create food item: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get food items by city with cultural context
   */
  async getFoodsByCity(cityId: string, options?: {
    category?: string;
    mealTime?: string;
    signature?: boolean;
    validated?: boolean;
  }): Promise<IComprehensiveFood[]> {
    try {
      const query: any = { 'citySpecific.cityId': cityId };
      
      if (options?.category) {
        query.category = options.category;
      }
      
      if (options?.mealTime) {
        query['mealTiming.category'] = options.mealTime;
      }
      
      if (options?.signature !== undefined) {
        query['citySpecific.signature'] = options.signature;
      }
      
      if (options?.validated !== undefined) {
        query['culturalValidation.validated'] = options.validated;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .sort({ 'mealTiming.optimalHours.start': 1 });
    } catch (error) {
      throw new Error(`Failed to get foods by city: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get food item by ID with full cultural context
   */
  async getFoodById(foodId: string): Promise<IComprehensiveFood | null> {
    try {
      return await ComprehensiveFood.findById(foodId)
        .populate('citySpecific.cityId');
    } catch (error) {
      throw new Error(`Failed to get food by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Search foods by name (English, Marathi, Hindi)
   */
  async searchFoods(searchTerm: string, options?: {
    cityId?: string;
    category?: string;
    limit?: number;
  }): Promise<IComprehensiveFood[]> {
    try {
      const query: any = {
        $or: [
          { name: { $regex: searchTerm, $options: 'i' } },
          { 'localNames.marathi': { $regex: searchTerm, $options: 'i' } },
          { 'localNames.hindi': { $regex: searchTerm, $options: 'i' } }
        ]
      };

      if (options?.cityId) {
        query['citySpecific.cityId'] = options.cityId;
      }

      if (options?.category) {
        query.category = options.category;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .limit(options?.limit || 20)
        .sort({ 'culturalValidation.validated': -1, name: 1 });
    } catch (error) {
      throw new Error(`Failed to search foods: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get foods by meal timing
   */
  async getFoodsByMealTime(mealTimeCategory: string, cityId?: string): Promise<IComprehensiveFood[]> {
    try {
      const query: any = { 'mealTiming.category': mealTimeCategory };
      
      if (cityId) {
        query['citySpecific.cityId'] = cityId;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .sort({ 'mealTiming.optimalHours.start': 1 });
    } catch (error) {
      throw new Error(`Failed to get foods by meal time: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get foods by dietary restrictions
   */
  async getFoodsByDietaryRestrictions(restrictions: string[], cityId?: string): Promise<IComprehensiveFood[]> {
    try {
      const query: any = {
        'dietaryClassifications.primary.type': { $in: restrictions }
      };
      
      if (cityId) {
        query['citySpecific.cityId'] = cityId;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .sort({ name: 1 });
    } catch (error) {
      throw new Error(`Failed to get foods by dietary restrictions: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get foods by festival association
   */
  async getFoodsByFestival(festival: string, cityId?: string): Promise<IComprehensiveFood[]> {
    try {
      const query: any = {
        'culturalContext.festivalConnections.festivals': festival
      };
      
      if (cityId) {
        query['citySpecific.cityId'] = cityId;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .sort({ name: 1 });
    } catch (error) {
      throw new Error(`Failed to get foods by festival: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get signature foods for a city
   */
  async getSignatureFoods(cityId: string): Promise<IComprehensiveFood[]> {
    try {
      return await ComprehensiveFood.find({
        'citySpecific.cityId': cityId,
        'citySpecific.signature': true
      })
        .populate('citySpecific.cityId')
        .sort({ 'culturalValidation.validated': -1, name: 1 });
    } catch (error) {
      throw new Error(`Failed to get signature foods: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update food item with cultural validation
   */
  async updateFoodItem(foodId: string, updateData: Partial<ComprehensiveFoodItem>): Promise<IComprehensiveFood | null> {
    try {
      return await ComprehensiveFood.findByIdAndUpdate(
        foodId,
        { ...updateData, updatedAt: new Date() },
        { new: true, runValidators: true }
      ).populate('citySpecific.cityId');
    } catch (error) {
      throw new Error(`Failed to update food item: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Add community feedback to food item
   */
  async addCommunityFeedback(foodId: string, feedback: {
    userId: string;
    feedback: string;
    accuracy: number;
    culturalSensitivity: number;
  }): Promise<IComprehensiveFood | null> {
    try {
      return await ComprehensiveFood.findByIdAndUpdate(
        foodId,
        {
          $push: {
            'culturalValidation.communityFeedback': {
              ...feedback,
              timestamp: new Date(),
              verified: false
            }
          }
        },
        { new: true }
      ).populate('citySpecific.cityId');
    } catch (error) {
      throw new Error(`Failed to add community feedback: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Validate food item culturally
   */
  async validateFoodItem(foodId: string, validatedBy: string): Promise<IComprehensiveFood | null> {
    try {
      return await ComprehensiveFood.findByIdAndUpdate(
        foodId,
        {
          'culturalValidation.validated': true,
          'culturalValidation.validatedBy': validatedBy,
          'culturalValidation.validationDate': new Date()
        },
        { new: true }
      ).populate('citySpecific.cityId');
    } catch (error) {
      throw new Error(`Failed to validate food item: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get foods with allergen warnings
   */
  async getFoodsWithAllergens(allergens: string[], cityId?: string): Promise<IComprehensiveFood[]> {
    try {
      const query: any = {
        'ingredients.allergens.allergenType': { $in: allergens }
      };
      
      if (cityId) {
        query['citySpecific.cityId'] = cityId;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .sort({ name: 1 });
    } catch (error) {
      throw new Error(`Failed to get foods with allergens: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get foods by spice level range
   */
  async getFoodsBySpiceLevel(minLevel: number, maxLevel: number, cityId?: string): Promise<IComprehensiveFood[]> {
    try {
      const query: any = {
        'nutritionalProfile.spiceLevel': { $gte: minLevel, $lte: maxLevel }
      };
      
      if (cityId) {
        query['citySpecific.cityId'] = cityId;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .sort({ 'nutritionalProfile.spiceLevel': 1, name: 1 });
    } catch (error) {
      throw new Error(`Failed to get foods by spice level: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get foods by cultural influence
   */
  async getFoodsByCulturalInfluence(culture: string, cityId?: string): Promise<IComprehensiveFood[]> {
    try {
      const query: any = {
        'culturalContext.historicalOrigin.culturalInfluences.culture': culture
      };
      
      if (cityId) {
        query['citySpecific.cityId'] = cityId;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .sort({ name: 1 });
    } catch (error) {
      throw new Error(`Failed to get foods by cultural influence: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Delete food item
   */
  async deleteFoodItem(foodId: string): Promise<boolean> {
    try {
      const result = await ComprehensiveFood.findByIdAndDelete(foodId);
      return !!result;
    } catch (error) {
      throw new Error(`Failed to delete food item: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get food statistics for a city
   */
  async getCityFoodStats(cityId: string): Promise<{
    totalFoods: number;
    signatureFoods: number;
    validatedFoods: number;
    categoryCounts: { [key: string]: number };
    mealTimeCounts: { [key: string]: number };
  }> {
    try {
      const [
        totalFoods,
        signatureFoods,
        validatedFoods,
        categoryStats,
        mealTimeStats
      ] = await Promise.all([
        ComprehensiveFood.countDocuments({ 'citySpecific.cityId': cityId }),
        ComprehensiveFood.countDocuments({ 'citySpecific.cityId': cityId, 'citySpecific.signature': true }),
        ComprehensiveFood.countDocuments({ 'citySpecific.cityId': cityId, 'culturalValidation.validated': true }),
        ComprehensiveFood.aggregate([
          { $match: { 'citySpecific.cityId': cityId } },
          { $group: { _id: '$category', count: { $sum: 1 } } }
        ]),
        ComprehensiveFood.aggregate([
          { $match: { 'citySpecific.cityId': cityId } },
          { $group: { _id: '$mealTiming.category', count: { $sum: 1 } } }
        ])
      ]);

      const categoryCounts: { [key: string]: number } = {};
      categoryStats.forEach((stat: any) => {
        categoryCounts[stat._id] = stat.count;
      });

      const mealTimeCounts: { [key: string]: number } = {};
      mealTimeStats.forEach((stat: any) => {
        mealTimeCounts[stat._id] = stat.count;
      });

      return {
        totalFoods,
        signatureFoods,
        validatedFoods,
        categoryCounts,
        mealTimeCounts
      };
    } catch (error) {
      throw new Error(`Failed to get city food stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}