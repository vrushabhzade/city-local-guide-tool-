import { getCacheService, CacheService } from './CacheService';

export interface TranslationCacheEntry {
  originalText: string;
  translatedText: string;
  language: 'marathi' | 'hindi' | 'english';
  pronunciation?: string;
  context?: string;
  toneVariations?: any[];
  category?: string;
  timestamp: number;
}

export class TranslationCache {
  private cache: CacheService;
  private readonly prefix = 'translation';
  private readonly ttl = 86400; // 24 hours for translations

  constructor() {
    this.cache = getCacheService();
  }

  /**
   * Generate translation cache key
   */
  private generateTranslationKey(text: string, fromLang: string, toLang: string, context?: string): string {
    const contextSuffix = context ? `:${context}` : '';
    return `${fromLang}:${toLang}:${Buffer.from(text.toLowerCase()).toString('base64')}${contextSuffix}`;
  }

  /**
   * Cache translation result
   */
  async setTranslation(
    originalText: string,
    translatedText: string,
    fromLang: string,
    toLang: string,
    additionalData: Partial<TranslationCacheEntry> = {}
  ): Promise<void> {
    const key = this.generateTranslationKey(originalText, fromLang, toLang, additionalData.context);
    
    const cacheEntry: TranslationCacheEntry = {
      originalText,
      translatedText,
      language: toLang as 'marathi' | 'hindi' | 'english',
      timestamp: Date.now(),
      ...additionalData
    };

    await this.cache.set(key, cacheEntry, { prefix: this.prefix, ttl: this.ttl });
  }

  /**
   * Get cached translation
   */
  async getTranslation(
    text: string,
    fromLang: string,
    toLang: string,
    context?: string
  ): Promise<TranslationCacheEntry | null> {
    const key = this.generateTranslationKey(text, fromLang, toLang, context);
    return await this.cache.get<TranslationCacheEntry>(key, this.prefix);
  }

  /**
   * Cache phrase category results
   */
  async setPhraseCategory(category: string, phrases: any[]): Promise<void> {
    const key = `category:${category.toLowerCase()}`;
    await this.cache.set(key, phrases, { prefix: this.prefix, ttl: this.ttl });
  }

  /**
   * Get cached phrase category
   */
  async getPhraseCategory(category: string): Promise<any[] | null> {
    const key = `category:${category.toLowerCase()}`;
    return await this.cache.get(key, this.prefix);
  }

  /**
   * Cache pronunciation guide
   */
  async setPronunciation(text: string, language: string, pronunciation: string): Promise<void> {
    const key = `pronunciation:${language}:${Buffer.from(text.toLowerCase()).toString('base64')}`;
    const data = { text, language, pronunciation, timestamp: Date.now() };
    await this.cache.set(key, data, { prefix: this.prefix, ttl: this.ttl });
  }

  /**
   * Get cached pronunciation
   */
  async getPronunciation(text: string, language: string): Promise<any | null> {
    const key = `pronunciation:${language}:${Buffer.from(text.toLowerCase()).toString('base64')}`;
    return await this.cache.get(key, this.prefix);
  }

  /**
   * Cache popular phrases
   */
  async setPopularPhrases(phrases: any[]): Promise<void> {
    const key = 'popular';
    await this.cache.set(key, phrases, { prefix: this.prefix, ttl: this.ttl });
  }

  /**
   * Get cached popular phrases
   */
  async getPopularPhrases(): Promise<any[] | null> {
    const key = 'popular';
    return await this.cache.get(key, this.prefix);
  }

  /**
   * Cache translation statistics
   */
  async setTranslationStats(stats: any): Promise<void> {
    const key = 'stats';
    await this.cache.set(key, stats, { prefix: this.prefix, ttl: 3600 }); // 1 hour for stats
  }

  /**
   * Get cached translation statistics
   */
  async getTranslationStats(): Promise<any | null> {
    const key = 'stats';
    return await this.cache.get(key, this.prefix);
  }

  /**
   * Batch cache multiple translations
   */
  async setMultipleTranslations(translations: Array<{
    originalText: string;
    translatedText: string;
    fromLang: string;
    toLang: string;
    additionalData?: Partial<TranslationCacheEntry>;
  }>): Promise<void> {
    const items = translations.map(t => ({
      key: this.generateTranslationKey(t.originalText, t.fromLang, t.toLang, t.additionalData?.context),
      value: {
        originalText: t.originalText,
        translatedText: t.translatedText,
        language: t.toLang as 'marathi' | 'hindi' | 'english',
        timestamp: Date.now(),
        ...t.additionalData
      } as TranslationCacheEntry,
      ttl: this.ttl
    }));

    await this.cache.setMultiple(items, this.prefix);
  }

  /**
   * Clear translation cache for a specific language pair
   */
  async clearLanguagePairCache(fromLang: string, toLang: string): Promise<void> {
    await this.cache.clearByPrefix(`${this.prefix}:${fromLang}:${toLang}`);
  }

  /**
   * Clear all translation cache
   */
  async clearAllTranslationCache(): Promise<void> {
    await this.cache.clearByPrefix(this.prefix);
  }
}

// Singleton instance
let translationCacheInstance: TranslationCache | null = null;

export const getTranslationCache = (): TranslationCache => {
  if (!translationCacheInstance) {
    translationCacheInstance = new TranslationCache();
  }
  return translationCacheInstance;
};