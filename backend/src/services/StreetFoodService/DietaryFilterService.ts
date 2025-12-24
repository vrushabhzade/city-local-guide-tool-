import { StreetFoodModel, StreetFoodDocument } from '../../models/StreetFood';
import { DietaryType, SpiceLevel } from '../../../../shared/src/types/Food';

export interface DietaryRestriction {
  type: 'allergy' | 'religious' | 'health' | 'preference';
  name: string;
  severity: 'mild' | 'moderate' | 'severe';
  description: string;
  commonAllergens?: string[];
  avoidIngredients?: string[];
}

export interface AllergenInfo {
  name: string;
  severity: 'low' | 'medium' | 'high';
  commonSources: string[];
  symptoms: string[];
  alternatives: string[];
}

export interface FoodAlternative {
  originalFoodId: string;
  alternativeFoodId: string;
  reason: string;
  similarity: number; // 0-1 scale
  modifications?: string[];
}

export interface DietaryFilterOptions {
  dietaryTypes?: DietaryType[];
  allergens?: string[];
  spiceLevel?: SpiceLevel;
  restrictions?: DietaryRestriction[];
  includeAlternatives?: boolean;
}

export class DietaryFilterService {
  private readonly commonAllergens: AllergenInfo[] = [
    {
      name: 'gluten',
      severity: 'high',
      commonSources: ['wheat', 'barley', 'rye', 'bread', 'flour'],
      symptoms: ['digestive issues', 'bloating', 'fatigue'],
      alternatives: ['rice flour', 'chickpea flour', 'millet']
    },
    {
      name: 'dairy',
      severity: 'medium',
      commonSources: ['milk', 'cheese', 'butter', 'ghee', 'paneer'],
      symptoms: ['lactose intolerance', 'digestive discomfort'],
      alternatives: ['coconut milk', 'almond milk', 'cashew cream']
    },
    {
      name: 'nuts',
      severity: 'high',
      commonSources: ['peanuts', 'almonds', 'cashews', 'walnuts'],
      symptoms: ['allergic reactions', 'anaphylaxis'],
      alternatives: ['seeds', 'coconut', 'soy products']
    },
    {
      name: 'soy',
      severity: 'medium',
      commonSources: ['soybean', 'tofu', 'soy sauce', 'tempeh'],
      symptoms: ['digestive issues', 'hormonal effects'],
      alternatives: ['coconut aminos', 'chickpea products']
    }
  ];

  /**
   * Filter foods based on dietary restrictions
   */
  async filterFoodsByDiet(
    options: DietaryFilterOptions
  ): Promise<{
    suitable: StreetFoodDocument[];
    alternatives: FoodAlternative[];
    warnings: string[];
  }> {
    let query: any = {};
    const warnings: string[] = [];

    // Filter by dietary types
    if (options.dietaryTypes && options.dietaryTypes.length > 0) {
      query.dietaryTags = { $in: options.dietaryTypes };
    }

    // Filter by spice level
    if (options.spiceLevel) {
      const spiceLevels = ['mild', 'medium', 'spicy', 'very-spicy'];
      const maxSpiceIndex = spiceLevels.indexOf(options.spiceLevel);
      query.spiceLevel = { $in: spiceLevels.slice(0, maxSpiceIndex + 1) };
    }

    // Filter out foods with specific allergens
    if (options.allergens && options.allergens.length > 0) {
      query['ingredients.allergens'] = { $nin: options.allergens };
      query['nutritionalInfo.allergens'] = { $nin: options.allergens };
      
      // Add warning for common allergen sources
      options.allergens.forEach(allergen => {
        const allergenInfo = this.commonAllergens.find(a => a.name === allergen);
        if (allergenInfo && allergenInfo.severity === 'high') {
          warnings.push(`High-risk allergen detected: ${allergen}. Please verify ingredients carefully.`);
        }
      });
    }

    // Apply custom restrictions
    if (options.restrictions && options.restrictions.length > 0) {
      options.restrictions.forEach(restriction => {
        if (restriction.avoidIngredients) {
          query['ingredients.name'] = { 
            $nin: restriction.avoidIngredients.map(ing => new RegExp(ing, 'i'))
          };
        }
      });
    }

    const suitableFoods = await StreetFoodModel.find(query);
    
    let alternatives: FoodAlternative[] = [];
    if (options.includeAlternatives) {
      alternatives = await this.findAlternatives(options);
    }

    return {
      suitable: suitableFoods,
      alternatives,
      warnings
    };
  }

  /**
   * Get foods suitable for specific dietary type
   */
  async getFoodsByDietaryType(dietaryType: DietaryType): Promise<StreetFoodDocument[]> {
    return await StreetFoodModel.find({
      dietaryTags: dietaryType
    }).sort({ name: 1 });
  }

  /**
   * Check if a food is safe for specific allergens
   */
  async checkAllergenSafety(
    foodId: string, 
    allergens: string[]
  ): Promise<{
    safe: boolean;
    risks: string[];
    alternatives: string[];
  }> {
    const food = await StreetFoodModel.findById(foodId);
    if (!food) {
      return { safe: false, risks: ['Food not found'], alternatives: [] };
    }

    const risks: string[] = [];
    const alternatives: string[] = [];

    // Check ingredients for allergens
    food.ingredients.forEach(ingredient => {
      allergens.forEach(allergen => {
        if (ingredient.allergens.includes(allergen) || 
            ingredient.name.toLowerCase().includes(allergen.toLowerCase())) {
          risks.push(`Contains ${allergen} in ${ingredient.name}`);
        }
      });
    });

    // Check nutritional info allergens
    allergens.forEach(allergen => {
      if (food.nutritionalInfo.allergens.includes(allergen)) {
        risks.push(`Listed allergen: ${allergen}`);
      }
    });

    // Find alternatives if risks exist
    if (risks.length > 0) {
      const alternativeFoods = await this.findSimilarFoodsWithoutAllergens(food, allergens);
      alternatives.push(...alternativeFoods.map(f => f.name));
    }

    return {
      safe: risks.length === 0,
      risks,
      alternatives
    };
  }

  /**
   * Get allergen information and management tips
   */
  getAllergenInfo(allergenName: string): AllergenInfo | null {
    return this.commonAllergens.find(a => 
      a.name.toLowerCase() === allergenName.toLowerCase()
    ) || null;
  }

  /**
   * Suggest food modifications for dietary restrictions
   */
  async suggestModifications(
    foodId: string,
    restrictions: DietaryRestriction[]
  ): Promise<{
    modifications: Array<{
      ingredient: string;
      replacement: string;
      reason: string;
    }>;
    feasible: boolean;
    notes: string[];
  }> {
    const food = await StreetFoodModel.findById(foodId);
    if (!food) {
      return { modifications: [], feasible: false, notes: ['Food not found'] };
    }

    const modifications: Array<{
      ingredient: string;
      replacement: string;
      reason: string;
    }> = [];
    const notes: string[] = [];

    restrictions.forEach(restriction => {
      if (restriction.avoidIngredients) {
        restriction.avoidIngredients.forEach(avoidIngredient => {
          const problematicIngredients = food.ingredients.filter(ing =>
            ing.name.toLowerCase().includes(avoidIngredient.toLowerCase())
          );

          problematicIngredients.forEach(ingredient => {
            const replacement = this.findIngredientReplacement(ingredient.name, restriction);
            if (replacement) {
              modifications.push({
                ingredient: ingredient.name,
                replacement,
                reason: restriction.description
              });
            } else {
              notes.push(`No suitable replacement found for ${ingredient.name}`);
            }
          });
        });
      }
    });

    const feasible = modifications.length > 0 || notes.length === 0;

    return { modifications, feasible, notes };
  }

  /**
   * Get comprehensive dietary analysis for a food item
   */
  async getDietaryAnalysis(foodId: string): Promise<{
    dietaryTypes: DietaryType[];
    allergens: string[];
    spiceLevel: SpiceLevel;
    healthScore: number;
    nutritionalHighlights: string[];
    warnings: string[];
    suitableFor: string[];
    notSuitableFor: string[];
  }> {
    const food = await StreetFoodModel.findById(foodId);
    if (!food) {
      throw new Error('Food not found');
    }

    // Extract dietary types from tags
    const dietaryTypes = food.dietaryTags.filter(tag => 
      ['vegetarian', 'vegan', 'non-vegetarian', 'jain', 'gluten-free'].includes(tag)
    ) as DietaryType[];

    // Collect all allergens
    const allergens = [
      ...food.nutritionalInfo.allergens,
      ...food.ingredients.flatMap(ing => ing.allergens)
    ];

    // Calculate health score based on nutritional info
    const healthScore = this.calculateHealthScore(food);

    // Generate nutritional highlights
    const nutritionalHighlights = food.nutritionalInfo.healthBenefits || [];

    // Generate warnings
    const warnings: string[] = [];
    if (food.spiceLevel === 'very-spicy') {
      warnings.push('Very spicy - may not be suitable for sensitive palates');
    }
    if (allergens.length > 0) {
      warnings.push(`Contains allergens: ${allergens.join(', ')}`);
    }

    // Determine suitability
    const suitableFor = this.determineSuitability(food, true);
    const notSuitableFor = this.determineSuitability(food, false);

    return {
      dietaryTypes,
      allergens: [...new Set(allergens)],
      spiceLevel: food.spiceLevel,
      healthScore,
      nutritionalHighlights,
      warnings,
      suitableFor,
      notSuitableFor
    };
  }

  /**
   * Find alternative foods for dietary restrictions
   */
  private async findAlternatives(options: DietaryFilterOptions): Promise<FoodAlternative[]> {
    // This would be more sophisticated in a real application
    // For now, we'll find foods that match the dietary requirements
    const alternatives: FoodAlternative[] = [];
    
    if (options.dietaryTypes) {
      const alternativeFoods = await StreetFoodModel.find({
        dietaryTags: { $in: options.dietaryTypes }
      }).limit(10);

      alternativeFoods.forEach(food => {
        alternatives.push({
          originalFoodId: '', // Would be set based on context
          alternativeFoodId: food._id.toString(),
          reason: `Matches dietary preference: ${options.dietaryTypes?.join(', ')}`,
          similarity: 0.8,
          modifications: []
        });
      });
    }

    return alternatives;
  }

  /**
   * Find similar foods without specific allergens
   */
  private async findSimilarFoodsWithoutAllergens(
    originalFood: StreetFoodDocument,
    allergens: string[]
  ): Promise<StreetFoodDocument[]> {
    return await StreetFoodModel.find({
      category: originalFood.category,
      'ingredients.allergens': { $nin: allergens },
      'nutritionalInfo.allergens': { $nin: allergens },
      _id: { $ne: originalFood._id }
    }).limit(5);
  }

  /**
   * Find replacement for a specific ingredient
   */
  private findIngredientReplacement(ingredient: string, restriction: DietaryRestriction): string | null {
    const ingredientLower = ingredient.toLowerCase();
    
    // Common replacements based on restriction type
    const replacements: Record<string, Record<string, string>> = {
      'dairy': {
        'milk': 'coconut milk',
        'butter': 'coconut oil',
        'ghee': 'vegetable oil',
        'cheese': 'cashew cheese',
        'paneer': 'tofu'
      },
      'gluten': {
        'wheat flour': 'rice flour',
        'bread': 'rice bread',
        'roti': 'rice roti'
      },
      'nuts': {
        'peanuts': 'sunflower seeds',
        'almonds': 'pumpkin seeds',
        'cashews': 'coconut flakes'
      }
    };

    for (const [restrictionType, replacementMap] of Object.entries(replacements)) {
      if (restriction.name.toLowerCase().includes(restrictionType)) {
        for (const [original, replacement] of Object.entries(replacementMap)) {
          if (ingredientLower.includes(original)) {
            return replacement;
          }
        }
      }
    }

    return null;
  }

  /**
   * Calculate health score based on nutritional information
   */
  private calculateHealthScore(food: StreetFoodDocument): number {
    let score = 50; // Base score

    const nutrition = food.nutritionalInfo;

    // Positive factors
    if (nutrition.protein && nutrition.protein > 10) score += 10;
    if (nutrition.fiber && nutrition.fiber > 5) score += 10;
    if (nutrition.healthBenefits.length > 0) score += nutrition.healthBenefits.length * 5;

    // Negative factors
    if (nutrition.sodium && nutrition.sodium > 1000) score -= 10;
    if (nutrition.fat && nutrition.fat > 20) score -= 5;
    if (nutrition.allergens.length > 0) score -= nutrition.allergens.length * 2;

    // Dietary type bonuses
    if (food.dietaryTags.includes('vegetarian')) score += 5;
    if (food.dietaryTags.includes('vegan')) score += 10;
    if (food.dietaryTags.includes('gluten-free')) score += 5;

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Determine what groups this food is suitable/not suitable for
   */
  private determineSuitability(food: StreetFoodDocument, suitable: boolean): string[] {
    const groups: string[] = [];

    if (suitable) {
      if (food.dietaryTags.includes('vegetarian')) groups.push('Vegetarians');
      if (food.dietaryTags.includes('vegan')) groups.push('Vegans');
      if (food.dietaryTags.includes('jain')) groups.push('Jain diet followers');
      if (food.spiceLevel === 'mild') groups.push('Children and spice-sensitive individuals');
      if (food.nutritionalInfo.allergens.length === 0) groups.push('People with common allergies');
    } else {
      if (!food.dietaryTags.includes('vegetarian')) groups.push('Strict vegetarians');
      if (food.spiceLevel === 'very-spicy') groups.push('Spice-sensitive individuals');
      if (food.nutritionalInfo.allergens.includes('gluten')) groups.push('People with celiac disease');
      if (food.nutritionalInfo.allergens.includes('dairy')) groups.push('Lactose intolerant individuals');
    }

    return groups;
  }
}