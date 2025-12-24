import { ComprehensiveFood, IComprehensiveFood } from '../../models/ComprehensiveFood';
import { 
  PreparationMethod, 
  DetailedIngredient, 
  ModificationOption,
  AlternativeOption,
  SpiceIngredient
} from '../../../../shared/src/types/ComprehensiveFood';

export interface RecipeModification {
  originalIngredient: string;
  substitution: string;
  reason: string;
  culturalContext: string;
  difficultyChange: 'easier' | 'same' | 'harder';
  tasteImpact: 'minimal' | 'moderate' | 'significant';
}

export interface CookingTechnique {
  name: string;
  description: string;
  traditionalMethod: string;
  modernAdaptation: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  timeRequired: number; // in minutes
  equipment: string[];
}

export interface PreparationTiming {
  prepTime: number; // in minutes
  cookTime: number; // in minutes
  totalTime: number; // in minutes
  restTime?: number; // for fermentation, cooling, etc.
  servingTime: string; // optimal time to serve
  freshnessDuration: number; // how long it stays fresh in hours
}

export interface DifficultyAssessment {
  level: 'simple' | 'moderate' | 'complex';
  skillsRequired: string[];
  commonMistakes: string[];
  successTips: string[];
  timeCommitment: string;
  equipmentNeeded: string[];
}

export class RecipeInformationService {
  /**
   * Store traditional cooking method for a food item
   */
  async storePreparationMethod(
    foodId: string, 
    preparationMethod: PreparationMethod
  ): Promise<IComprehensiveFood | null> {
    try {
      return await ComprehensiveFood.findByIdAndUpdate(
        foodId,
        { 
          preparation: preparationMethod,
          updatedAt: new Date()
        },
        { new: true, runValidators: true }
      );
    } catch (error) {
      throw new Error(`Failed to store preparation method: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get preparation method for a food item
   */
  async getPreparationMethod(foodId: string): Promise<PreparationMethod | null> {
    try {
      const food = await ComprehensiveFood.findById(foodId).select('preparation');
      return food?.preparation || null;
    } catch (error) {
      throw new Error(`Failed to get preparation method: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Add ingredient substitution guidance
   */
  async addIngredientSubstitution(
    foodId: string,
    substitution: RecipeModification
  ): Promise<IComprehensiveFood | null> {
    try {
      const modificationOption: ModificationOption = {
        modification: `Substitute ${substitution.originalIngredient} with ${substitution.substitution}`,
        feasibility: substitution.difficultyChange === 'easier' ? 'easy' : 
                    substitution.difficultyChange === 'same' ? 'moderate' : 'difficult',
        vendorAccommodation: false, // substitutions typically done at home
        instructions: [
          substitution.reason,
          `Cultural context: ${substitution.culturalContext}`,
          `Taste impact: ${substitution.tasteImpact}`
        ]
      };

      return await ComprehensiveFood.findByIdAndUpdate(
        foodId,
        {
          $push: {
            'dietaryClassifications.modifications': modificationOption
          },
          updatedAt: new Date()
        },
        { new: true }
      );
    } catch (error) {
      throw new Error(`Failed to add ingredient substitution: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get ingredient substitutions for a food item
   */
  async getIngredientSubstitutions(foodId: string): Promise<ModificationOption[]> {
    try {
      const food = await ComprehensiveFood.findById(foodId)
        .select('dietaryClassifications.modifications');
      return food?.dietaryClassifications?.modifications || [];
    } catch (error) {
      throw new Error(`Failed to get ingredient substitutions: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Classify preparation difficulty
   */
  async classifyPreparationDifficulty(
    ingredients: DetailedIngredient[],
    spices: SpiceIngredient[],
    technique: string,
    cookingTime: number
  ): Promise<DifficultyAssessment> {
    try {
      // Calculate difficulty based on multiple factors
      let difficultyScore = 0;
      const skillsRequired: string[] = [];
      const commonMistakes: string[] = [];
      const successTips: string[] = [];
      const equipmentNeeded: string[] = [];

      // Ingredient complexity (0-3 points)
      const totalIngredients = ingredients.length + spices.length;
      if (totalIngredients > 15) {
        difficultyScore += 3;
        skillsRequired.push('ingredient management');
        commonMistakes.push('incorrect ingredient proportions');
      } else if (totalIngredients > 8) {
        difficultyScore += 2;
        skillsRequired.push('basic ingredient preparation');
      } else {
        difficultyScore += 1;
      }

      // Spice complexity (0-3 points)
      const complexSpices = spices.filter(s => s.spiceLevel > 6).length;
      if (complexSpices > 3) {
        difficultyScore += 3;
        skillsRequired.push('spice balancing', 'heat management');
        commonMistakes.push('over-spicing', 'burning spices');
        successTips.push('Add spices gradually and taste frequently');
      } else if (complexSpices > 1) {
        difficultyScore += 2;
        skillsRequired.push('spice timing');
        successTips.push('Toast whole spices before grinding');
      } else {
        difficultyScore += 1;
      }

      // Cooking time complexity (0-2 points)
      if (cookingTime > 120) { // 2+ hours
        difficultyScore += 2;
        skillsRequired.push('patience', 'timing management');
        commonMistakes.push('rushing the process');
        successTips.push('Plan ahead for long cooking times');
      } else if (cookingTime > 60) { // 1+ hour
        difficultyScore += 1;
        skillsRequired.push('time management');
      }

      // Technique complexity (0-2 points)
      const complexTechniques = ['fermentation', 'deep-frying', 'layering', 'stuffing', 'rolling'];
      if (complexTechniques.some(tech => technique.toLowerCase().includes(tech))) {
        difficultyScore += 2;
        skillsRequired.push('specialized technique');
        if (technique.includes('fermentation')) {
          commonMistakes.push('incorrect fermentation timing');
          successTips.push('Monitor fermentation closely');
          equipmentNeeded.push('fermentation container');
        }
        if (technique.includes('deep-frying')) {
          commonMistakes.push('incorrect oil temperature');
          successTips.push('Use thermometer for oil temperature');
          equipmentNeeded.push('deep-frying thermometer', 'heavy-bottomed pan');
        }
      } else {
        difficultyScore += 1;
      }

      // Determine difficulty level
      let level: 'simple' | 'moderate' | 'complex';
      let timeCommitment: string;

      if (difficultyScore <= 4) {
        level = 'simple';
        timeCommitment = 'Quick preparation, suitable for beginners';
        successTips.push('Perfect for learning basic cooking skills');
      } else if (difficultyScore <= 7) {
        level = 'moderate';
        timeCommitment = 'Moderate time investment, some cooking experience helpful';
        successTips.push('Read through entire recipe before starting');
      } else {
        level = 'complex';
        timeCommitment = 'Significant time and skill investment required';
        successTips.push('Consider practicing individual techniques first');
        commonMistakes.push('attempting without proper preparation');
      }

      // Add common equipment
      equipmentNeeded.push('mixing bowls', 'measuring cups', 'cooking utensils');

      return {
        level,
        skillsRequired,
        commonMistakes,
        successTips,
        timeCommitment,
        equipmentNeeded
      };
    } catch (error) {
      throw new Error(`Failed to classify preparation difficulty: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Calculate preparation timing
   */
  async calculatePreparationTiming(
    ingredients: DetailedIngredient[],
    technique: string,
    cookingTime: number
  ): Promise<PreparationTiming> {
    try {
      // Base prep time calculation
      let prepTime = 10; // base 10 minutes

      // Add time based on ingredient complexity
      ingredients.forEach(ingredient => {
        if (ingredient.name.includes('onion') || ingredient.name.includes('garlic')) {
          prepTime += 5; // chopping time
        }
        if (ingredient.name.includes('ginger') || ingredient.name.includes('paste')) {
          prepTime += 3; // grinding/preparation time
        }
        if (ingredient.name.includes('dough') || ingredient.name.includes('batter')) {
          prepTime += 15; // mixing and resting time
        }
      });

      // Adjust based on technique
      if (technique.includes('marination')) {
        prepTime += 30; // marination prep
      }
      if (technique.includes('soaking')) {
        prepTime += 5; // soaking setup
      }

      const totalTime = prepTime + cookingTime;

      // Determine optimal serving time
      let servingTime = 'immediately after cooking';
      if (technique.includes('cooling')) {
        servingTime = 'after cooling to room temperature';
      }
      if (technique.includes('chilling')) {
        servingTime = 'after chilling for 2-3 hours';
      }

      // Determine freshness duration
      let freshnessDuration = 4; // default 4 hours
      if (technique.includes('frying')) {
        freshnessDuration = 2; // fried foods best consumed quickly
      }
      if (technique.includes('steaming')) {
        freshnessDuration = 6; // steamed foods stay fresh longer
      }

      return {
        prepTime,
        cookTime: cookingTime,
        totalTime,
        servingTime,
        freshnessDuration
      };
    } catch (error) {
      throw new Error(`Failed to calculate preparation timing: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get cooking techniques for a specific food type
   */
  async getCookingTechniques(foodCategory: string): Promise<CookingTechnique[]> {
    try {
      const techniques: { [key: string]: CookingTechnique[] } = {
        'breakfast': [
          {
            name: 'Steaming',
            description: 'Gentle cooking method using steam',
            traditionalMethod: 'Clay steamer with banana leaves',
            modernAdaptation: 'Electric steamer or pressure cooker',
            skillLevel: 'beginner',
            timeRequired: 15,
            equipment: ['steamer', 'cloth', 'water']
          },
          {
            name: 'Pan-frying',
            description: 'Quick cooking in minimal oil',
            traditionalMethod: 'Iron tawa over wood fire',
            modernAdaptation: 'Non-stick pan on gas/electric stove',
            skillLevel: 'beginner',
            timeRequired: 10,
            equipment: ['flat pan', 'spatula', 'oil']
          }
        ],
        'evening-snack': [
          {
            name: 'Deep-frying',
            description: 'Immersion in hot oil for crispy texture',
            traditionalMethod: 'Heavy-bottomed kadhai with mustard oil',
            modernAdaptation: 'Deep fryer or heavy pan with refined oil',
            skillLevel: 'intermediate',
            timeRequired: 20,
            equipment: ['deep pan', 'slotted spoon', 'thermometer']
          },
          {
            name: 'Grilling',
            description: 'Direct heat cooking for smoky flavor',
            traditionalMethod: 'Clay chulha with charcoal',
            modernAdaptation: 'Gas grill or electric grill pan',
            skillLevel: 'intermediate',
            timeRequired: 15,
            equipment: ['grill', 'tongs', 'brush']
          }
        ],
        'regional-specialty': [
          {
            name: 'Slow-cooking',
            description: 'Long, gentle cooking for complex flavors',
            traditionalMethod: 'Clay pot buried in coals',
            modernAdaptation: 'Slow cooker or low-heat stovetop',
            skillLevel: 'advanced',
            timeRequired: 180,
            equipment: ['heavy pot', 'lid', 'low heat source']
          },
          {
            name: 'Fermentation',
            description: 'Natural bacterial process for flavor development',
            traditionalMethod: 'Clay pots in warm, humid conditions',
            modernAdaptation: 'Controlled temperature fermentation chamber',
            skillLevel: 'expert',
            timeRequired: 480, // 8 hours minimum
            equipment: ['fermentation vessel', 'cloth cover', 'warm place']
          }
        ]
      };

      return techniques[foodCategory] || techniques['breakfast']; // default to breakfast techniques
    } catch (error) {
      throw new Error(`Failed to get cooking techniques: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update preparation method with timing and difficulty
   */
  async updatePreparationWithAnalysis(
    foodId: string,
    ingredients: DetailedIngredient[],
    spices: SpiceIngredient[],
    technique: string,
    cookingTime: number
  ): Promise<IComprehensiveFood | null> {
    try {
      const [timing, difficulty] = await Promise.all([
        this.calculatePreparationTiming(ingredients, technique, cookingTime),
        this.classifyPreparationDifficulty(ingredients, spices, technique, cookingTime)
      ]);

      const preparationMethod: PreparationMethod = {
        technique,
        cookingTime: timing.cookTime,
        difficulty: difficulty.level,
        traditionalTools: difficulty.equipmentNeeded.filter(eq => 
          ['clay pot', 'iron tawa', 'wooden spoon', 'mortar pestle'].some(traditional => 
            eq.toLowerCase().includes(traditional)
          )
        ),
        modernAdaptations: difficulty.equipmentNeeded.filter(eq => 
          ['electric', 'non-stick', 'thermometer', 'processor'].some(modern => 
            eq.toLowerCase().includes(modern)
          )
        ),
        steps: [
          `Preparation time: ${timing.prepTime} minutes`,
          `Cooking time: ${timing.cookTime} minutes`,
          `Total time: ${timing.totalTime} minutes`,
          `Difficulty: ${difficulty.level}`,
          `Best served: ${timing.servingTime}`,
          `Stays fresh for: ${timing.freshnessDuration} hours`,
          ...difficulty.successTips
        ]
      };

      return await this.storePreparationMethod(foodId, preparationMethod);
    } catch (error) {
      throw new Error(`Failed to update preparation with analysis: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get foods by preparation difficulty
   */
  async getFoodsByDifficulty(
    difficulty: 'simple' | 'moderate' | 'complex',
    cityId?: string
  ): Promise<IComprehensiveFood[]> {
    try {
      const query: any = { 'preparation.difficulty': difficulty };
      
      if (cityId) {
        query['citySpecific.cityId'] = cityId;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .sort({ 'preparation.cookingTime': 1, name: 1 });
    } catch (error) {
      throw new Error(`Failed to get foods by difficulty: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get foods by cooking time range
   */
  async getFoodsByCookingTime(
    minTime: number,
    maxTime: number,
    cityId?: string
  ): Promise<IComprehensiveFood[]> {
    try {
      const query: any = {
        'preparation.cookingTime': { $gte: minTime, $lte: maxTime }
      };
      
      if (cityId) {
        query['citySpecific.cityId'] = cityId;
      }

      return await ComprehensiveFood.find(query)
        .populate('citySpecific.cityId')
        .sort({ 'preparation.cookingTime': 1, name: 1 });
    } catch (error) {
      throw new Error(`Failed to get foods by cooking time: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Suggest alternative preparations for dietary restrictions
   */
  async suggestAlternativePreparations(
    foodId: string,
    dietaryRestriction: string
  ): Promise<AlternativeOption[]> {
    try {
      const food = await ComprehensiveFood.findById(foodId);
      if (!food) {
        throw new Error('Food item not found');
      }

      const alternatives: AlternativeOption[] = [];

      // Generate alternatives based on dietary restrictions
      switch (dietaryRestriction.toLowerCase()) {
        case 'vegan':
          if (food.ingredients.primary.some(ing => 
            ing.name.toLowerCase().includes('milk') || 
            ing.name.toLowerCase().includes('ghee') ||
            ing.name.toLowerCase().includes('yogurt')
          )) {
            alternatives.push({
              foodName: `Vegan ${food.name}`,
              similarity: 8,
              culturalContext: 'Modern adaptation maintaining traditional flavors',
              availability: 'Available with ingredient substitutions'
            });
          }
          break;

        case 'gluten-free':
          if (food.ingredients.primary.some(ing => 
            ing.name.toLowerCase().includes('wheat') || 
            ing.name.toLowerCase().includes('flour')
          )) {
            alternatives.push({
              foodName: `Gluten-free ${food.name}`,
              similarity: 7,
              culturalContext: 'Alternative grain preparation maintaining essence',
              availability: 'Available with rice flour or millet substitution'
            });
          }
          break;

        case 'low-spice':
          if (food.nutritionalProfile.spiceLevel > 5) {
            alternatives.push({
              foodName: `Mild ${food.name}`,
              similarity: 9,
              culturalContext: 'Reduced spice version suitable for sensitive palates',
              availability: 'Most vendors can accommodate upon request'
            });
          }
          break;

        default:
          // Generic healthy alternative
          alternatives.push({
            foodName: `Healthier ${food.name}`,
            similarity: 6,
            culturalContext: 'Health-conscious preparation maintaining cultural authenticity',
            availability: 'Available with cooking method modifications'
          });
      }

      return alternatives;
    } catch (error) {
      throw new Error(`Failed to suggest alternative preparations: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}