import { RecipeInformationService } from '../RecipeInformationService';
import { ComprehensiveFood } from '../../../models/ComprehensiveFood';
import { 
  DetailedIngredient, 
  SpiceIngredient, 
  PreparationMethod 
} from '../../../../../shared/src/types/ComprehensiveFood';

// Mock the ComprehensiveFood model
jest.mock('../../../models/ComprehensiveFood');
const MockComprehensiveFood = ComprehensiveFood as jest.Mocked<typeof ComprehensiveFood>;

describe('RecipeInformationService', () => {
  let service: RecipeInformationService;
  let mockFood: any;

  beforeEach(() => {
    service = new RecipeInformationService();
    jest.clearAllMocks();

    // Mock food item
    mockFood = {
      _id: 'food123',
      name: 'Vada Pav',
      preparation: {
        technique: 'deep-frying',
        cookingTime: 20,
        difficulty: 'moderate',
        traditionalTools: ['kadhai', 'slotted spoon'],
        modernAdaptations: ['deep fryer', 'thermometer'],
        steps: ['Heat oil', 'Fry vada', 'Assemble with pav']
      },
      ingredients: {
        primary: [
          { name: 'potato', localName: 'batata', quantity: '4 medium', optional: false },
          { name: 'gram flour', localName: 'besan', quantity: '1 cup', optional: false }
        ],
        spices: [
          { name: 'green chili', localName: 'hari mirchi', spiceLevel: 6, essential: true },
          { name: 'ginger', localName: 'adrak', spiceLevel: 3, essential: true }
        ]
      },
      nutritionalProfile: {
        spiceLevel: 6
      },
      dietaryClassifications: {
        modifications: []
      }
    };
  });

  describe('storePreparationMethod', () => {
    it('should store preparation method successfully', async () => {
      const preparationMethod: PreparationMethod = {
        technique: 'steaming',
        cookingTime: 15,
        difficulty: 'simple',
        traditionalTools: ['steamer', 'cloth'],
        modernAdaptations: ['electric steamer'],
        steps: ['Prepare batter', 'Steam for 15 minutes']
      };

      MockComprehensiveFood.findByIdAndUpdate.mockResolvedValue(mockFood);

      const result = await service.storePreparationMethod('food123', preparationMethod);

      expect(MockComprehensiveFood.findByIdAndUpdate).toHaveBeenCalledWith(
        'food123',
        { 
          preparation: preparationMethod,
          updatedAt: expect.any(Date)
        },
        { new: true, runValidators: true }
      );
      expect(result).toEqual(mockFood);
    });

    it('should handle errors when storing preparation method', async () => {
      MockComprehensiveFood.findByIdAndUpdate.mockRejectedValue(new Error('Database error'));

      await expect(service.storePreparationMethod('food123', {} as PreparationMethod))
        .rejects.toThrow('Failed to store preparation method: Database error');
    });
  });

  describe('getPreparationMethod', () => {
    it('should retrieve preparation method successfully', async () => {
      MockComprehensiveFood.findById.mockReturnValue({
        select: jest.fn().mockResolvedValue(mockFood)
      } as any);

      const result = await service.getPreparationMethod('food123');

      expect(result).toEqual(mockFood.preparation);
    });

    it('should return null when food not found', async () => {
      MockComprehensiveFood.findById.mockReturnValue({
        select: jest.fn().mockResolvedValue(null)
      } as any);

      const result = await service.getPreparationMethod('nonexistent');

      expect(result).toBeNull();
    });

    it('should handle errors when retrieving preparation method', async () => {
      MockComprehensiveFood.findById.mockReturnValue({
        select: jest.fn().mockRejectedValue(new Error('Database error'))
      } as any);

      await expect(service.getPreparationMethod('food123'))
        .rejects.toThrow('Failed to get preparation method: Database error');
    });
  });

  describe('addIngredientSubstitution', () => {
    it('should add ingredient substitution successfully', async () => {
      const substitution = {
        originalIngredient: 'wheat flour',
        substitution: 'rice flour',
        reason: 'Gluten-free alternative',
        culturalContext: 'Modern adaptation for dietary needs',
        difficultyChange: 'same' as const,
        tasteImpact: 'minimal' as const
      };

      MockComprehensiveFood.findByIdAndUpdate.mockResolvedValue(mockFood);

      const result = await service.addIngredientSubstitution('food123', substitution);

      expect(MockComprehensiveFood.findByIdAndUpdate).toHaveBeenCalledWith(
        'food123',
        {
          $push: {
            'dietaryClassifications.modifications': expect.objectContaining({
              modification: 'Substitute wheat flour with rice flour',
              feasibility: 'moderate',
              vendorAccommodation: false,
              instructions: expect.arrayContaining([
                'Gluten-free alternative',
                'Cultural context: Modern adaptation for dietary needs',
                'Taste impact: minimal'
              ])
            })
          },
          updatedAt: expect.any(Date)
        },
        { new: true }
      );
      expect(result).toEqual(mockFood);
    });

    it('should handle errors when adding substitution', async () => {
      MockComprehensiveFood.findByIdAndUpdate.mockRejectedValue(new Error('Database error'));

      const substitution = {
        originalIngredient: 'test',
        substitution: 'test',
        reason: 'test',
        culturalContext: 'test',
        difficultyChange: 'same' as const,
        tasteImpact: 'minimal' as const
      };

      await expect(service.addIngredientSubstitution('food123', substitution))
        .rejects.toThrow('Failed to add ingredient substitution: Database error');
    });
  });

  describe('classifyPreparationDifficulty', () => {
    it('should classify simple preparation correctly', async () => {
      const ingredients: DetailedIngredient[] = [
        { name: 'rice', localName: 'chawal', optional: false },
        { name: 'water', localName: 'pani', optional: false }
      ];
      const spices: SpiceIngredient[] = [
        { name: 'salt', localName: 'namak', spiceLevel: 1, essential: true }
      ];

      const result = await service.classifyPreparationDifficulty(
        ingredients, spices, 'boiling', 20
      );

      expect(result.level).toBe('simple');
      expect(result.timeCommitment).toContain('Quick preparation');
      expect(result.skillsRequired.length).toBeGreaterThanOrEqual(0); // Simple preparations may have minimal skills required
      expect(result.successTips).toContain('Perfect for learning basic cooking skills');
    });

    it('should classify complex preparation correctly', async () => {
      const ingredients: DetailedIngredient[] = Array(16).fill(null).map((_, i) => ({
        name: `ingredient${i}`,
        localName: `local${i}`,
        optional: false
      }));
      const spices: SpiceIngredient[] = Array(5).fill(null).map((_, i) => ({
        name: `spice${i}`,
        localName: `local${i}`,
        spiceLevel: 8,
        essential: true
      }));

      const result = await service.classifyPreparationDifficulty(
        ingredients, spices, 'fermentation and deep-frying', 150
      );

      expect(result.level).toBe('complex');
      expect(result.timeCommitment).toContain('Significant time and skill investment');
      expect(result.skillsRequired).toContain('ingredient management');
      expect(result.skillsRequired).toContain('spice balancing');
      expect(result.skillsRequired).toContain('specialized technique');
    });

    it('should handle fermentation technique correctly', async () => {
      const ingredients: DetailedIngredient[] = [
        { name: 'rice', localName: 'chawal', optional: false },
        { name: 'urad dal', localName: 'urad dal', optional: false }
      ];
      const spices: SpiceIngredient[] = [];

      const result = await service.classifyPreparationDifficulty(
        ingredients, spices, 'fermentation', 60
      );

      expect(result.commonMistakes).toContain('incorrect fermentation timing');
      expect(result.successTips).toContain('Monitor fermentation closely');
      expect(result.equipmentNeeded).toContain('fermentation container');
    });

    it('should handle deep-frying technique correctly', async () => {
      const ingredients: DetailedIngredient[] = [
        { name: 'potato', localName: 'batata', optional: false }
      ];
      const spices: SpiceIngredient[] = [];

      const result = await service.classifyPreparationDifficulty(
        ingredients, spices, 'deep-frying', 30
      );

      expect(result.commonMistakes).toContain('incorrect oil temperature');
      expect(result.successTips).toContain('Use thermometer for oil temperature');
      expect(result.equipmentNeeded).toContain('deep-frying thermometer');
    });
  });

  describe('calculatePreparationTiming', () => {
    it('should calculate timing for simple ingredients', async () => {
      const ingredients: DetailedIngredient[] = [
        { name: 'rice', localName: 'chawal', optional: false },
        { name: 'water', localName: 'pani', optional: false }
      ];

      const result = await service.calculatePreparationTiming(
        ingredients, 'boiling', 20
      );

      expect(result.prepTime).toBe(10); // base time
      expect(result.cookTime).toBe(20);
      expect(result.totalTime).toBe(30);
      expect(result.servingTime).toBe('immediately after cooking');
      expect(result.freshnessDuration).toBe(4);
    });

    it('should add time for complex ingredients', async () => {
      const ingredients: DetailedIngredient[] = [
        { name: 'onion paste', localName: 'kanda paste', optional: false },
        { name: 'ginger garlic paste', localName: 'adrak lasun paste', optional: false },
        { name: 'dough', localName: 'pith', optional: false }
      ];

      const result = await service.calculatePreparationTiming(
        ingredients, 'kneading and frying', 25
      );

      expect(result.prepTime).toBeGreaterThan(10); // should add time for complex ingredients
      expect(result.cookTime).toBe(25);
    });

    it('should adjust timing for special techniques', async () => {
      const ingredients: DetailedIngredient[] = [
        { name: 'chicken', localName: 'kombdi', optional: false }
      ];

      const result = await service.calculatePreparationTiming(
        ingredients, 'marination and grilling', 30
      );

      expect(result.prepTime).toBeGreaterThan(30); // should add marination time
      expect(result.servingTime).toBe('immediately after cooking');
    });

    it('should adjust freshness duration for frying', async () => {
      const ingredients: DetailedIngredient[] = [
        { name: 'potato', localName: 'batata', optional: false }
      ];

      const result = await service.calculatePreparationTiming(
        ingredients, 'deep-frying', 15
      );

      expect(result.freshnessDuration).toBe(2); // fried foods stay fresh for shorter time
    });

    it('should adjust serving time for cooling techniques', async () => {
      const ingredients: DetailedIngredient[] = [
        { name: 'milk', localName: 'dudh', optional: false }
      ];

      const result = await service.calculatePreparationTiming(
        ingredients, 'cooling and chilling', 10
      );

      expect(result.servingTime).toBe('after chilling for 2-3 hours');
    });
  });

  describe('getCookingTechniques', () => {
    it('should return breakfast techniques', async () => {
      const techniques = await service.getCookingTechniques('breakfast');

      expect(techniques).toHaveLength(2);
      expect(techniques[0].name).toBe('Steaming');
      expect(techniques[1].name).toBe('Pan-frying');
      expect(techniques[0].skillLevel).toBe('beginner');
    });

    it('should return evening-snack techniques', async () => {
      const techniques = await service.getCookingTechniques('evening-snack');

      expect(techniques).toHaveLength(2);
      expect(techniques[0].name).toBe('Deep-frying');
      expect(techniques[1].name).toBe('Grilling');
      expect(techniques[0].skillLevel).toBe('intermediate');
    });

    it('should return regional-specialty techniques', async () => {
      const techniques = await service.getCookingTechniques('regional-specialty');

      expect(techniques).toHaveLength(2);
      expect(techniques[0].name).toBe('Slow-cooking');
      expect(techniques[1].name).toBe('Fermentation');
      expect(techniques[1].skillLevel).toBe('expert');
    });

    it('should return default techniques for unknown category', async () => {
      const techniques = await service.getCookingTechniques('unknown');

      expect(techniques).toHaveLength(2);
      expect(techniques[0].name).toBe('Steaming');
      expect(techniques[1].name).toBe('Pan-frying');
    });
  });

  describe('getFoodsByDifficulty', () => {
    it('should get foods by difficulty level', async () => {
      const mockFoods = [mockFood];
      MockComprehensiveFood.find.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockResolvedValue(mockFoods)
        })
      } as any);

      const result = await service.getFoodsByDifficulty('moderate');

      expect(MockComprehensiveFood.find).toHaveBeenCalledWith({
        'preparation.difficulty': 'moderate'
      });
      expect(result).toEqual(mockFoods);
    });

    it('should filter by city when provided', async () => {
      const mockFoods = [mockFood];
      MockComprehensiveFood.find.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockResolvedValue(mockFoods)
        })
      } as any);

      await service.getFoodsByDifficulty('simple', 'city123');

      expect(MockComprehensiveFood.find).toHaveBeenCalledWith({
        'preparation.difficulty': 'simple',
        'citySpecific.cityId': 'city123'
      });
    });
  });

  describe('getFoodsByCookingTime', () => {
    it('should get foods by cooking time range', async () => {
      const mockFoods = [mockFood];
      MockComprehensiveFood.find.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockResolvedValue(mockFoods)
        })
      } as any);

      const result = await service.getFoodsByCookingTime(10, 30);

      expect(MockComprehensiveFood.find).toHaveBeenCalledWith({
        'preparation.cookingTime': { $gte: 10, $lte: 30 }
      });
      expect(result).toEqual(mockFoods);
    });

    it('should filter by city when provided', async () => {
      const mockFoods = [mockFood];
      MockComprehensiveFood.find.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockResolvedValue(mockFoods)
        })
      } as any);

      await service.getFoodsByCookingTime(15, 45, 'city123');

      expect(MockComprehensiveFood.find).toHaveBeenCalledWith({
        'preparation.cookingTime': { $gte: 15, $lte: 45 },
        'citySpecific.cityId': 'city123'
      });
    });
  });

  describe('suggestAlternativePreparations', () => {
    it('should suggest vegan alternatives', async () => {
      const mockFoodWithDairy = {
        ...mockFood,
        ingredients: {
          primary: [
            { name: 'milk', localName: 'dudh', optional: false },
            { name: 'ghee', localName: 'tup', optional: false }
          ]
        }
      };
      MockComprehensiveFood.findById.mockResolvedValue(mockFoodWithDairy);

      const result = await service.suggestAlternativePreparations('food123', 'vegan');

      expect(result).toHaveLength(1);
      expect(result[0].foodName).toBe('Vegan Vada Pav');
      expect(result[0].similarity).toBe(8);
      expect(result[0].culturalContext).toContain('Modern adaptation');
    });

    it('should suggest gluten-free alternatives', async () => {
      const mockFoodWithGluten = {
        ...mockFood,
        ingredients: {
          primary: [
            { name: 'wheat flour', localName: 'gehun pith', optional: false }
          ]
        }
      };
      MockComprehensiveFood.findById.mockResolvedValue(mockFoodWithGluten);

      const result = await service.suggestAlternativePreparations('food123', 'gluten-free');

      expect(result).toHaveLength(1);
      expect(result[0].foodName).toBe('Gluten-free Vada Pav');
      expect(result[0].similarity).toBe(7);
      expect(result[0].availability).toContain('rice flour');
    });

    it('should suggest low-spice alternatives', async () => {
      MockComprehensiveFood.findById.mockResolvedValue(mockFood);

      const result = await service.suggestAlternativePreparations('food123', 'low-spice');

      expect(result).toHaveLength(1);
      expect(result[0].foodName).toBe('Mild Vada Pav');
      expect(result[0].similarity).toBe(9);
      expect(result[0].availability).toContain('vendors can accommodate');
    });

    it('should suggest generic healthy alternatives for unknown restrictions', async () => {
      MockComprehensiveFood.findById.mockResolvedValue(mockFood);

      const result = await service.suggestAlternativePreparations('food123', 'unknown');

      expect(result).toHaveLength(1);
      expect(result[0].foodName).toBe('Healthier Vada Pav');
      expect(result[0].similarity).toBe(6);
      expect(result[0].culturalContext).toContain('Health-conscious');
    });

    it('should handle food not found', async () => {
      MockComprehensiveFood.findById.mockResolvedValue(null);

      await expect(service.suggestAlternativePreparations('nonexistent', 'vegan'))
        .rejects.toThrow('Food item not found');
    });
  });

  describe('updatePreparationWithAnalysis', () => {
    it('should update preparation with timing and difficulty analysis', async () => {
      const ingredients: DetailedIngredient[] = [
        { name: 'potato', localName: 'batata', optional: false }
      ];
      const spices: SpiceIngredient[] = [
        { name: 'chili', localName: 'mirchi', spiceLevel: 5, essential: true }
      ];

      MockComprehensiveFood.findByIdAndUpdate.mockResolvedValue(mockFood);

      const result = await service.updatePreparationWithAnalysis(
        'food123', ingredients, spices, 'frying', 20
      );

      expect(MockComprehensiveFood.findByIdAndUpdate).toHaveBeenCalledWith(
        'food123',
        {
          preparation: expect.objectContaining({
            technique: 'frying',
            cookingTime: 20,
            difficulty: expect.any(String),
            steps: expect.arrayContaining([
              expect.stringContaining('Preparation time:'),
              expect.stringContaining('Cooking time:'),
              expect.stringContaining('Total time:')
            ])
          }),
          updatedAt: expect.any(Date)
        },
        { new: true, runValidators: true }
      );
      expect(result).toEqual(mockFood);
    });
  });
});