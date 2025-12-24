import { 
  classifyError, 
  createRetryFunction, 
  logError, 
  isOnline,
  AppError,
  ErrorTypes 
} from '../utils/errorHandling';

export interface ApiConfig {
  baseURL: string;
  timeout: number;
  retries: number;
  retryDelay: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  code?: string;
}

class ApiService {
  private config: ApiConfig;
  private abortControllers: Map<string, AbortController> = new Map();

  constructor(config: Partial<ApiConfig> = {}) {
    this.config = {
      baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api',
      timeout: 10000,
      retries: 3,
      retryDelay: 1000,
      ...config
    };
  }

  /**
   * Create request with timeout and abort controller
   */
  private createRequest(url: string, options: RequestInit = {}, requestId?: string): Promise<Response> {
    // Create abort controller for this request
    const controller = new AbortController();
    if (requestId) {
      this.abortControllers.set(requestId, controller);
    }

    // Set up timeout
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, this.config.timeout);

    // Merge options with defaults
    const requestOptions: RequestInit = {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    };

    return fetch(url, requestOptions)
      .finally(() => {
        clearTimeout(timeoutId);
        if (requestId) {
          this.abortControllers.delete(requestId);
        }
      });
  }

  /**
   * Handle API response and errors
   */
  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      let errorData: any;
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: 'Network error occurred' };
      }

      throw new AppError(
        errorData.message || `HTTP ${response.status}`,
        errorData.code,
        response.status,
        response.status >= 500 || response.status === 429
      );
    }

    try {
      const data = await response.json();
      return data.data || data;
    } catch (error) {
      throw new AppError('Invalid response format', 'INVALID_RESPONSE');
    }
  }

  /**
   * Make API request with error handling and retries
   */
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {},
    requestId?: string
  ): Promise<T> {
    // Check online status
    if (!isOnline()) {
      throw new AppError(
        'You appear to be offline',
        ErrorTypes.OFFLINE,
        0,
        true
      );
    }

    const url = `${this.config.baseURL}${endpoint}`;
    
    const requestFunction = async () => {
      const response = await this.createRequest(url, options, requestId);
      return this.handleResponse<T>(response);
    };

    try {
      const retryFunction = createRetryFunction(
        requestFunction,
        this.config.retries,
        this.config.retryDelay
      );
      
      return await retryFunction();
    } catch (error: any) {
      // Log error for debugging
      logError(error, `API Request: ${endpoint}`);
      
      // Classify and re-throw with user-friendly message
      const { type, message, isRetryable } = classifyError(error);
      throw new AppError(message, type, error.statusCode, isRetryable);
    }
  }

  /**
   * GET request
   */
  async get<T>(endpoint: string, params?: Record<string, any>, requestId?: string): Promise<T> {
    const url = new URL(endpoint, this.config.baseURL);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }

    return this.makeRequest<T>(url.pathname + url.search, {
      method: 'GET'
    }, requestId);
  }

  /**
   * POST request
   */
  async post<T>(endpoint: string, data?: any, requestId?: string): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined
    }, requestId);
  }

  /**
   * PUT request
   */
  async put<T>(endpoint: string, data?: any, requestId?: string): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined
    }, requestId);
  }

  /**
   * DELETE request
   */
  async delete<T>(endpoint: string, requestId?: string): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'DELETE'
    }, requestId);
  }

  /**
   * Cancel specific request
   */
  cancelRequest(requestId: string): void {
    const controller = this.abortControllers.get(requestId);
    if (controller) {
      controller.abort();
      this.abortControllers.delete(requestId);
    }
  }

  /**
   * Cancel all pending requests
   */
  cancelAllRequests(): void {
    this.abortControllers.forEach(controller => controller.abort());
    this.abortControllers.clear();
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.get('/health');
  }

  /**
   * Get fallback data when main service is unavailable
   */
  async getFallbackData(type: 'cities' | 'cultural' | 'translations' | 'food'): Promise<any> {
    try {
      return await this.get(`/fallback/${type}`);
    } catch (error) {
      // Return minimal fallback data if even fallback endpoint fails
      return this.getMinimalFallbackData(type);
    }
  }

  /**
   * Minimal fallback data for offline scenarios
   */
  private getMinimalFallbackData(type: string): any {
    const fallbackData = {
      cities: [
        { name: 'Mumbai', tier: 1, population: 12442373 },
        { name: 'Pune', tier: 1, population: 3124458 },
        { name: 'Nashik', tier: 2, population: 1486973 }
      ],
      cultural: [
        {
          region: 'Maharashtra',
          traditions: [{ name: 'Namaste', description: 'Traditional greeting' }]
        }
      ],
      translations: [
        { english: 'Hello', marathi: 'नमस्कार', hindi: 'नमस्ते' },
        { english: 'Thank you', marathi: 'धन्यवाद', hindi: 'धन्यवाद' }
      ],
      food: [
        { name: 'Vada Pav', description: 'Mumbai\'s iconic street food' },
        { name: 'Misal Pav', description: 'Spicy sprouted curry with bread' }
      ]
    };

    return fallbackData[type as keyof typeof fallbackData] || [];
  }
}

// Create singleton instance
export const apiService = new ApiService();

// Specific API methods for the Maharashtra app
export const maharashtraApi = {
  // City APIs
  cities: {
    search: (query: string, filters?: any) => 
      apiService.get('/cities/search', { q: query, ...filters }, 'city-search'),
    
    getDetails: (cityName: string) => 
      apiService.get(`/cities/${encodeURIComponent(cityName)}`, {}, `city-${cityName}`),
    
    getAttractions: (cityName: string, options?: any) => 
      apiService.get(`/cities/${encodeURIComponent(cityName)}/attractions`, options, `attractions-${cityName}`),
    
    getDistance: (cityName: string, lat: number, lng: number) => 
      apiService.get(`/cities/${encodeURIComponent(cityName)}/distance`, { lat, lng }, `distance-${cityName}`)
  },

  // Cultural APIs
  culture: {
    getContent: (region: string, options?: any) => 
      apiService.get(`/culture/${encodeURIComponent(region)}`, options, `culture-${region}`),
    
    getFestivals: (region: string, options?: any) => 
      apiService.get(`/festivals/${encodeURIComponent(region)}`, options, `festivals-${region}`),
    
    getEtiquette: (context: string, options?: any) => 
      apiService.get(`/etiquette/${encodeURIComponent(context)}`, options, `etiquette-${context}`),
    
    search: (query: string, filters?: any) => 
      apiService.get('/culture/search', { q: query, ...filters }, 'culture-search')
  },

  // Translation APIs
  translation: {
    translate: (text: string, sourceLanguage: string, targetLanguage: string) => 
      apiService.post('/translate', { text, sourceLanguage, targetLanguage }, 'translate'),
    
    getPhrases: (category?: string) => 
      apiService.get('/translate/phrases', category ? { category } : {}, `phrases-${category || 'all'}`),
    
    getPronunciation: (text: string, language: string) => 
      apiService.get('/translate/pronunciation', { text, language }, 'pronunciation')
  },

  // Traffic APIs
  traffic: {
    planRoute: (origin: any, destination: any, options?: any) => 
      apiService.post('/routes', { origin, destination, ...options }, 'route-plan'),
    
    getTrafficInfo: (routeId: string) => 
      apiService.get(`/routes/${routeId}/traffic`, {}, `traffic-${routeId}`),
    
    getSafetyInfo: (routeId: string) => 
      apiService.get(`/routes/${routeId}/safety`, {}, `safety-${routeId}`)
  },

  // Food APIs
  food: {
    search: (query: string, filters?: any) => 
      apiService.get('/food/search', { q: query, ...filters }, 'food-search'),
    
    getByRegion: (region: string, options?: any) => 
      apiService.get(`/food/${encodeURIComponent(region)}`, options, `food-${region}`),
    
    getVendors: (foodId: string) => 
      apiService.get(`/food/${foodId}/vendors`, {}, `vendors-${foodId}`)
  },

  // Search APIs
  search: {
    global: (query: string, filters?: any) => 
      apiService.get('/search', { q: query, ...filters }, 'global-search')
  }
};

export default apiService;