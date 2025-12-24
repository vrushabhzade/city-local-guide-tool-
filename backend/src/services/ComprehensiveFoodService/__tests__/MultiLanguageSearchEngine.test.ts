import { MultiLanguageSearchEngine, SearchFilters, SearchOptions } from '../MultiLanguageSearchEngine';
import { ComprehensiveFood } from '../../../models/ComprehensiveFood';

// Mock the ComprehensiveFood model
jest.mock('../../../models/ComprehensiveFood');
const MockComprehensiveFood = ComprehensiveFood as jest.Mocked<typeof ComprehensiveFood>;

describe('MultiLanguageSearchEngine', () => {
  let searchEngine: MultiLanguageSearchEngine;
  let mockFoods: any[];

  beforeEach(() => {
    searchEngine = new MultiLanguageSearchEngine();
    jest.clearAllMocks();

    // Mock food data
    mockFoods = [
      {
        _id: 'food1',
        name: 'Vada Pav',
        localNames: {
          marathi: 'वडा पाव',
          hindi: 'वड़ा पाव',
          pronunciation: 'vada paav',
          regionalVariations: [
            { region: 'Mumbai', name: 'Bombay Vada Pav', pronunciation: 'bombay vada paav' }
          ]
        },
        category: 'evening-snack',
        mealTiming: { category: 'evening-snack' },
        ingredients: {
          primary: [
            { name: 'potato', localName: 'batata' },
            { name: 'bread', localName: 'pav' }
          ],
          secondary: [],
          spices: [{ name: 'green chili', localName: 'hari mirchi', spiceLevel: 6 }],
          allergens: [{ allergenType: 'gluten' }]
        },
        nutritionalProfile: { spiceLevel: 6 },
        preparation: { difficulty: 'moderate', cookingTime: 20 },
        culturalContext: {
          historicalOrigin: {
            evolutionStory: 'Street food from Mumbai',
            culturalInfluences: [{ culture: 'Marathi' }]
          },
          festivalConnections: { festivals: ['Ganesh Chaturthi'] }
        },
        citySpecific: { cityId: 'mumbai123', signature: true },
        culturalValidation: { validated: true, validationDate: new Date() },
        searchScore: 100
      },
      {
        _id: 'food2',
        name: 'Misal Pav',
        localNames: {
          marathi: 'मिसळ पाव',
          hindi: 'मिसल पाव',
          pronunciation: 'misal paav'
        },
        category: 'breakfast',
        mealTiming: { category: 'breakfast' },
        ingredients: {
          primary: [
            { name: 'sprouts', localName: 'moong' },
            { name: 'bread', localName: 'pav' }
          ],
          spices: [{ name: 'red chili', localName: 'lal mirchi', spiceLevel: 8 }]
        },
        nutritionalProfile: { spiceLevel: 8 },
        preparation: { difficulty: 'complex', cookingTime: 45 },
        culturalContext: {
          historicalOrigin: { evolutionStory: 'Traditional Maharashtrian breakfast' },
          festivalConnections: { festivals: [] }
        },
        citySpecific: { cityId: 'pune123', signature: true },
        culturalValidation: { validated: true },
        searchScore: 90
      }
    ];
  });

  describe('search', () => {
    it('should perform basic search with results', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce(mockFoods) // search results
        .mockResolvedValueOnce([{ total: 2 }]) // count
        .mockResolvedValueOnce([{ // facets
          categories: [{ _id: 'evening-snack', count: 1 }, { _id: 'breakfast', count: 1 }],
          mealTimes: [{ _id: 'evening-snack', count: 1 }, { _id: 'breakfast', count: 1 }],
          cities: [{ _id: 'mumbai123', count: 1 }, { _id: 'pune123', count: 1 }],
          spiceLevels: [{ _id: 'Medium (4-6)', count: 1 }, { _id: 'Hot (7-8)', count: 1 }],
          difficulties: [{ _id: 'moderate', count: 1 }, { _id: 'complex', count: 1 }]
        }])
        .mockResolvedValueOnce([ // suggestions
          { _id: 'Vada Pav', count: 1 },
          { _id: 'Misal Pav', count: 1 }
        ]);

      const result = await searchEngine.search('pav');

      expect(result.results).toHaveLength(2);
      expect(result.totalCount).toBe(2);
      expect(result.results[0].food.name).toBe('Vada Pav');
      expect(result.results[0].relevanceScore).toBe(100);
      expect(result.results[0].matchType).toBe('exact');
      expect(result.facets.categories['evening-snack']).toBe(1);
      expect(result.facets.categories['breakfast']).toBe(1);
      expect(result.searchTime).toBeGreaterThan(0);
    });

    it('should handle empty search query', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce(mockFoods)
        .mockResolvedValueOnce([{ total: 2 }])
        .mockResolvedValueOnce([{
          categories: [],
          mealTimes: [],
          cities: [],
          spiceLevels: [],
          difficulties: []
        }])
        .mockResolvedValueOnce([]);

      const result = await searchEngine.search('');

      expect(result.results).toHaveLength(2);
      expect(result.suggestions).toHaveLength(0);
    });

    it('should apply city filter', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce([mockFoods[0]])
        .mockResolvedValueOnce([{ total: 1 }])
        .mockResolvedValueOnce([{
          categories: [{ _id: 'evening-snack', count: 1 }],
          mealTimes: [{ _id: 'evening-snack', count: 1 }],
          cities: [{ _id: 'mumbai123', count: 1 }],
          spiceLevels: [{ _id: 'Medium (4-6)', count: 1 }],
          difficulties: [{ _id: 'moderate', count: 1 }]
        }])
        .mockResolvedValueOnce([]);

      const filters: SearchFilters = { cityId: 'mumbai123' };
      const result = await searchEngine.search('pav', filters);

      expect(result.results).toHaveLength(1);
      expect(result.results[0].food.citySpecific.cityId).toBe('mumbai123');
    });

    it('should apply category filter', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce([mockFoods[1]])
        .mockResolvedValueOnce([{ total: 1 }])
        .mockResolvedValueOnce([{
          categories: [{ _id: 'breakfast', count: 1 }],
          mealTimes: [{ _id: 'breakfast', count: 1 }],
          cities: [{ _id: 'pune123', count: 1 }],
          spiceLevels: [{ _id: 'Hot (7-8)', count: 1 }],
          difficulties: [{ _id: 'complex', count: 1 }]
        }])
        .mockResolvedValueOnce([]);

      const filters: SearchFilters = { category: 'breakfast' };
      const result = await searchEngine.search('misal', filters);

      expect(result.results).toHaveLength(1);
      expect(result.results[0].food.category).toBe('breakfast');
    });

    it('should apply spice level filter', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce(mockFoods)
        .mockResolvedValueOnce([{ total: 2 }])
        .mockResolvedValueOnce([{ categories: [], mealTimes: [], cities: [], spiceLevels: [], difficulties: [] }])
        .mockResolvedValueOnce([]);

      const filters: SearchFilters = { 
        spiceLevel: { min: 5, max: 7 }
      };
      const result = await searchEngine.search('vada', filters);

      expect(result.results).toHaveLength(2);
    });

    it('should apply difficulty filter', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce(mockFoods)
        .mockResolvedValueOnce([{ total: 2 }])
        .mockResolvedValueOnce([{ categories: [], mealTimes: [], cities: [], spiceLevels: [], difficulties: [] }])
        .mockResolvedValueOnce([]);

      const filters: SearchFilters = { difficulty: 'moderate' };
      const result = await searchEngine.search('', filters);

      expect(result.results).toHaveLength(2);
    });

    it('should apply cooking time filter', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce(mockFoods)
        .mockResolvedValueOnce([{ total: 2 }])
        .mockResolvedValueOnce([{ categories: [], mealTimes: [], cities: [], spiceLevels: [], difficulties: [] }])
        .mockResolvedValueOnce([]);

      const filters: SearchFilters = { 
        cookingTime: { min: 15, max: 30 }
      };
      const result = await searchEngine.search('', filters);

      expect(result.results).toHaveLength(2);
    });

    it('should apply dietary restrictions filter', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce(mockFoods)
        .mockResolvedValueOnce([{ total: 2 }])
        .mockResolvedValueOnce([{ categories: [], mealTimes: [], cities: [], spiceLevels: [], difficulties: [] }])
        .mockResolvedValueOnce([]);

      const filters: SearchFilters = { 
        dietaryRestrictions: ['vegetarian']
      };
      const result = await searchEngine.search('', filters);

      expect(result.results).toHaveLength(2);
    });

    it('should handle search options', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce(mockFoods)
        .mockResolvedValueOnce([{ total: 2 }])
        .mockResolvedValueOnce([{ categories: [], mealTimes: [], cities: [], spiceLevels: [], difficulties: [] }])
        .mockResolvedValueOnce([]);

      const options: SearchOptions = {
        limit: 1,
        offset: 0,
        sortBy: 'name',
        sortOrder: 'asc',
        fuzzyThreshold: 0.8,
        includePronunciation: false,
        includeIngredients: false,
        includeCulturalContext: false
      };

      const result = await searchEngine.search('pav', {}, options);

      expect(result.results).toHaveLength(2);
      expect(MockComprehensiveFood.aggregate).toHaveBeenCalled();
    });

    it('should handle search errors', async () => {
      MockComprehensiveFood.aggregate.mockRejectedValue(new Error('Database error'));

      await expect(searchEngine.search('pav')).rejects.toThrow('Search failed: Database error');
    });
  });

  describe('fuzzySearch', () => {
    it('should perform fuzzy search', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce(mockFoods)
        .mockResolvedValueOnce([{ total: 2 }])
        .mockResolvedValueOnce([{ categories: [], mealTimes: [], cities: [], spiceLevels: [], difficulties: [] }])
        .mockResolvedValueOnce([]);

      const results = await searchEngine.fuzzySearch('vada', {}, 0.6);

      expect(results).toHaveLength(2);
      expect(results[0].food.name).toBe('Vada Pav');
    });
  });

  describe('pronunciationSearch', () => {
    it('should perform pronunciation-based search', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce(mockFoods)
        .mockResolvedValueOnce([{ total: 2 }])
        .mockResolvedValueOnce([{ categories: [], mealTimes: [], cities: [], spiceLevels: [], difficulties: [] }])
        .mockResolvedValueOnce([]);

      const results = await searchEngine.pronunciationSearch('paav');

      expect(results).toHaveLength(2);
      expect(results[0].matchType).toBe('exact');
    });
  });

  describe('advancedFilter', () => {
    it('should perform advanced filtering without query', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce(mockFoods)
        .mockResolvedValueOnce([{ total: 2 }])
        .mockResolvedValueOnce([{ categories: [], mealTimes: [], cities: [], spiceLevels: [], difficulties: [] }])
        .mockResolvedValueOnce([]);

      const filters: SearchFilters = {
        category: 'evening-snack',
        spiceLevel: { min: 5, max: 7 },
        validated: true
      };

      const result = await searchEngine.advancedFilter(filters);

      expect(result.results).toHaveLength(2);
    });
  });

  describe('getPopularSearches', () => {
    it('should return popular searches and recommendations', async () => {
      MockComprehensiveFood.aggregate.mockResolvedValueOnce([
        { name: 'Vada Pav', 'localNames.marathi': 'वडा पाव', category: 'evening-snack' },
        { name: 'Misal Pav', 'localNames.marathi': 'मिसळ पाव', category: 'breakfast' }
      ]);

      const result = await searchEngine.getPopularSearches('mumbai123');

      expect(result.popularFoods).toHaveLength(2);
      expect(result.trendingSearches).toContain('vada pav');
      expect(result.recommendedFilters).toHaveLength(3);
      expect(result.recommendedFilters[0].category).toBe('breakfast');
    });

    it('should return popular searches without city filter', async () => {
      MockComprehensiveFood.aggregate.mockResolvedValueOnce([
        { name: 'Vada Pav', 'localNames.marathi': 'वडा पाव', category: 'evening-snack' },
        { name: 'Misal Pav', 'localNames.marathi': 'मिसळ पाव', category: 'breakfast' }
      ]);

      const result = await searchEngine.getPopularSearches();

      expect(result.popularFoods).toHaveLength(2);
      expect(result.trendingSearches).toHaveLength(5);
      expect(result.recommendedFilters).toHaveLength(3);
    });
  });

  describe('helper methods', () => {
    it('should determine match type correctly', async () => {
      const searchEngine = new MultiLanguageSearchEngine();
      
      // Access private method through any casting for testing
      const determineMatchType = (searchEngine as any).determineMatchType;
      
      expect(determineMatchType(100)).toBe('exact');
      expect(determineMatchType(80)).toBe('pronunciation');
      expect(determineMatchType(50)).toBe('ingredient');
      expect(determineMatchType(30)).toBe('cultural');
      expect(determineMatchType(10)).toBe('fuzzy');
    });

    it('should determine matched field correctly', async () => {
      const searchEngine = new MultiLanguageSearchEngine();
      
      const determineMatchedField = (searchEngine as any).determineMatchedField;
      
      expect(determineMatchedField({ searchScore: 100 })).toBe('name');
      expect(determineMatchedField({ searchScore: 80 })).toBe('localNames');
      expect(determineMatchedField({ searchScore: 50 })).toBe('ingredients');
      expect(determineMatchedField({ searchScore: 30 })).toBe('culturalContext');
    });

    it('should extract matched text correctly', async () => {
      const searchEngine = new MultiLanguageSearchEngine();
      
      const extractMatchedText = (searchEngine as any).extractMatchedText;
      
      expect(extractMatchedText({ name: 'Vada Pav' })).toBe('Vada Pav');
      expect(extractMatchedText({})).toBe('');
    });

    it('should format facet results correctly', async () => {
      const searchEngine = new MultiLanguageSearchEngine();
      
      const formatFacetResults = (searchEngine as any).formatFacetResults;
      
      const facetArray = [
        { _id: 'breakfast', count: 5 },
        { _id: 'evening-snack', count: 3 },
        { _id: null, count: 1 } // Should be ignored
      ];
      
      const result = formatFacetResults(facetArray);
      
      expect(result['breakfast']).toBe(5);
      expect(result['evening-snack']).toBe(3);
      expect(Object.keys(result)).not.toContain('null');
    });
  });

  describe('edge cases', () => {
    it('should handle null or undefined query', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce(mockFoods)
        .mockResolvedValueOnce([{ total: 2 }])
        .mockResolvedValueOnce([{ categories: [], mealTimes: [], cities: [], spiceLevels: [], difficulties: [] }])
        .mockResolvedValueOnce([]);

      const result = await searchEngine.search(null as any);

      expect(result.results).toHaveLength(2);
      expect(result.totalCount).toBe(2);
    });

    it('should handle empty filters', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce(mockFoods)
        .mockResolvedValueOnce([{ total: 2 }])
        .mockResolvedValueOnce([{ categories: [], mealTimes: [], cities: [], spiceLevels: [], difficulties: [] }])
        .mockResolvedValueOnce([]);

      const result = await searchEngine.search('pav', {});

      expect(result.results).toHaveLength(2);
    });

    it('should handle large limit values', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce(mockFoods)
        .mockResolvedValueOnce([{ total: 2 }])
        .mockResolvedValueOnce([{ categories: [], mealTimes: [], cities: [], spiceLevels: [], difficulties: [] }])
        .mockResolvedValueOnce([]);

      const options: SearchOptions = { limit: 1000 };
      const result = await searchEngine.search('pav', {}, options);

      expect(result.results).toHaveLength(2);
    });

    it('should handle zero count results', async () => {
      MockComprehensiveFood.aggregate
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([{ categories: [], mealTimes: [], cities: [], spiceLevels: [], difficulties: [] }])
        .mockResolvedValueOnce([]);

      const result = await searchEngine.search('nonexistent');

      expect(result.results).toHaveLength(0);
      expect(result.totalCount).toBe(0);
    });
  });
});