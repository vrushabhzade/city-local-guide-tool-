import { TranslationModel, TranslationDocument } from '../../models/Translation';
import { 
  PhraseCategory, 
  FormalityLevel, 
  Language,
  TranslationEntry 
} from '../../../../shared/src/types/Translation';

export interface PhraseSearchOptions {
  category?: PhraseCategory;
  formalityLevel?: FormalityLevel;
  language?: Language;
  culturalSensitivity?: 'low' | 'medium' | 'high';
  tags?: string[];
  usageFrequency?: { min?: number; max?: number };
  limit?: number;
  sortBy?: 'frequency' | 'alphabetical' | 'relevance';
}

export interface PhraseStats {
  totalPhrases: number;
  byCategory: Record<PhraseCategory, number>;
  byFormality: Record<FormalityLevel, number>;
  bySensitivity: Record<string, number>;
  mostPopular: TranslationDocument[];
  recentlyAdded: TranslationDocument[];
}

export class PhraseRepository {
  /**
   * Get phrases by category with optional filtering
   */
  async getPhrasesByCategory(
    category: PhraseCategory, 
    options: Omit<PhraseSearchOptions, 'category'> = {}
  ): Promise<TranslationDocument[]> {
    const query: any = { category };
    
    // Apply additional filters
    this.applyFilters(query, options);
    
    // Build sort criteria
    const sort = this.buildSortCriteria(options.sortBy || 'frequency');
    
    return await TranslationModel.find(query)
      .sort(sort)
      .limit(options.limit || 50)
      .exec();
  }

  /**
   * Get phrases for market interactions
   */
  async getMarketPhrases(formalityLevel?: FormalityLevel): Promise<TranslationDocument[]> {
    const query: any = { category: 'market' };
    
    if (formalityLevel) {
      query.formalityLevel = formalityLevel;
    }
    
    return await TranslationModel.find(query)
      .sort({ usageFrequency: -1 })
      .exec();
  }

  /**
   * Get phrases for food ordering and dining
   */
  async getFoodPhrases(options: {
    formalityLevel?: FormalityLevel;
    includeAllergies?: boolean;
    includeDietary?: boolean;
  } = {}): Promise<TranslationDocument[]> {
    const query: any = { category: 'food' };
    
    if (options.formalityLevel) {
      query.formalityLevel = options.formalityLevel;
    }
    
    // Build tags filter for dietary and allergy information
    const tags: string[] = [];
    if (options.includeAllergies) {
      tags.push('allergy', 'dietary-restriction');
    }
    if (options.includeDietary) {
      tags.push('vegetarian', 'vegan', 'jain', 'halal');
    }
    
    if (tags.length > 0) {
      query.tags = { $in: tags };
    }
    
    return await TranslationModel.find(query)
      .sort({ usageFrequency: -1 })
      .exec();
  }

  /**
   * Get phrases for transportation
   */
  async getTransportPhrases(transportType?: string): Promise<TranslationDocument[]> {
    const query: any = { category: 'transport' };
    
    if (transportType) {
      query.tags = transportType.toLowerCase();
    }
    
    return await TranslationModel.find(query)
      .sort({ usageFrequency: -1 })
      .exec();
  }

  /**
   * Get phrases for social interactions
   */
  async getSocialPhrases(options: {
    formalityLevel?: FormalityLevel;
    situation?: string;
    ageGroup?: 'elder' | 'peer' | 'younger';
  } = {}): Promise<TranslationDocument[]> {
    const query: any = { category: 'social' };
    
    if (options.formalityLevel) {
      query.formalityLevel = options.formalityLevel;
    }
    
    if (options.situation) {
      query.context = new RegExp(options.situation, 'i');
    }
    
    if (options.ageGroup) {
      query.tags = options.ageGroup;
    }
    
    return await TranslationModel.find(query)
      .sort({ usageFrequency: -1 })
      .exec();
  }

  /**
   * Search phrases with text query and options
   */
  async searchPhrases(query: string, options: { limit?: number } = {}): Promise<TranslationDocument[]> {
    const searchQuery: any = {
      $or: [
        { englishPhrase: { $regex: query, $options: 'i' } },
        { marathiTranslation: { $regex: query, $options: 'i' } },
        { hindiTranslation: { $regex: query, $options: 'i' } },
        { context: { $regex: query, $options: 'i' } }
      ]
    };

    return await TranslationModel.find(searchQuery)
      .limit(options.limit || 10)
      .sort({ usageFrequency: -1 });
  }

  /**
   * Get phrases by formality level
   */
  async getPhrasesByFormality(
    formalityLevel: FormalityLevel,
    category?: PhraseCategory
  ): Promise<TranslationDocument[]> {
    const query: any = { formalityLevel };
    
    if (category) {
      query.category = category;
    }
    
    return await TranslationModel.find(query)
      .sort({ usageFrequency: -1 })
      .exec();
  }

  /**
   * Get phrases by cultural sensitivity level
   */
  async getPhrasesBySensitivity(
    sensitivity: 'low' | 'medium' | 'high',
    category?: PhraseCategory
  ): Promise<TranslationDocument[]> {
    const query: any = { culturalSensitivity: sensitivity };
    
    if (category) {
      query.category = category;
    }
    
    return await TranslationModel.find(query)
      .sort({ category: 1, usageFrequency: -1 })
      .exec();
  }

  /**
   * Get phrases by tags
   */
  async getPhrasesByTags(
    tags: string[], 
    matchAll: boolean = false
  ): Promise<TranslationDocument[]> {
    const query: any = {
      tags: matchAll ? { $all: tags } : { $in: tags }
    };
    
    return await TranslationModel.find(query)
      .sort({ usageFrequency: -1 })
      .exec();
  }

  /**
   * Get popular phrases across all categories
   */
  async getPopularPhrases(limit: number = 20): Promise<TranslationDocument[]> {
    return await TranslationModel.find()
      .sort({ usageFrequency: -1 })
      .limit(limit)
      .exec();
  }

  /**
   * Get phrases for emergency situations
   */
  async getEmergencyPhrases(): Promise<TranslationDocument[]> {
    return await TranslationModel.find({ category: 'emergency' })
      .sort({ usageFrequency: -1 })
      .exec();
  }

  /**
   * Get phrases for directions and navigation
   */
  async getDirectionPhrases(): Promise<TranslationDocument[]> {
    return await TranslationModel.find({ category: 'directions' })
      .sort({ usageFrequency: -1 })
      .exec();
  }

  /**
   * Get phrases for accommodation
   */
  async getAccommodationPhrases(): Promise<TranslationDocument[]> {
    return await TranslationModel.find({ category: 'accommodation' })
      .sort({ usageFrequency: -1 })
      .exec();
  }

  /**
   * Get phrases for shopping
   */
  async getShoppingPhrases(): Promise<TranslationDocument[]> {
    return await TranslationModel.find({ category: 'shopping' })
      .sort({ usageFrequency: -1 })
      .exec();
  }

  /**
   * Get cultural phrases and expressions
   */
  async getCulturalPhrases(): Promise<TranslationDocument[]> {
    return await TranslationModel.find({ category: 'cultural' })
      .sort({ culturalSensitivity: -1, usageFrequency: -1 })
      .exec();
  }

  /**
   * Get greeting phrases with time-based filtering
   */
  async getGreetingPhrases(timeOfDay?: 'morning' | 'afternoon' | 'evening'): Promise<TranslationDocument[]> {
    const query: any = { category: 'greeting' };
    
    if (timeOfDay) {
      query.tags = timeOfDay;
    }
    
    return await TranslationModel.find(query)
      .sort({ usageFrequency: -1 })
      .exec();
  }

  /**
   * Get phrases by region
   */
  async getPhrasesByRegion(region: string): Promise<TranslationDocument[]> {
    return await TranslationModel.find({
      'regionalVariations.region': new RegExp(region, 'i')
    })
    .sort({ usageFrequency: -1 })
    .exec();
  }

  /**
   * Get phrase statistics
   */
  async getPhraseStats(): Promise<PhraseStats> {
    const totalPhrases = await TranslationModel.countDocuments();
    
    // Get counts by category
    const categoryStats = await TranslationModel.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    
    // Get counts by formality
    const formalityStats = await TranslationModel.aggregate([
      { $group: { _id: '$formalityLevel', count: { $sum: 1 } } }
    ]);
    
    // Get counts by sensitivity
    const sensitivityStats = await TranslationModel.aggregate([
      { $group: { _id: '$culturalSensitivity', count: { $sum: 1 } } }
    ]);
    
    // Get most popular phrases
    const mostPopular = await this.getPopularPhrases(10);
    
    // Get recently added phrases
    const recentlyAdded = await TranslationModel.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .exec();
    
    // Convert aggregation results to objects
    const byCategory = {} as Record<PhraseCategory, number>;
    categoryStats.forEach(stat => {
      byCategory[stat._id as PhraseCategory] = stat.count;
    });
    
    const byFormality = {} as Record<FormalityLevel, number>;
    formalityStats.forEach(stat => {
      byFormality[stat._id as FormalityLevel] = stat.count;
    });
    
    const bySensitivity = {} as Record<string, number>;
    sensitivityStats.forEach(stat => {
      bySensitivity[stat._id] = stat.count;
    });
    
    return {
      totalPhrases,
      byCategory,
      byFormality,
      bySensitivity,
      mostPopular,
      recentlyAdded
    };
  }

  /**
   * Add a new phrase to the repository
   */
  async addPhrase(phraseData: Omit<TranslationEntry, '_id' | 'createdAt' | 'updatedAt'>): Promise<TranslationDocument> {
    const phrase = new TranslationModel(phraseData);
    return await phrase.save();
  }

  /**
   * Update an existing phrase
   */
  async updatePhrase(
    phraseId: string, 
    updates: Partial<TranslationEntry>
  ): Promise<TranslationDocument | null> {
    return await TranslationModel.findByIdAndUpdate(
      phraseId, 
      updates, 
      { new: true, runValidators: true }
    ).exec();
  }

  /**
   * Delete a phrase
   */
  async deletePhrase(phraseId: string): Promise<boolean> {
    const result = await TranslationModel.findByIdAndDelete(phraseId).exec();
    return result !== null;
  }

  /**
   * Increment usage frequency for a phrase
   */
  async incrementUsage(phraseId: string): Promise<TranslationDocument | null> {
    const phrase = await TranslationModel.findById(phraseId).exec();
    if (phrase) {
      if (phrase.usageFrequency < 10) {
        phrase.usageFrequency += 0.1;
      }
      return await phrase.save();
    }
    return null;
  }

  /**
   * Add a tag to a phrase
   */
  async addTag(phraseId: string, tag: string): Promise<TranslationDocument | null> {
    const phrase = await TranslationModel.findById(phraseId).exec();
    if (phrase) {
      if (!phrase.tags.includes(tag)) {
        phrase.tags.push(tag);
      }
      return await phrase.save();
    }
    return null;
  }

  /**
   * Add regional variation to a phrase
   */
  async addRegionalVariation(
    phraseId: string, 
    variation: { region: string; variation: string; pronunciation: string; usage: string }
  ): Promise<TranslationDocument | null> {
    const phrase = await TranslationModel.findById(phraseId).exec();
    if (phrase) {
      phrase.regionalVariations.push(variation);
      return await phrase.save();
    }
    return null;
  }

  /**
   * Get phrases suitable for beginners
   */
  async getBeginnerPhrases(category?: PhraseCategory): Promise<TranslationDocument[]> {
    const query: any = {
      culturalSensitivity: { $in: ['low', 'medium'] },
      usageFrequency: { $gte: 7 } // High frequency phrases
    };
    
    if (category) {
      query.category = category;
    }
    
    return await TranslationModel.find(query)
      .sort({ usageFrequency: -1 })
      .limit(30)
      .exec();
  }

  /**
   * Get phrases for advanced learners
   */
  async getAdvancedPhrases(category?: PhraseCategory): Promise<TranslationDocument[]> {
    const query: any = {
      $or: [
        { culturalSensitivity: 'high' },
        { formalityLevel: 'formal' },
        { 'regionalVariations.0': { $exists: true } } // Has regional variations
      ]
    };
    
    if (category) {
      query.category = category;
    }
    
    return await TranslationModel.find(query)
      .sort({ culturalSensitivity: -1, usageFrequency: -1 })
      .exec();
  }

  /**
   * Get random phrases for practice
   */
  async getRandomPhrases(
    count: number = 5, 
    category?: PhraseCategory
  ): Promise<TranslationDocument[]> {
    const matchStage: any = {};
    
    if (category) {
      matchStage.category = category;
    }
    
    return await TranslationModel.aggregate([
      { $match: matchStage },
      { $sample: { size: count } }
    ]);
  }

  /**
   * Private helper methods
   */
  private applyFilters(query: any, options: PhraseSearchOptions): void {
    if (options.formalityLevel) {
      query.formalityLevel = options.formalityLevel;
    }
    
    if (options.culturalSensitivity) {
      query.culturalSensitivity = options.culturalSensitivity;
    }
    
    if (options.tags && options.tags.length > 0) {
      query.tags = { $in: options.tags };
    }
    
    if (options.usageFrequency) {
      const freqQuery: any = {};
      if (options.usageFrequency.min !== undefined) {
        freqQuery.$gte = options.usageFrequency.min;
      }
      if (options.usageFrequency.max !== undefined) {
        freqQuery.$lte = options.usageFrequency.max;
      }
      if (Object.keys(freqQuery).length > 0) {
        query.usageFrequency = freqQuery;
      }
    }
  }

  private buildSortCriteria(sortBy: string): any {
    switch (sortBy) {
      case 'frequency':
        return { usageFrequency: -1, createdAt: -1 };
      case 'alphabetical':
        return { englishPhrase: 1 };
      case 'relevance':
        return { culturalSensitivity: -1, usageFrequency: -1 };
      default:
        return { usageFrequency: -1 };
    }
  }
}