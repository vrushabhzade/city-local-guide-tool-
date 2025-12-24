import { ComprehensiveFood, IComprehensiveFood } from '../../models/ComprehensiveFood';
import { CulturalInfluence } from '../../../../shared/src/types/ComprehensiveFood';

export interface HistoricalOriginData {
  timePeriod: string;
  culturalInfluences: CulturalInfluence[];
  evolutionStory: string;
  originalCommunity: string;
}

export interface FestivalConnectionData {
  festival: string;
  significance: string;
  preparationTradition: string;
  communityRole: string;
  seasonalTiming: string;
}

export interface SocialContextData {
  classAssociations: string[];
  workingClassOrigins: boolean;
  modernAdaptations: string[];
  culturalPreservation: string[];
}

export interface CommunityConnectionData {
  community: string;
  role: string;
  traditions: string[];
  preservation: string[];
}

/**
 * CulturalContextProcessor handles historical origins, festival connections,
 * and social context for comprehensive food items
 */
export class CulturalContextProcessor {
  
  /**
   * Add or update historical origin information for a food item
   */
  async updateHistoricalOrigin(
    foodId: string, 
    historicalData: HistoricalOriginData
  ): Promise<IComprehensiveFood | null> {
    try {
      return await ComprehensiveFood.findByIdAndUpdate(
        foodId,
        {
          'culturalContext.historicalOrigin': historicalData,
          updatedAt: new Date()
        },
        { new: true, runValidators: true }
      ).populate('citySpecific.cityId');
    } catch (error) {
      throw new Error(`Failed to update historical origin: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Add festival connection to a food item
   */
  async addFestivalConnection(
    foodId: string, 
    festivalData: FestivalConnectionData
  ): Promise<IComprehensiveFood | null> {
    try {
      // First check if festival already exists
      const food = await ComprehensiveFood.findById(foodId);
      if (!food) {
        throw new Error('Food item not found');
      }

      const existingFestivals = food.culturalContext?.festivalConnections?.festivals || [];
      if (existingFestivals.includes(festivalData.festival)) {
        throw new Error('Festival connection already exists');
      }

      return await ComprehensiveFood.findByIdAndUpdate(
        foodId,
        {
          $push: {
            'culturalContext.festivalConnections.festivals': festivalData.festival
          },
          $set: {
            'culturalContext.festivalConnections.religiousSignificance': festivalData.significance,
            'culturalContext.festivalConnections.celebrationContext': festivalData.preparationTradition,
            updatedAt: new Date()
          }
        },
        { new: true, runValidators: true }
      ).populate('citySpecific.cityId');
    } catch (error) {
      throw new Error(`Failed to add festival connection: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update social context information for a food item
   */
  async updateSocialContext(
    foodId: string, 
    socialData: SocialContextData
  ): Promise<IComprehensiveFood | null> {
    try {
      return await ComprehensiveFood.findByIdAndUpdate(
        foodId,
        {
          'culturalContext.socialContext': socialData,
          updatedAt: new Date()
        },
        { new: true, runValidators: true }
      ).populate('citySpecific.cityId');
    } catch (error) {
      throw new Error(`Failed to update social context: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Add cultural influence to historical origin
   */
  async addCulturalInfluence(
    foodId: string, 
    influence: CulturalInfluence
  ): Promise<IComprehensiveFood | null> {
    try {
      return await ComprehensiveFood.findByIdAndUpdate(
        foodId,
        {
          $push: {
            'culturalContext.historicalOrigin.culturalInfluences': influence
          },
          updatedAt: new Date()
        },
        { new: true, runValidators: true }
      ).populate('citySpecific.cityId');
    } catch (error) {
      throw new Error(`Failed to add cultural influence: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get foods by historical time period
   */
  async getFoodsByTimePeriod(timePeriod: string, cityId?: string): Promise<IComprehensiveFood[]> {
    try {
      const query: any = {
        'culturalContext.historicalOrigin.timePeriod': { $regex: timePeriod, $options: 'i' }
      };
      
      if (cityId) {
        query['citySpecific.cityId'] = cityId;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .sort({ name: 1 });
    } catch (error) {
      throw new Error(`Failed to get foods by time period: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get foods by cultural influence
   */
  async getFoodsByCulturalInfluence(
    culture: string, 
    cityId?: string
  ): Promise<IComprehensiveFood[]> {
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
   * Get foods by community origin
   */
  async getFoodsByOriginalCommunity(
    community: string, 
    cityId?: string
  ): Promise<IComprehensiveFood[]> {
    try {
      const query: any = {
        'culturalContext.historicalOrigin.originalCommunity': { $regex: community, $options: 'i' }
      };
      
      if (cityId) {
        query['citySpecific.cityId'] = cityId;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .sort({ name: 1 });
    } catch (error) {
      throw new Error(`Failed to get foods by original community: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get foods with working class origins
   */
  async getWorkingClassFoods(cityId?: string): Promise<IComprehensiveFood[]> {
    try {
      const query: any = {
        'culturalContext.socialContext.workingClassOrigins': true
      };
      
      if (cityId) {
        query['citySpecific.cityId'] = cityId;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .sort({ name: 1 });
    } catch (error) {
      throw new Error(`Failed to get working class foods: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get foods by class association
   */
  async getFoodsByClassAssociation(
    classType: string, 
    cityId?: string
  ): Promise<IComprehensiveFood[]> {
    try {
      const query: any = {
        'culturalContext.socialContext.classAssociations': classType
      };
      
      if (cityId) {
        query['citySpecific.cityId'] = cityId;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .sort({ name: 1 });
    } catch (error) {
      throw new Error(`Failed to get foods by class association: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get cultural preservation efforts for foods
   */
  async getFoodsWithPreservationEfforts(cityId?: string): Promise<IComprehensiveFood[]> {
    try {
      const query: any = {
        'culturalContext.socialContext.culturalPreservation': { $exists: true, $ne: [] }
      };
      
      if (cityId) {
        query['citySpecific.cityId'] = cityId;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .sort({ name: 1 });
    } catch (error) {
      throw new Error(`Failed to get foods with preservation efforts: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Add cultural preservation effort to a food item
   */
  async addPreservationEffort(
    foodId: string, 
    preservationEffort: string
  ): Promise<IComprehensiveFood | null> {
    try {
      return await ComprehensiveFood.findByIdAndUpdate(
        foodId,
        {
          $addToSet: {
            'culturalContext.socialContext.culturalPreservation': preservationEffort
          },
          updatedAt: new Date()
        },
        { new: true, runValidators: true }
      ).populate('citySpecific.cityId');
    } catch (error) {
      throw new Error(`Failed to add preservation effort: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Add modern adaptation to a food item
   */
  async addModernAdaptation(
    foodId: string, 
    adaptation: string
  ): Promise<IComprehensiveFood | null> {
    try {
      return await ComprehensiveFood.findByIdAndUpdate(
        foodId,
        {
          $addToSet: {
            'culturalContext.socialContext.modernAdaptations': adaptation
          },
          updatedAt: new Date()
        },
        { new: true, runValidators: true }
      ).populate('citySpecific.cityId');
    } catch (error) {
      throw new Error(`Failed to add modern adaptation: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get comprehensive cultural statistics for a city
   */
  async getCulturalStatistics(cityId: string): Promise<{
    totalFoodsWithCulturalContext: number;
    culturalInfluences: { [key: string]: number };
    timePeriods: { [key: string]: number };
    festivals: { [key: string]: number };
    workingClassFoods: number;
    preservationEfforts: number;
    modernAdaptations: number;
  }> {
    try {
      const [
        totalWithContext,
        culturalInfluenceStats,
        timePeriodStats,
        festivalStats,
        workingClassCount,
        preservationCount,
        adaptationCount
      ] = await Promise.all([
        ComprehensiveFood.countDocuments({
          'citySpecific.cityId': cityId,
          'culturalContext.historicalOrigin': { $exists: true }
        }),
        ComprehensiveFood.aggregate([
          { $match: { 'citySpecific.cityId': cityId } },
          { $unwind: '$culturalContext.historicalOrigin.culturalInfluences' },
          { $group: { 
            _id: '$culturalContext.historicalOrigin.culturalInfluences.culture', 
            count: { $sum: 1 } 
          }}
        ]),
        ComprehensiveFood.aggregate([
          { $match: { 'citySpecific.cityId': cityId } },
          { $group: { 
            _id: '$culturalContext.historicalOrigin.timePeriod', 
            count: { $sum: 1 } 
          }}
        ]),
        ComprehensiveFood.aggregate([
          { $match: { 'citySpecific.cityId': cityId } },
          { $unwind: '$culturalContext.festivalConnections.festivals' },
          { $group: { 
            _id: '$culturalContext.festivalConnections.festivals', 
            count: { $sum: 1 } 
          }}
        ]),
        ComprehensiveFood.countDocuments({
          'citySpecific.cityId': cityId,
          'culturalContext.socialContext.workingClassOrigins': true
        }),
        ComprehensiveFood.countDocuments({
          'citySpecific.cityId': cityId,
          'culturalContext.socialContext.culturalPreservation': { $exists: true, $ne: [] }
        }),
        ComprehensiveFood.countDocuments({
          'citySpecific.cityId': cityId,
          'culturalContext.socialContext.modernAdaptations': { $exists: true, $ne: [] }
        })
      ]);

      const culturalInfluences: { [key: string]: number } = {};
      culturalInfluenceStats.forEach((stat: any) => {
        culturalInfluences[stat._id] = stat.count;
      });

      const timePeriods: { [key: string]: number } = {};
      timePeriodStats.forEach((stat: any) => {
        if (stat._id) {
          timePeriods[stat._id] = stat.count;
        }
      });

      const festivals: { [key: string]: number } = {};
      festivalStats.forEach((stat: any) => {
        festivals[stat._id] = stat.count;
      });

      return {
        totalFoodsWithCulturalContext: totalWithContext,
        culturalInfluences,
        timePeriods,
        festivals,
        workingClassFoods: workingClassCount,
        preservationEfforts: preservationCount,
        modernAdaptations: adaptationCount
      };
    } catch (error) {
      throw new Error(`Failed to get cultural statistics: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get foods with complete cultural context (all fields populated)
   */
  async getFoodsWithCompleteCulturalContext(cityId?: string): Promise<IComprehensiveFood[]> {
    try {
      const query: any = {
        'culturalContext.historicalOrigin.timePeriod': { $exists: true, $ne: '' },
        'culturalContext.historicalOrigin.culturalInfluences': { $exists: true, $ne: [] },
        'culturalContext.historicalOrigin.evolutionStory': { $exists: true, $ne: '' },
        'culturalContext.historicalOrigin.originalCommunity': { $exists: true, $ne: '' },
        'culturalContext.socialContext': { $exists: true }
      };
      
      if (cityId) {
        query['citySpecific.cityId'] = cityId;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .sort({ 'culturalValidation.validated': -1, name: 1 });
    } catch (error) {
      throw new Error(`Failed to get foods with complete cultural context: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Remove festival connection from a food item
   */
  async removeFestivalConnection(
    foodId: string, 
    festival: string
  ): Promise<IComprehensiveFood | null> {
    try {
      return await ComprehensiveFood.findByIdAndUpdate(
        foodId,
        {
          $pull: {
            'culturalContext.festivalConnections.festivals': festival
          },
          updatedAt: new Date()
        },
        { new: true, runValidators: true }
      ).populate('citySpecific.cityId');
    } catch (error) {
      throw new Error(`Failed to remove festival connection: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update eating etiquette for a food item
   */
  async updateEatingEtiquette(
    foodId: string, 
    etiquette: {
      traditionalMethod: string[];
      utensilUsage: string;
      sharingCustoms: string[];
      respectfulConsumption: string[];
    }
  ): Promise<IComprehensiveFood | null> {
    try {
      return await ComprehensiveFood.findByIdAndUpdate(
        foodId,
        {
          'culturalContext.eatingEtiquette': etiquette,
          updatedAt: new Date()
        },
        { new: true, runValidators: true }
      ).populate('citySpecific.cityId');
    } catch (error) {
      throw new Error(`Failed to update eating etiquette: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}