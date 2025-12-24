import { CulturalContextProcessor } from '../CulturalContextProcessor';
import { ComprehensiveFood } from '../../../models/ComprehensiveFood';
import { CulturalInfluence } from '../../../../../shared/src/types/ComprehensiveFood';

// Mock the ComprehensiveFood model
jest.mock('../../../models/ComprehensiveFood');

describe('CulturalContextProcessor', () => {
  let processor: CulturalContextProcessor;
  let mockFood: any;

  beforeEach(() => {
    processor = new CulturalContextProcessor();
    mockFood = {
      _id: 'food123',
      name: 'Vada Pav',
      culturalContext: {
        historicalOrigin: {
          timePeriod: '1960s',
          culturalInfluences: [],
          evolutionStory: 'Created by Ashok Vaidya',
          originalCommunity: 'Mumbai street vendors'
        },
        festivalConnections: {
          festivals: [],
          religiousSignificance: '',
          celebrationContext: ''
        },
        socialContext: {
          classAssociations: ['working class'],
          workingClassOrigins: true,
          modernAdaptations: [],
          culturalPreservation: []
        }
      }
    };
    jest.clearAllMocks();
  });

  describe('updateHistoricalOrigin', () => {
    it('should update historical origin data successfully', async () => {
      const historicalData = {
        timePeriod: '1960s-1970s',
        culturalInfluences: [{
          culture: 'Marathi' as const,
          period: '1960s',
          influence: 'Local street food innovation',
          evidence: ['Historical records', 'Community testimonies']
        }],
        evolutionStory: 'Created by Ashok Vaidya in Dadar station',
        originalCommunity: 'Mumbai railway station vendors'
      };

      (ComprehensiveFood.findByIdAndUpdate as jest.Mock).mockReturnValue({
        populate: jest.fn().mockResolvedValue({ ...mockFood, culturalContext: { ...mockFood.culturalContext, historicalOrigin: historicalData } })
      });

      const result = await processor.updateHistoricalOrigin('food123', historicalData);

      expect(ComprehensiveFood.findByIdAndUpdate).toHaveBeenCalledWith(
        'food123',
        {
          'culturalContext.historicalOrigin': historicalData,
          updatedAt: expect.any(Date)
        },
        { new: true, runValidators: true }
      );
      expect(result?.culturalContext.historicalOrigin.timePeriod).toBe('1960s-1970s');
    });

    it('should handle errors when updating historical origin', async () => {
      (ComprehensiveFood.findByIdAndUpdate as jest.Mock).mockReturnValue({
        populate: jest.fn().mockRejectedValue(new Error('Database error'))
      });

      await expect(processor.updateHistoricalOrigin('food123', {} as any))
        .rejects.toThrow('Failed to update historical origin: Database error');
    });
  });

  describe('addFestivalConnection', () => {
    it('should add festival connection successfully', async () => {
      const festivalData = {
        festival: 'Ganesh Chaturthi',
        significance: 'Popular during festival celebrations',
        preparationTradition: 'Special preparation for devotees',
        communityRole: 'Community gathering food',
        seasonalTiming: 'August-September'
      };

      (ComprehensiveFood.findById as jest.Mock).mockResolvedValue(mockFood);
      (ComprehensiveFood.findByIdAndUpdate as jest.Mock).mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          ...mockFood,
          culturalContext: {
            ...mockFood.culturalContext,
            festivalConnections: {
              festivals: ['Ganesh Chaturthi'],
              religiousSignificance: festivalData.significance,
              celebrationContext: festivalData.preparationTradition
            }
          }
        })
      });

      const result = await processor.addFestivalConnection('food123', festivalData);

      expect(ComprehensiveFood.findById).toHaveBeenCalledWith('food123');
      expect(result?.culturalContext.festivalConnections.festivals).toContain('Ganesh Chaturthi');
      expect(ComprehensiveFood.findByIdAndUpdate).toHaveBeenCalledWith(
        'food123',
        {
          $push: {
            'culturalContext.festivalConnections.festivals': 'Ganesh Chaturthi'
          },
          $set: {
            'culturalContext.festivalConnections.religiousSignificance': festivalData.significance,
            'culturalContext.festivalConnections.celebrationContext': festivalData.preparationTradition,
            updatedAt: expect.any(Date)
          }
        },
        { new: true, runValidators: true }
      );
    });

    it('should throw error if festival already exists', async () => {
      const mockFoodWithFestival = {
        ...mockFood,
        culturalContext: {
          ...mockFood.culturalContext,
          festivalConnections: {
            festivals: ['Ganesh Chaturthi']
          }
        }
      };

      (ComprehensiveFood.findById as jest.Mock).mockResolvedValue(mockFoodWithFestival);

      const festivalData = {
        festival: 'Ganesh Chaturthi',
        significance: 'Already exists',
        preparationTradition: 'Test',
        communityRole: 'Test',
        seasonalTiming: 'Test'
      };

      await expect(processor.addFestivalConnection('food123', festivalData))
        .rejects.toThrow('Failed to add festival connection: Festival connection already exists');
    });

    it('should throw error if food not found', async () => {
      (ComprehensiveFood.findById as jest.Mock).mockResolvedValue(null);

      const festivalData = {
        festival: 'Ganesh Chaturthi',
        significance: 'Test',
        preparationTradition: 'Test',
        communityRole: 'Test',
        seasonalTiming: 'Test'
      };

      await expect(processor.addFestivalConnection('food123', festivalData))
        .rejects.toThrow('Failed to add festival connection: Food item not found');
    });
  });

  describe('updateSocialContext', () => {
    it('should update social context successfully', async () => {
      const socialData = {
        classAssociations: ['working class', 'middle class'],
        workingClassOrigins: true,
        modernAdaptations: ['Food trucks', 'Restaurant versions'],
        culturalPreservation: ['Traditional recipes maintained', 'Community efforts']
      };

      (ComprehensiveFood.findByIdAndUpdate as jest.Mock).mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          ...mockFood,
          culturalContext: {
            ...mockFood.culturalContext,
            socialContext: socialData
          }
        })
      });

      const result = await processor.updateSocialContext('food123', socialData);

      expect(ComprehensiveFood.findByIdAndUpdate).toHaveBeenCalledWith(
        'food123',
        {
          'culturalContext.socialContext': socialData,
          updatedAt: expect.any(Date)
        },
        { new: true, runValidators: true }
      );
      expect(result?.culturalContext.socialContext.modernAdaptations).toEqual(['Food trucks', 'Restaurant versions']);
    });
  });

  describe('addCulturalInfluence', () => {
    it('should add cultural influence successfully', async () => {
      const influence: CulturalInfluence = {
        culture: 'Portuguese',
        period: '16th century',
        influence: 'Bread-making techniques',
        evidence: ['Historical documents', 'Recipe similarities']
      };

      (ComprehensiveFood.findByIdAndUpdate as jest.Mock).mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          ...mockFood,
          culturalContext: {
            ...mockFood.culturalContext,
            historicalOrigin: {
              ...mockFood.culturalContext.historicalOrigin,
              culturalInfluences: [influence]
            }
          }
        })
      });

      const result = await processor.addCulturalInfluence('food123', influence);

      expect(ComprehensiveFood.findByIdAndUpdate).toHaveBeenCalledWith(
        'food123',
        {
          $push: {
            'culturalContext.historicalOrigin.culturalInfluences': influence
          },
          updatedAt: expect.any(Date)
        },
        { new: true, runValidators: true }
      );
      expect(result?.culturalContext.historicalOrigin.culturalInfluences).toContain(influence);
    });
  });

  describe('getFoodsByTimePeriod', () => {
    it('should get foods by time period successfully', async () => {
      const mockFoods = [mockFood];
      (ComprehensiveFood.find as jest.Mock).mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockResolvedValue(mockFoods)
        })
      });

      const result = await processor.getFoodsByTimePeriod('1960s');

      expect(ComprehensiveFood.find).toHaveBeenCalledWith({
        'culturalContext.historicalOrigin.timePeriod': { $regex: '1960s', $options: 'i' }
      });
      expect(result).toEqual(mockFoods);
    });

    it('should filter by city when provided', async () => {
      const mockFoods = [mockFood];
      (ComprehensiveFood.find as jest.Mock).mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockResolvedValue(mockFoods)
        })
      });

      await processor.getFoodsByTimePeriod('1960s', 'city123');

      expect(ComprehensiveFood.find).toHaveBeenCalledWith({
        'culturalContext.historicalOrigin.timePeriod': { $regex: '1960s', $options: 'i' },
        'citySpecific.cityId': 'city123'
      });
    });
  });

  describe('getFoodsByCulturalInfluence', () => {
    it('should get foods by cultural influence successfully', async () => {
      const mockFoods = [mockFood];
      (ComprehensiveFood.find as jest.Mock).mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockResolvedValue(mockFoods)
        })
      });

      const result = await processor.getFoodsByCulturalInfluence('Marathi');

      expect(ComprehensiveFood.find).toHaveBeenCalledWith({
        'culturalContext.historicalOrigin.culturalInfluences.culture': 'Marathi'
      });
      expect(result).toEqual(mockFoods);
    });
  });

  describe('getWorkingClassFoods', () => {
    it('should get working class foods successfully', async () => {
      const mockFoods = [mockFood];
      (ComprehensiveFood.find as jest.Mock).mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockResolvedValue(mockFoods)
        })
      });

      const result = await processor.getWorkingClassFoods();

      expect(ComprehensiveFood.find).toHaveBeenCalledWith({
        'culturalContext.socialContext.workingClassOrigins': true
      });
      expect(result).toEqual(mockFoods);
    });
  });

  describe('getCulturalStatistics', () => {
    it('should get cultural statistics successfully', async () => {
      const mockStats = [
        { _id: 'Marathi', count: 5 },
        { _id: 'Portuguese', count: 3 }
      ];

      (ComprehensiveFood.countDocuments as jest.Mock)
        .mockResolvedValueOnce(10) // totalWithContext
        .mockResolvedValueOnce(7)  // workingClassCount
        .mockResolvedValueOnce(5)  // preservationCount
        .mockResolvedValueOnce(3); // adaptationCount

      (ComprehensiveFood.aggregate as jest.Mock)
        .mockResolvedValueOnce(mockStats) // culturalInfluenceStats
        .mockResolvedValueOnce([{ _id: '1960s', count: 4 }]) // timePeriodStats
        .mockResolvedValueOnce([{ _id: 'Ganesh Chaturthi', count: 2 }]); // festivalStats

      const result = await processor.getCulturalStatistics('city123');

      expect(result).toEqual({
        totalFoodsWithCulturalContext: 10,
        culturalInfluences: { 'Marathi': 5, 'Portuguese': 3 },
        timePeriods: { '1960s': 4 },
        festivals: { 'Ganesh Chaturthi': 2 },
        workingClassFoods: 7,
        preservationEfforts: 5,
        modernAdaptations: 3
      });
    });
  });

  describe('addPreservationEffort', () => {
    it('should add preservation effort successfully', async () => {
      (ComprehensiveFood.findByIdAndUpdate as jest.Mock).mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          ...mockFood,
          culturalContext: {
            ...mockFood.culturalContext,
            socialContext: {
              ...mockFood.culturalContext.socialContext,
              culturalPreservation: ['Traditional recipe preservation']
            }
          }
        })
      });

      const result = await processor.addPreservationEffort('food123', 'Traditional recipe preservation');

      expect(ComprehensiveFood.findByIdAndUpdate).toHaveBeenCalledWith(
        'food123',
        {
          $addToSet: {
            'culturalContext.socialContext.culturalPreservation': 'Traditional recipe preservation'
          },
          updatedAt: expect.any(Date)
        },
        { new: true, runValidators: true }
      );
      expect(result?.culturalContext.socialContext.culturalPreservation).toContain('Traditional recipe preservation');
    });
  });

  describe('updateEatingEtiquette', () => {
    it('should update eating etiquette successfully', async () => {
      const etiquette = {
        traditionalMethod: ['Eat with hands', 'Break into pieces'],
        utensilUsage: 'No utensils required',
        sharingCustoms: ['Share with friends', 'Community eating'],
        respectfulConsumption: ['Eat fresh', 'Appreciate the vendor']
      };

      (ComprehensiveFood.findByIdAndUpdate as jest.Mock).mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          ...mockFood,
          culturalContext: {
            ...mockFood.culturalContext,
            eatingEtiquette: etiquette
          }
        })
      });

      const result = await processor.updateEatingEtiquette('food123', etiquette);

      expect(ComprehensiveFood.findByIdAndUpdate).toHaveBeenCalledWith(
        'food123',
        {
          'culturalContext.eatingEtiquette': etiquette,
          updatedAt: expect.any(Date)
        },
        { new: true, runValidators: true }
      );
      expect(result?.culturalContext.eatingEtiquette.traditionalMethod).toEqual(['Eat with hands', 'Break into pieces']);
    });
  });
});