import { ComprehensiveFood, IComprehensiveFood } from '../../models/ComprehensiveFood';
import { 
  ComprehensiveFoodCategory, 
  MealTimeCategory,
  DietaryTag,
  AllergenType
} from '../../../../shared/src/types/ComprehensiveFood';

export interface SearchFilters {
  cityId?: string;
  category?: ComprehensiveFoodCategory;
  mealTime?: MealTimeCategory;
  dietaryRestrictions?: DietaryTag[];
  allergens?: AllergenType[];
  spiceLevel?: {
    min?: number;
    max?: number;
  };
  culturalInfluence?: string;
  festival?: string;
  difficulty?: 'simple' | 'moderate' | 'complex';
  cookingTime?: {
    min?: number;
    max?: number;
  };
  validated?: boolean;
  signature?: boolean;
}

export interface SearchOptions {
  limit?: number;
  offset?: number;
  sortBy?: 'relevance' | 'name' | 'spiceLevel' | 'cookingTime' | 'validation';
  sortOrder?: 'asc' | 'desc';
  fuzzyThreshold?: number; // 0-1, how fuzzy the matching should be
  includePronunciation?: boolean;
  includeIngredients?: boolean;
  includeCulturalContext?: boolean;
}

export interface SearchResult {
  food: IComprehensiveFood;
  relevanceScore: number;
  matchType: 'exact' | 'fuzzy' | 'pronunciation' | 'ingredient' | 'cultural';
  matchedField: string;
  matchedText: string;
}

export interface SearchResponse {
  results: SearchResult[];
  totalCount: number;
  suggestions: string[];
  filters: SearchFilters;
  searchTime: number;
  facets: {
    categories: { [key: string]: number };
    mealTimes: { [key: string]: number };
    cities: { [key: string]: number };
    spiceLevels: { [key: string]: number };
    difficulties: { [key: string]: number };
  };
}

export class MultiLanguageSearchEngine {
  private readonly FUZZY_THRESHOLD = 0.7;
  private readonly MAX_SUGGESTIONS = 10;

  /**
   * Main search method with comprehensive multi-language support
   */
  async search(
    query: string,
    filters: SearchFilters = {},
    options: SearchOptions = {}
  ): Promise<SearchResponse> {
    const startTime = Date.now();
    
    try {
      const {
        limit = 20,
        offset = 0,
        sortBy = 'relevance',
        sortOrder = 'desc',
        fuzzyThreshold = this.FUZZY_THRESHOLD,
        includePronunciation = true,
        includeIngredients = true,
        includeCulturalContext = true
      } = options;

      // Build MongoDB aggregation pipeline for comprehensive search
      const pipeline = this.buildSearchPipeline(
        query,
        filters,
        {
          fuzzyThreshold,
          includePronunciation,
          includeIngredients,
          includeCulturalContext
        }
      );

      // Execute search
      const [searchResults, totalCount, facets] = await Promise.all([
        this.executeSearch(pipeline, limit, offset, sortBy, sortOrder),
        this.getSearchCount(query, filters),
        this.getFacets(filters)
      ]);

      // Generate suggestions
      const suggestions = await this.generateSuggestions(query, searchResults);

      const searchTime = Date.now() - startTime;

      return {
        results: searchResults,
        totalCount,
        suggestions,
        filters,
        searchTime,
        facets
      };
    } catch (error) {
      throw new Error(`Search failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Build comprehensive search pipeline with multi-language support
   */
  private buildSearchPipeline(
    query: string,
    filters: SearchFilters,
    searchOptions: {
      fuzzyThreshold: number;
      includePronunciation: boolean;
      includeIngredients: boolean;
      includeCulturalContext: boolean;
    }
  ): any[] {
    const pipeline: any[] = [];

    // Stage 1: Match basic filters
    const matchStage: any = {};
    
    if (filters.cityId) {
      matchStage['citySpecific.cityId'] = filters.cityId;
    }
    
    if (filters.category) {
      matchStage.category = filters.category;
    }
    
    if (filters.mealTime) {
      matchStage['mealTiming.category'] = filters.mealTime;
    }
    
    if (filters.validated !== undefined) {
      matchStage['culturalValidation.validated'] = filters.validated;
    }
    
    if (filters.signature !== undefined) {
      matchStage['citySpecific.signature'] = filters.signature;
    }
    
    if (filters.spiceLevel) {
      const spiceQuery: any = {};
      if (filters.spiceLevel.min !== undefined) {
        spiceQuery.$gte = filters.spiceLevel.min;
      }
      if (filters.spiceLevel.max !== undefined) {
        spiceQuery.$lte = filters.spiceLevel.max;
      }
      if (Object.keys(spiceQuery).length > 0) {
        matchStage['nutritionalProfile.spiceLevel'] = spiceQuery;
      }
    }
    
    if (filters.difficulty) {
      matchStage['preparation.difficulty'] = filters.difficulty;
    }
    
    if (filters.cookingTime) {
      const timeQuery: any = {};
      if (filters.cookingTime.min !== undefined) {
        timeQuery.$gte = filters.cookingTime.min;
      }
      if (filters.cookingTime.max !== undefined) {
        timeQuery.$lte = filters.cookingTime.max;
      }
      if (Object.keys(timeQuery).length > 0) {
        matchStage['preparation.cookingTime'] = timeQuery;
      }
    }
    
    if (filters.culturalInfluence) {
      matchStage['culturalContext.historicalOrigin.culturalInfluences.culture'] = filters.culturalInfluence;
    }
    
    if (filters.festival) {
      matchStage['culturalContext.festivalConnections.festivals'] = filters.festival;
    }
    
    if (filters.dietaryRestrictions && filters.dietaryRestrictions.length > 0) {
      matchStage['dietaryClassifications.primary.type'] = { $in: filters.dietaryRestrictions };
    }
    
    if (filters.allergens && filters.allergens.length > 0) {
      matchStage['ingredients.allergens.allergenType'] = { $in: filters.allergens };
    }

    if (Object.keys(matchStage).length > 0) {
      pipeline.push({ $match: matchStage });
    }

    // Stage 2: Add search scoring
    if (query && query.trim()) {
      pipeline.push({
        $addFields: {
          searchScore: this.buildSearchScoreExpression(query, searchOptions)
        }
      });

      // Stage 3: Filter by minimum relevance score
      pipeline.push({
        $match: {
          searchScore: { $gt: 0 }
        }
      });
    }

    return pipeline;
  }

  /**
   * Build search score expression for relevance ranking
   */
  private buildSearchScoreExpression(
    query: string,
    options: {
      fuzzyThreshold: number;
      includePronunciation: boolean;
      includeIngredients: boolean;
      includeCulturalContext: boolean;
    }
  ): any {
    const scoreExpressions: any[] = [];

    // Exact name matches (highest score)
    scoreExpressions.push({
      $cond: [
        { $regexMatch: { input: '$name', regex: query, options: 'i' } },
        100,
        0
      ]
    });

    // Local name matches (high score)
    scoreExpressions.push({
      $cond: [
        { $regexMatch: { input: '$localNames.marathi', regex: query, options: 'i' } },
        90,
        0
      ]
    });

    scoreExpressions.push({
      $cond: [
        { $regexMatch: { input: '$localNames.hindi', regex: query, options: 'i' } },
        90,
        0
      ]
    });

    // Pronunciation matches (if enabled)
    if (options.includePronunciation) {
      scoreExpressions.push({
        $cond: [
          { $regexMatch: { input: '$localNames.pronunciation', regex: query, options: 'i' } },
          80,
          0
        ]
      });
    }

    // Regional variation matches
    scoreExpressions.push({
      $cond: [
        {
          $anyElementTrue: {
            $map: {
              input: '$localNames.regionalVariations',
              as: 'variation',
              in: { $regexMatch: { input: '$$variation.name', regex: query, options: 'i' } }
            }
          }
        },
        70,
        0
      ]
    });

    // Ingredient matches (if enabled)
    if (options.includeIngredients) {
      scoreExpressions.push({
        $cond: [
          {
            $anyElementTrue: {
              $map: {
                input: { $concatArrays: ['$ingredients.primary', '$ingredients.secondary'] },
                as: 'ingredient',
                in: { $regexMatch: { input: '$$ingredient.name', regex: query, options: 'i' } }
              }
            }
          },
          50,
          0
        ]
      });

      scoreExpressions.push({
        $cond: [
          {
            $anyElementTrue: {
              $map: {
                input: { $concatArrays: ['$ingredients.primary', '$ingredients.secondary'] },
                as: 'ingredient',
                in: { $regexMatch: { input: '$$ingredient.localName', regex: query, options: 'i' } }
              }
            }
          },
          45,
          0
        ]
      });
    }

    // Cultural context matches (if enabled)
    if (options.includeCulturalContext) {
      scoreExpressions.push({
        $cond: [
          { $regexMatch: { input: '$culturalContext.historicalOrigin.evolutionStory', regex: query, options: 'i' } },
          30,
          0
        ]
      });

      scoreExpressions.push({
        $cond: [
          {
            $anyElementTrue: {
              $map: {
                input: '$culturalContext.festivalConnections.festivals',
                as: 'festival',
                in: { $regexMatch: { input: '$$festival', regex: query, options: 'i' } }
              }
            }
          },
          40,
          0
        ]
      });
    }

    // Return sum of all scores
    return { $add: scoreExpressions };
  }

  /**
   * Execute search with sorting and pagination
   */
  private async executeSearch(
    pipeline: any[],
    limit: number,
    offset: number,
    sortBy: string,
    sortOrder: string
  ): Promise<SearchResult[]> {
    // Add sorting
    const sortStage: any = {};
    
    switch (sortBy) {
      case 'relevance':
        sortStage.searchScore = sortOrder === 'asc' ? 1 : -1;
        sortStage.name = 1; // Secondary sort by name
        break;
      case 'name':
        sortStage.name = sortOrder === 'asc' ? 1 : -1;
        break;
      case 'spiceLevel':
        sortStage['nutritionalProfile.spiceLevel'] = sortOrder === 'asc' ? 1 : -1;
        break;
      case 'cookingTime':
        sortStage['preparation.cookingTime'] = sortOrder === 'asc' ? 1 : -1;
        break;
      case 'validation':
        sortStage['culturalValidation.validated'] = sortOrder === 'asc' ? 1 : -1;
        sortStage['culturalValidation.validationDate'] = -1;
        break;
      default:
        sortStage.searchScore = -1;
        sortStage.name = 1;
    }

    pipeline.push({ $sort: sortStage });
    pipeline.push({ $skip: offset });
    pipeline.push({ $limit: limit });

    // Populate city information
    pipeline.push({
      $lookup: {
        from: 'cities',
        localField: 'citySpecific.cityId',
        foreignField: '_id',
        as: 'cityInfo'
      }
    });

    const results = await ComprehensiveFood.aggregate(pipeline);

    return results.map((result: any) => ({
      food: result,
      relevanceScore: result.searchScore || 0,
      matchType: this.determineMatchType(result.searchScore),
      matchedField: this.determineMatchedField(result),
      matchedText: this.extractMatchedText(result)
    }));
  }

  /**
   * Get total count for search results
   */
  private async getSearchCount(query: string, filters: SearchFilters): Promise<number> {
    const pipeline = this.buildSearchPipeline(query, filters, {
      fuzzyThreshold: this.FUZZY_THRESHOLD,
      includePronunciation: true,
      includeIngredients: true,
      includeCulturalContext: true
    });

    pipeline.push({ $count: 'total' });

    const result = await ComprehensiveFood.aggregate(pipeline);
    return result.length > 0 ? result[0].total : 0;
  }

  /**
   * Generate search facets for filtering
   */
  private async getFacets(filters: SearchFilters): Promise<{
    categories: { [key: string]: number };
    mealTimes: { [key: string]: number };
    cities: { [key: string]: number };
    spiceLevels: { [key: string]: number };
    difficulties: { [key: string]: number };
  }> {
    const baseMatch: any = {};
    
    // Apply existing filters except the ones we're faceting on
    if (filters.cityId) baseMatch['citySpecific.cityId'] = filters.cityId;
    if (filters.validated !== undefined) baseMatch['culturalValidation.validated'] = filters.validated;

    const facetPipeline: any[] = [
      { $match: baseMatch },
      {
        $facet: {
          categories: [
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
          ],
          mealTimes: [
            { $group: { _id: '$mealTiming.category', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
          ],
          cities: [
            { $group: { _id: '$citySpecific.cityId', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
          ],
          spiceLevels: [
            {
              $group: {
                _id: {
                  $switch: {
                    branches: [
                      { case: { $lte: ['$nutritionalProfile.spiceLevel', 3] }, then: 'Mild (1-3)' },
                      { case: { $lte: ['$nutritionalProfile.spiceLevel', 6] }, then: 'Medium (4-6)' },
                      { case: { $lte: ['$nutritionalProfile.spiceLevel', 8] }, then: 'Hot (7-8)' }
                    ],
                    default: 'Very Hot (9-10)'
                  }
                },
                count: { $sum: 1 }
              }
            },
            { $sort: { count: -1 } }
          ],
          difficulties: [
            { $group: { _id: '$preparation.difficulty', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
          ]
        }
      }
    ];

    const result = await ComprehensiveFood.aggregate(facetPipeline);
    const facets = result[0];

    return {
      categories: this.formatFacetResults(facets.categories),
      mealTimes: this.formatFacetResults(facets.mealTimes),
      cities: this.formatFacetResults(facets.cities),
      spiceLevels: this.formatFacetResults(facets.spiceLevels),
      difficulties: this.formatFacetResults(facets.difficulties)
    };
  }

  /**
   * Format facet results into key-value pairs
   */
  private formatFacetResults(facetArray: any[]): { [key: string]: number } {
    const result: { [key: string]: number } = {};
    facetArray.forEach(item => {
      if (item._id) {
        result[item._id] = item.count;
      }
    });
    return result;
  }

  /**
   * Generate search suggestions based on query and results
   */
  private async generateSuggestions(query: string, results: SearchResult[]): Promise<string[]> {
    const suggestions: string[] = [];

    if (!query || query.trim().length < 2) {
      return suggestions;
    }

    // Get popular food names that partially match the query
    const suggestionPipeline: any[] = [
      {
        $match: {
          $or: [
            { name: { $regex: query, $options: 'i' } },
            { 'localNames.marathi': { $regex: query, $options: 'i' } },
            { 'localNames.hindi': { $regex: query, $options: 'i' } }
          ]
        }
      },
      {
        $project: {
          suggestions: [
            '$name',
            '$localNames.marathi',
            '$localNames.hindi'
          ]
        }
      },
      { $unwind: '$suggestions' },
      { $match: { suggestions: { $regex: query, $options: 'i' } } },
      { $group: { _id: '$suggestions', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: this.MAX_SUGGESTIONS }
    ];

    const suggestionResults = await ComprehensiveFood.aggregate(suggestionPipeline);
    
    suggestionResults.forEach(item => {
      if (item._id && item._id.toLowerCase() !== query.toLowerCase()) {
        suggestions.push(item._id);
      }
    });

    return suggestions;
  }

  /**
   * Determine match type based on score
   */
  private determineMatchType(score: number): 'exact' | 'fuzzy' | 'pronunciation' | 'ingredient' | 'cultural' {
    if (score >= 90) return 'exact';
    if (score >= 70) return 'pronunciation';
    if (score >= 40) return 'ingredient';
    if (score >= 20) return 'cultural';
    return 'fuzzy';
  }

  /**
   * Determine which field was matched
   */
  private determineMatchedField(result: any): string {
    // This is a simplified version - in a real implementation,
    // you'd track which field actually matched during scoring
    if (result.searchScore >= 90) return 'name';
    if (result.searchScore >= 70) return 'localNames';
    if (result.searchScore >= 40) return 'ingredients';
    return 'culturalContext';
  }

  /**
   * Extract the matched text for highlighting
   */
  private extractMatchedText(result: any): string {
    // This is a simplified version - in a real implementation,
    // you'd extract the actual matched text for highlighting
    return result.name || '';
  }

  /**
   * Fuzzy search with Levenshtein distance
   */
  async fuzzySearch(
    query: string,
    filters: SearchFilters = {},
    threshold: number = 0.7
  ): Promise<SearchResult[]> {
    // This would implement fuzzy matching using algorithms like Levenshtein distance
    // For now, we'll use the main search with a lower threshold
    const results = await this.search(query, filters, {
      fuzzyThreshold: threshold,
      sortBy: 'relevance'
    });

    return results.results;
  }

  /**
   * Pronunciation-based search for local language support
   */
  async pronunciationSearch(
    query: string,
    filters: SearchFilters = {}
  ): Promise<SearchResult[]> {
    const results = await this.search(query, filters, {
      includePronunciation: true,
      includeIngredients: false,
      includeCulturalContext: false,
      sortBy: 'relevance'
    });

    return results.results.filter(result => 
      result.matchType === 'pronunciation' || result.matchType === 'exact'
    );
  }

  /**
   * Advanced filtering with multiple criteria
   */
  async advancedFilter(filters: SearchFilters, options: SearchOptions = {}): Promise<SearchResponse> {
    return this.search('', filters, options);
  }

  /**
   * Get popular searches and trending foods
   */
  async getPopularSearches(cityId?: string): Promise<{
    popularFoods: string[];
    trendingSearches: string[];
    recommendedFilters: SearchFilters[];
  }> {
    const matchStage: any = {};
    if (cityId) {
      matchStage['citySpecific.cityId'] = cityId;
    }

    const pipeline: any[] = [
      { $match: matchStage },
      { $sort: { 'culturalValidation.validated': -1 as -1, name: 1 as 1 } },
      { $limit: 10 },
      { $project: { name: 1, 'localNames.marathi': 1, category: 1 } }
    ];

    const popularFoods = await ComprehensiveFood.aggregate(pipeline);

    return {
      popularFoods: popularFoods.map(food => food.name),
      trendingSearches: ['vada pav', 'misal pav', 'bhel puri', 'pav bhaji', 'dosa'],
      recommendedFilters: [
        { category: 'breakfast', mealTime: 'breakfast' },
        { category: 'evening-snack', spiceLevel: { min: 1, max: 5 } },
        { validated: true, signature: true }
      ]
    };
  }
}