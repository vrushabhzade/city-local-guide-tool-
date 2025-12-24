import { SearchSuggestion, SearchResult } from '../components/common/SearchBar';
import { CityTier } from '../types';

export interface SearchFilters {
  categories?: Array<'city' | 'cultural' | 'food' | 'translation' | 'traffic'>;
  cityTier?: CityTier[];
  culturalType?: Array<'tradition' | 'festival' | 'etiquette' | 'religious'>;
  foodCategory?: Array<'breakfast' | 'snack' | 'lunch' | 'dinner' | 'dessert' | 'beverage' | 'festival' | 'regional'>;
  dietaryType?: Array<'vegetarian' | 'vegan' | 'non-vegetarian' | 'jain' | 'gluten-free'>;
  mealTime?: Array<'morning' | 'afternoon' | 'evening' | 'night' | 'anytime'>;
  spiceLevel?: Array<'mild' | 'medium' | 'spicy' | 'very-spicy'>;
  priceRange?: {
    min: number;
    max: number;
  };
  location?: string;
}

export interface SearchOptions {
  limit?: number;
  offset?: number;
  sortBy?: 'relevance' | 'name' | 'popularity' | 'date';
  sortOrder?: 'asc' | 'desc';
}

class SearchService {
  private baseUrl: string;
  private suggestionCache: Map<string, SearchSuggestion[]> = new Map();
  private resultCache: Map<string, SearchResult[]> = new Map();
  private cacheTimeout = 5 * 60 * 1000; // 5 minutes

  constructor() {
    this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
  }

  /**
   * Get search suggestions based on user input
   */
  async getSuggestions(query: string, limit: number = 8): Promise<SearchSuggestion[]> {
    if (!query.trim()) return [];

    const cacheKey = `suggestions:${query.toLowerCase()}:${limit}`;
    
    // Check cache first
    if (this.suggestionCache.has(cacheKey)) {
      return this.suggestionCache.get(cacheKey)!;
    }

    try {
      const response = await fetch(
        `${this.baseUrl}/search/suggestions?q=${encodeURIComponent(query)}&limit=${limit}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const suggestions: SearchSuggestion[] = await response.json();
      
      // Cache the results
      this.suggestionCache.set(cacheKey, suggestions);
      setTimeout(() => this.suggestionCache.delete(cacheKey), this.cacheTimeout);
      
      return suggestions;
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      return this.getFallbackSuggestions(query);
    }
  }

  /**
   * Perform a comprehensive search across all categories
   */
  async search(
    query: string, 
    filters: SearchFilters = {}, 
    options: SearchOptions = {}
  ): Promise<SearchResult[]> {
    if (!query.trim()) return [];

    const cacheKey = `search:${query.toLowerCase()}:${JSON.stringify(filters)}:${JSON.stringify(options)}`;
    
    // Check cache first
    if (this.resultCache.has(cacheKey)) {
      return this.resultCache.get(cacheKey)!;
    }

    try {
      const searchParams = new URLSearchParams({
        q: query,
        ...this.serializeFilters(filters),
        ...this.serializeOptions(options)
      });

      const response = await fetch(`${this.baseUrl}/search?${searchParams}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const results: SearchResult[] = await response.json();
      
      // Cache the results
      this.resultCache.set(cacheKey, results);
      setTimeout(() => this.resultCache.delete(cacheKey), this.cacheTimeout);
      
      return results;
    } catch (error) {
      console.error('Error performing search:', error);
      return [];
    }
  }

  /**
   * Search specifically in cities
   */
  async searchCities(query: string, tierFilter?: CityTier[]): Promise<SearchResult[]> {
    const filters: SearchFilters = {
      categories: ['city'],
      ...(tierFilter && { cityTier: tierFilter })
    };
    
    return this.search(query, filters);
  }

  /**
   * Search specifically in cultural content
   */
  async searchCultural(
    query: string, 
    typeFilter?: Array<'tradition' | 'festival' | 'etiquette' | 'religious'>
  ): Promise<SearchResult[]> {
    const filters: SearchFilters = {
      categories: ['cultural'],
      ...(typeFilter && { culturalType: typeFilter })
    };
    
    return this.search(query, filters);
  }

  /**
   * Search specifically in food content
   */
  async searchFood(
    query: string,
    foodFilters?: {
      category?: Array<'breakfast' | 'snack' | 'lunch' | 'dinner' | 'dessert' | 'beverage' | 'festival' | 'regional'>;
      dietaryType?: Array<'vegetarian' | 'vegan' | 'non-vegetarian' | 'jain' | 'gluten-free'>;
      mealTime?: Array<'morning' | 'afternoon' | 'evening' | 'night' | 'anytime'>;
      spiceLevel?: Array<'mild' | 'medium' | 'spicy' | 'very-spicy'>;
      priceRange?: { min: number; max: number };
    }
  ): Promise<SearchResult[]> {
    const filters: SearchFilters = {
      categories: ['food'],
      ...foodFilters
    };
    
    return this.search(query, filters);
  }

  /**
   * Get popular search terms
   */
  async getPopularSearches(): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/search/popular`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching popular searches:', error);
      return this.getFallbackPopularSearches();
    }
  }

  /**
   * Clear search cache
   */
  clearCache(): void {
    this.suggestionCache.clear();
    this.resultCache.clear();
  }

  /**
   * Fallback suggestions when API is unavailable
   */
  private getFallbackSuggestions(query: string): SearchSuggestion[] {
    const fallbackData = [
      // Cities
      { id: 'mumbai', text: 'Mumbai', category: 'city' as const, description: 'Financial capital of India' },
      { id: 'pune', text: 'Pune', category: 'city' as const, description: 'Cultural capital of Maharashtra' },
      { id: 'nashik', text: 'Nashik', category: 'city' as const, description: 'Wine capital and pilgrimage center' },
      { id: 'aurangabad', text: 'Aurangabad', category: 'city' as const, description: 'Gateway to Ajanta and Ellora caves' },
      
      // Cultural
      { id: 'ganpati', text: 'Ganpati Festival', category: 'cultural' as const, description: 'Major Hindu festival in Maharashtra' },
      { id: 'navratri', text: 'Navratri', category: 'cultural' as const, description: 'Nine-day festival celebrating Goddess Durga' },
      { id: 'gudi-padwa', text: 'Gudi Padwa', category: 'cultural' as const, description: 'Marathi New Year celebration' },
      
      // Food
      { id: 'vada-pav', text: 'Vada Pav', category: 'food' as const, description: 'Mumbai\'s famous street food' },
      { id: 'bhel-puri', text: 'Bhel Puri', category: 'food' as const, description: 'Popular chaat snack' },
      { id: 'misal-pav', text: 'Misal Pav', category: 'food' as const, description: 'Spicy curry with bread' },
      
      // Translation
      { id: 'namaste', text: 'Namaste', category: 'translation' as const, description: 'Traditional greeting' },
      { id: 'dhanyawad', text: 'Dhanyawad', category: 'translation' as const, description: 'Thank you in Marathi' },
    ];

    const lowerQuery = query.toLowerCase();
    return fallbackData
      .filter(item => 
        item.text.toLowerCase().includes(lowerQuery) ||
        item.description.toLowerCase().includes(lowerQuery)
      )
      .slice(0, 8);
  }

  /**
   * Fallback popular searches
   */
  private getFallbackPopularSearches(): string[] {
    return [
      'Mumbai attractions',
      'Pune food',
      'Ganpati festival',
      'Vada pav recipe',
      'Marathi greetings',
      'Nashik temples',
      'Maharashtra culture',
      'Street food Mumbai'
    ];
  }

  /**
   * Serialize filters for URL parameters
   */
  private serializeFilters(filters: SearchFilters): Record<string, string> {
    const params: Record<string, string> = {};
    
    if (filters.categories) {
      params.categories = filters.categories.join(',');
    }
    if (filters.cityTier) {
      params.cityTier = filters.cityTier.join(',');
    }
    if (filters.culturalType) {
      params.culturalType = filters.culturalType.join(',');
    }
    if (filters.foodCategory) {
      params.foodCategory = filters.foodCategory.join(',');
    }
    if (filters.dietaryType) {
      params.dietaryType = filters.dietaryType.join(',');
    }
    if (filters.mealTime) {
      params.mealTime = filters.mealTime.join(',');
    }
    if (filters.spiceLevel) {
      params.spiceLevel = filters.spiceLevel.join(',');
    }
    if (filters.priceRange) {
      params.priceMin = filters.priceRange.min.toString();
      params.priceMax = filters.priceRange.max.toString();
    }
    if (filters.location) {
      params.location = filters.location;
    }
    
    return params;
  }

  /**
   * Serialize options for URL parameters
   */
  private serializeOptions(options: SearchOptions): Record<string, string> {
    const params: Record<string, string> = {};
    
    if (options.limit) {
      params.limit = options.limit.toString();
    }
    if (options.offset) {
      params.offset = options.offset.toString();
    }
    if (options.sortBy) {
      params.sortBy = options.sortBy;
    }
    if (options.sortOrder) {
      params.sortOrder = options.sortOrder;
    }
    
    return params;
  }
}

export const searchService = new SearchService();
export default searchService;