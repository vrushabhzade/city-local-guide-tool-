import { Request, Response } from 'express';
import { CityDataRepository } from '../services/CityInfoService/CityDataRepository';
import { CulturalContentRepository } from '../services/CulturalGuideService/CulturalContentRepository';
import { FoodRepository } from '../services/StreetFoodService/FoodRepository';
import { PhraseRepository } from '../services/SlangTranslatorService/PhraseRepository';

interface SearchSuggestion {
  id: string;
  text: string;
  category: 'city' | 'cultural' | 'food' | 'translation' | 'traffic';
  description?: string;
}

interface SearchResult {
  id: string;
  title: string;
  category: 'city' | 'cultural' | 'food' | 'translation' | 'traffic';
  description: string;
  url: string;
  relevanceScore: number;
}

interface SearchFilters {
  categories?: string[];
  cityTier?: number[];
  culturalType?: string[];
  foodCategory?: string[];
  dietaryType?: string[];
  mealTime?: string[];
  spiceLevel?: string[];
  priceMin?: number;
  priceMax?: number;
  location?: string;
}

class SearchController {
  private cityRepository: CityDataRepository;
  private culturalRepository: CulturalContentRepository;
  private foodRepository: FoodRepository;
  private phraseRepository: PhraseRepository;

  constructor() {
    this.cityRepository = new CityDataRepository();
    this.culturalRepository = new CulturalContentRepository();
    this.foodRepository = new FoodRepository();
    this.phraseRepository = new PhraseRepository();
  }

  /**
   * Get search suggestions based on user input
   */
  async getSuggestions(req: Request, res: Response): Promise<void> {
    try {
      const { q: query, limit = 8 } = req.query;

      if (!query || typeof query !== 'string' || query.trim().length < 2) {
        res.json([]);
        return;
      }

      const suggestions: SearchSuggestion[] = [];
      const lowerQuery = query.toLowerCase().trim();

      // Get city suggestions
      const cities = await this.cityRepository.searchCities(lowerQuery, { limit: 3 });
      cities.forEach(city => {
        suggestions.push({
          id: `city-${city.name}`,
          text: city.name,
          category: 'city',
          description: `Tier ${city.tier} city in Maharashtra`
        });
      });

      // Get cultural suggestions
      const culturalContent = await this.culturalRepository.searchContent(lowerQuery, { limit: 2 });
      culturalContent.forEach(content => {
        suggestions.push({
          id: `cultural-${content._id}`,
          text: content.title,
          category: 'cultural',
          description: content.type.charAt(0).toUpperCase() + content.type.slice(1)
        });
      });

      // Get food suggestions
      const foods = await this.foodRepository.searchFood(lowerQuery, {}, { limit: 2 });
      foods.forEach(food => {
        suggestions.push({
          id: `food-${food.name}`,
          text: food.name,
          category: 'food',
          description: `${food.category} - ${food.localNames.marathi}`
        });
      });

      // Get translation suggestions
      const phrases = await this.phraseRepository.searchPhrases(lowerQuery, { limit: 1 });
      phrases.forEach(phrase => {
        suggestions.push({
          id: `translation-${phrase._id}`,
          text: phrase.englishPhrase,
          category: 'translation',
          description: `${phrase.marathiTranslation} (${phrase.category})`
        });
      });

      // Sort by relevance and limit results
      const sortedSuggestions = suggestions
        .sort((a, b) => this.calculateRelevance(b.text, lowerQuery) - this.calculateRelevance(a.text, lowerQuery))
        .slice(0, parseInt(limit as string));

      res.json(sortedSuggestions);
    } catch (error) {
      console.error('Error getting search suggestions:', error);
      res.status(500).json({ error: 'Failed to get search suggestions' });
    }
  }

  /**
   * Perform comprehensive search across all categories
   */
  async search(req: Request, res: Response): Promise<void> {
    try {
      const { q: query, limit = 20, offset = 0, sortBy = 'relevance', sortOrder = 'desc' } = req.query;
      
      if (!query || typeof query !== 'string' || query.trim().length === 0) {
        res.json([]);
        return;
      }

      const filters = this.parseFilters(req.query);
      const results: SearchResult[] = [];
      const lowerQuery = query.toLowerCase().trim();

      // Search cities if category filter allows
      if (!filters.categories || filters.categories.includes('city')) {
        const cities = await this.searchCities(lowerQuery, filters);
        results.push(...cities);
      }

      // Search cultural content if category filter allows
      if (!filters.categories || filters.categories.includes('cultural')) {
        const cultural = await this.searchCultural(lowerQuery, filters);
        results.push(...cultural);
      }

      // Search food if category filter allows
      if (!filters.categories || filters.categories.includes('food')) {
        const food = await this.searchFood(lowerQuery, filters);
        results.push(...food);
      }

      // Search translations if category filter allows
      if (!filters.categories || filters.categories.includes('translation')) {
        const translations = await this.searchTranslations(lowerQuery, filters);
        results.push(...translations);
      }

      // Sort results
      const sortedResults = this.sortResults(results, sortBy as string, sortOrder as string);

      // Apply pagination
      const startIndex = parseInt(offset as string);
      const endIndex = startIndex + parseInt(limit as string);
      const paginatedResults = sortedResults.slice(startIndex, endIndex);

      res.json(paginatedResults);
    } catch (error) {
      console.error('Error performing search:', error);
      res.status(500).json({ error: 'Failed to perform search' });
    }
  }

  /**
   * Get popular search terms
   */
  async getPopularSearches(req: Request, res: Response): Promise<void> {
    try {
      // In a real implementation, this would come from analytics/usage data
      const popularSearches = [
        'Mumbai attractions',
        'Pune food',
        'Ganpati festival',
        'Vada pav recipe',
        'Marathi greetings',
        'Nashik temples',
        'Maharashtra culture',
        'Street food Mumbai',
        'Kolhapur cuisine',
        'Aurangabad caves'
      ];

      res.json(popularSearches);
    } catch (error) {
      console.error('Error getting popular searches:', error);
      res.status(500).json({ error: 'Failed to get popular searches' });
    }
  }

  private async searchCities(query: string, filters: SearchFilters): Promise<SearchResult[]> {
    const cities = await this.cityRepository.searchCities(query, {
      tier: filters.cityTier,
      limit: 10
    });

    return cities.map(city => ({
      id: `city-${city.name}`,
      title: city.name,
      category: 'city' as const,
      description: `Tier ${city.tier} city with population of ${city.population.toLocaleString()}. Economic sectors: ${city.economicProfile.join(', ')}.`,
      url: `/cities/${city.name.toLowerCase()}`,
      relevanceScore: this.calculateRelevance(city.name, query)
    }));
  }

  private async searchCultural(query: string, filters: SearchFilters): Promise<SearchResult[]> {
    const content = await this.culturalRepository.searchContent(query, {
      type: filters.culturalType,
      limit: 10
    });

    return content.map(item => ({
      id: `cultural-${item._id}`,
      title: item.title,
      category: 'cultural' as const,
      description: `${item.type.charAt(0).toUpperCase() + item.type.slice(1)} from ${item.region}. ${item.description.substring(0, 150)}...`,
      url: `/culture/${item.type}/${item._id}`,
      relevanceScore: this.calculateRelevance(item.title + ' ' + item.description, query)
    }));
  }

  private async searchFood(query: string, filters: SearchFilters): Promise<SearchResult[]> {
    const foods = await this.foodRepository.searchFood(query, {
      category: filters.foodCategory,
      dietaryTags: filters.dietaryType,
      mealTime: filters.mealTime,
      spiceLevel: filters.spiceLevel,
      priceRange: filters.priceMin && filters.priceMax ? {
        min: filters.priceMin,
        max: filters.priceMax
      } : undefined
    }, { limit: 10 });

    return foods.map(food => ({
      id: `food-${food.name}`,
      title: food.name,
      category: 'food' as const,
      description: `${food.category} food from Maharashtra. ${food.culturalStory.substring(0, 150)}...`,
      url: `/food/${food.name.toLowerCase().replace(/\s+/g, '-')}`,
      relevanceScore: this.calculateRelevance(food.name + ' ' + food.culturalStory, query)
    }));
  }

  private async searchTranslations(query: string, filters: SearchFilters): Promise<SearchResult[]> {
    const phrases = await this.phraseRepository.searchPhrases(query, { limit: 5 });

    return phrases.map(phrase => ({
      id: `translation-${phrase._id}`,
      title: phrase.englishPhrase,
      category: 'translation' as const,
      description: `Marathi: ${phrase.marathiTranslation} | Hindi: ${phrase.hindiTranslation} (${phrase.category})`,
      url: `/translate?q=${encodeURIComponent(phrase.englishPhrase)}`,
      relevanceScore: this.calculateRelevance(phrase.englishPhrase + ' ' + phrase.marathiTranslation, query)
    }));
  }

  private parseFilters(query: any): SearchFilters {
    const filters: SearchFilters = {};

    if (query.categories) {
      filters.categories = query.categories.split(',');
    }
    if (query.cityTier) {
      filters.cityTier = query.cityTier.split(',').map((t: string) => parseInt(t));
    }
    if (query.culturalType) {
      filters.culturalType = query.culturalType.split(',');
    }
    if (query.foodCategory) {
      filters.foodCategory = query.foodCategory.split(',');
    }
    if (query.dietaryType) {
      filters.dietaryType = query.dietaryType.split(',');
    }
    if (query.mealTime) {
      filters.mealTime = query.mealTime.split(',');
    }
    if (query.spiceLevel) {
      filters.spiceLevel = query.spiceLevel.split(',');
    }
    if (query.priceMin) {
      filters.priceMin = parseInt(query.priceMin);
    }
    if (query.priceMax) {
      filters.priceMax = parseInt(query.priceMax);
    }
    if (query.location) {
      filters.location = query.location;
    }

    return filters;
  }

  private calculateRelevance(text: string, query: string): number {
    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();
    
    // Exact match gets highest score
    if (lowerText === lowerQuery) return 1.0;
    
    // Starts with query gets high score
    if (lowerText.startsWith(lowerQuery)) return 0.9;
    
    // Contains query gets medium score
    if (lowerText.includes(lowerQuery)) return 0.7;
    
    // Word boundary matches get good score
    const words = lowerQuery.split(' ');
    let wordMatches = 0;
    words.forEach(word => {
      if (lowerText.includes(word)) wordMatches++;
    });
    
    if (wordMatches > 0) {
      return 0.5 + (wordMatches / words.length) * 0.2;
    }
    
    return 0.1;
  }

  private sortResults(results: SearchResult[], sortBy: string, sortOrder: string): SearchResult[] {
    return results.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'relevance':
          comparison = a.relevanceScore - b.relevanceScore;
          break;
        case 'name':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'category':
          comparison = a.category.localeCompare(b.category);
          break;
        default:
          comparison = a.relevanceScore - b.relevanceScore;
      }
      
      return sortOrder === 'desc' ? -comparison : comparison;
    });
  }
}

export const searchController = new SearchController();