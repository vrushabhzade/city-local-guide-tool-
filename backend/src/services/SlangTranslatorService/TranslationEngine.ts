import { TranslationModel, TranslationDocument } from '../../models/Translation';
import { 
  Translation, 
  TranslationRequest, 
  TranslationResponse, 
  Language, 
  FormalityLevel,
  PhraseCategory,
  ToneVariation,
  TranslationContext,
  PronunciationGuide
} from '../../../../shared/src/types/Translation';
import { getTranslationCache } from '../CacheService';

export class TranslationEngine {
  private cache = getTranslationCache();

  /**
   * Translate text bidirectionally between English and local languages
   */
  async translate(request: TranslationRequest): Promise<TranslationResponse> {
    const { text, sourceLanguage, targetLanguage, category, formalityLevel, region } = request;

    // Check cache first
    const cacheKey = `${text}_${sourceLanguage}_${targetLanguage}_${category || ''}_${formalityLevel || ''}`;
    const cached = await this.cache.getTranslation(text, sourceLanguage, targetLanguage, cacheKey);
    
    if (cached) {
      // Convert cached entry to full response
      return this.buildResponseFromCache(cached, text);
    }

    // Find exact matches first
    const exactMatches = await this.findExactMatches(text, sourceLanguage);
    
    // Find partial matches if no exact matches
    const partialMatches = exactMatches.length === 0 
      ? await this.findPartialMatches(text, sourceLanguage)
      : [];

    // Combine and process matches
    const allMatches = [...exactMatches, ...partialMatches];
    
    // Filter by category and formality if specified
    const filteredMatches = this.filterMatches(allMatches, category, formalityLevel);

    // Convert to Translation objects
    const translations = await this.convertToTranslations(
      filteredMatches, 
      text, 
      sourceLanguage, 
      targetLanguage,
      region
    );

    // Generate suggestions for similar phrases
    const suggestions = await this.generateSuggestions(text, sourceLanguage, category);

    // Get cultural tips
    const culturalTips = this.generateCulturalTips(translations, targetLanguage);

    // Generate pronunciation guide
    const pronunciationGuide = this.generatePronunciationGuide(translations, targetLanguage);

    const response: TranslationResponse = {
      originalText: text,
      translations,
      suggestions,
      culturalTips,
      pronunciationGuide
    };

    // Cache the result if we have translations
    if (translations.length > 0) {
      await this.cache.setTranslation(
        text,
        translations[0].translatedText,
        sourceLanguage,
        targetLanguage,
        {
          pronunciation: translations[0].pronunciation,
          context: cacheKey,
          category: translations[0].category,
          toneVariations: translations[0].toneVariations
        }
      );
    }

    return response;
  }

  /**
   * Build a response from cached translation entry
   */
  private buildResponseFromCache(cached: any, originalText: string): TranslationResponse {
    const translation: Translation = {
      originalText,
      translatedText: cached.translatedText,
      language: cached.language,
      pronunciation: cached.pronunciation || '',
      context: {
        situation: cached.context || '',
        culturalSignificance: undefined,
        appropriatenessLevel: 'informal',
        genderConsiderations: undefined,
        ageConsiderations: undefined
      },
      toneVariations: cached.toneVariations || [],
      category: cached.category || 'general',
      regionalVariations: [],
      culturalNotes: [],
      usageExamples: []
    };

    return {
      originalText,
      translations: [translation],
      suggestions: [],
      culturalTips: [],
      pronunciationGuide: {
        phonetic: cached.pronunciation || '',
        stressPattern: '',
        commonMistakes: [],
        tips: []
      }
    };
  }

  /**
   * Find exact phrase matches in the database
   */
  private async findExactMatches(
    text: string, 
    sourceLanguage: Language
  ): Promise<TranslationDocument[]> {
    const searchField = this.getSearchField(sourceLanguage);
    const query = { [searchField]: new RegExp(`^${this.escapeRegex(text)}$`, 'i') };
    
    return await TranslationModel.find(query)
      .sort({ usageFrequency: -1 })
      .limit(10)
      .exec();
  }

  /**
   * Find partial matches using text search
   */
  private async findPartialMatches(
    text: string, 
    sourceLanguage: Language
  ): Promise<TranslationDocument[]> {
    // Use MongoDB text search for partial matches
    const results = await TranslationModel.find({
      $text: { $search: text }
    }, {
      score: { $meta: 'textScore' }
    }).sort({ score: { $meta: 'textScore' } });
    
    // Filter by source language field containing the text
    const searchField = this.getSearchField(sourceLanguage);
    return results.filter((doc: any) => {
      const fieldValue = doc[searchField as keyof TranslationDocument] as string;
      return fieldValue && fieldValue.toLowerCase().includes(text.toLowerCase());
    }).slice(0, 5);
  }

  /**
   * Filter matches by category and formality level
   */
  private filterMatches(
    matches: TranslationDocument[], 
    category?: PhraseCategory, 
    formalityLevel?: FormalityLevel
  ): TranslationDocument[] {
    let filtered = matches;

    if (category) {
      filtered = filtered.filter(match => match.category === category);
    }

    if (formalityLevel) {
      filtered = filtered.filter(match => match.formalityLevel === formalityLevel);
    }

    return filtered;
  }

  /**
   * Convert database documents to Translation objects
   */
  private async convertToTranslations(
    matches: TranslationDocument[], 
    originalText: string,
    sourceLanguage: Language, 
    targetLanguage: Language,
    region?: string
  ): Promise<Translation[]> {
    return matches.map(match => {
      const translatedText = this.getTranslatedText(match, targetLanguage);
      const pronunciation = this.getPronunciation(match, targetLanguage);
      
      // Generate tone variations
      const toneVariations = this.generateToneVariations(match, targetLanguage);
      
      // Filter regional variations if region specified
      const regionalVariations = region 
        ? match.regionalVariations.filter(rv => rv.region.toLowerCase() === region.toLowerCase())
        : match.regionalVariations;

      // Create translation context
      const context: TranslationContext = {
        situation: match.context,
        culturalSignificance: this.getCulturalSignificance(match),
        appropriatenessLevel: this.getAppropriatenessLevel(match.culturalSensitivity),
        genderConsiderations: this.getGenderConsiderations(match),
        ageConsiderations: this.getAgeConsiderations(match)
      };

      return {
        originalText,
        translatedText,
        language: targetLanguage,
        pronunciation,
        context,
        toneVariations,
        category: match.category,
        regionalVariations,
        culturalNotes: this.generateCulturalNotes(match),
        usageExamples: this.generateUsageExamples(match)
      };
    });
  }

  /**
   * Generate suggestions for similar phrases
   */
  private async generateSuggestions(
    text: string, 
    sourceLanguage: Language, 
    category?: PhraseCategory
  ): Promise<string[]> {
    const words = text.toLowerCase().split(/\s+/);
    const suggestions: Set<string> = new Set();

    // Find phrases containing any of the words
    for (const word of words) {
      if (word.length > 2) { // Skip very short words
        const searchField = this.getSearchField(sourceLanguage);
        const regex = new RegExp(word, 'i');
        const query: any = { [searchField]: regex };
        
        if (category) {
          query.category = category;
        }

        const matches = await TranslationModel.find(query)
          .sort({ usageFrequency: -1 })
          .limit(5)
          .exec();

        matches.forEach(match => {
          const phrase = match[searchField as keyof TranslationDocument] as string;
          if (phrase && phrase.toLowerCase() !== text.toLowerCase()) {
            suggestions.add(phrase);
          }
        });
      }
    }

    return Array.from(suggestions).slice(0, 8);
  }

  /**
   * Generate cultural tips based on translations
   */
  private generateCulturalTips(translations: Translation[], targetLanguage: Language): string[] {
    const tips: Set<string> = new Set();

    translations.forEach(translation => {
      // Add cultural notes from the translation
      translation.culturalNotes.forEach(note => tips.add(note));

      // Add context-based tips
      if (translation.context.culturalSignificance) {
        tips.add(translation.context.culturalSignificance);
      }

      // Add formality tips
      if (translation.toneVariations.length > 1) {
        tips.add(`This phrase has different formality levels. Choose based on your relationship with the person.`);
      }

      // Add regional variation tips
      if (translation.regionalVariations.length > 0) {
        tips.add(`Regional variations exist for this phrase. The pronunciation may differ across Maharashtra.`);
      }
    });

    // Add general cultural tips based on target language
    if (targetLanguage === 'marathi') {
      tips.add('Marathi speakers appreciate when visitors attempt to use local language.');
      tips.add('Adding "ji" after names shows respect in Marathi culture.');
    } else if (targetLanguage === 'hindi') {
      tips.add('Hindi is widely understood in Maharashtra, especially in urban areas.');
      tips.add('Using "aap" instead of "tum" shows more respect.');
    }

    return Array.from(tips).slice(0, 5);
  }

  /**
   * Generate pronunciation guide
   */
  private generatePronunciationGuide(translations: Translation[], targetLanguage: Language): PronunciationGuide {
    if (translations.length === 0) {
      return {
        phonetic: '',
        stressPattern: '',
        commonMistakes: [],
        tips: []
      };
    }

    const firstTranslation = translations[0];
    const commonMistakes: string[] = [];
    const tips: string[] = [];

    // Generate common mistakes and tips based on target language
    if (targetLanguage === 'marathi') {
      commonMistakes.push('Avoid pronouncing "र" as English "r" - it should be rolled');
      commonMistakes.push('Don\'t stress syllables equally - Marathi has natural rhythm');
      tips.push('Listen to native speakers to get the rhythm right');
      tips.push('Practice rolling your "र" sound');
    } else if (targetLanguage === 'hindi') {
      commonMistakes.push('Avoid pronouncing retroflex consonants as regular consonants');
      commonMistakes.push('Don\'t ignore the aspiration in aspirated consonants');
      tips.push('Pay attention to the difference between "त" and "ट"');
      tips.push('Practice aspirated sounds like "थ", "फ", "छ"');
    }

    return {
      phonetic: firstTranslation.pronunciation,
      stressPattern: this.generateStressPattern(firstTranslation.pronunciation),
      commonMistakes,
      tips
    };
  }

  /**
   * Helper methods
   */
  private getSearchField(language: Language): string {
    switch (language) {
      case 'english': return 'englishPhrase';
      case 'marathi': return 'marathiTranslation';
      case 'hindi': return 'hindiTranslation';
      default: return 'englishPhrase';
    }
  }

  private getTranslatedText(match: TranslationDocument, targetLanguage: Language): string {
    switch (targetLanguage) {
      case 'english': return match.englishPhrase;
      case 'marathi': return match.marathiTranslation;
      case 'hindi': return match.hindiTranslation;
      default: return match.englishPhrase;
    }
  }

  private getPronunciation(match: TranslationDocument, targetLanguage: Language): string {
    switch (targetLanguage) {
      case 'marathi': return match.pronunciation.marathi;
      case 'hindi': return match.pronunciation.hindi;
      case 'english': return match.englishPhrase; // English doesn't need special pronunciation
      default: return match.englishPhrase;
    }
  }

  private generateToneVariations(match: TranslationDocument, targetLanguage: Language): ToneVariation[] {
    const variations: ToneVariation[] = [];
    const baseText = this.getTranslatedText(match, targetLanguage);
    const basePronunciation = this.getPronunciation(match, targetLanguage);

    // Add the current formality level
    variations.push({
      level: match.formalityLevel,
      text: baseText,
      pronunciation: basePronunciation,
      usage: `${match.formalityLevel} context`,
      culturalNote: match.context
    });

    // Generate variations for other formality levels if applicable
    if (match.formalityLevel !== 'formal' && this.canGenerateFormalVariation(match)) {
      variations.push({
        level: 'formal',
        text: this.generateFormalVariation(baseText, targetLanguage),
        pronunciation: this.generateFormalPronunciation(basePronunciation, targetLanguage),
        usage: 'Use with elders, officials, or in professional settings',
        culturalNote: 'Shows respect and maintains social hierarchy'
      });
    }

    if (match.formalityLevel !== 'casual' && this.canGenerateCasualVariation(match)) {
      variations.push({
        level: 'casual',
        text: this.generateCasualVariation(baseText, targetLanguage),
        pronunciation: this.generateCasualPronunciation(basePronunciation, targetLanguage),
        usage: 'Use with friends, peers, or in informal settings',
        culturalNote: 'Creates friendly, approachable atmosphere'
      });
    }

    return variations;
  }

  private getCulturalSignificance(match: TranslationDocument): string | undefined {
    if (match.culturalSensitivity === 'high') {
      return `This phrase has high cultural significance. Use with awareness of context and relationships.`;
    }
    if (match.category === 'cultural' || match.category === 'greeting') {
      return `This phrase reflects important cultural values in Maharashtra.`;
    }
    return undefined;
  }

  private getAppropriatenessLevel(culturalSensitivity: string): 'always' | 'formal' | 'informal' | 'avoid' {
    switch (culturalSensitivity) {
      case 'low': return 'always';
      case 'medium': return 'informal';
      case 'high': return 'formal';
      default: return 'informal';
    }
  }

  private getGenderConsiderations(match: TranslationDocument): string | undefined {
    if (match.tags.includes('gender-specific') || match.tags.includes('male') || match.tags.includes('female')) {
      return 'This phrase may have gender-specific usage. Consider the context and relationship.';
    }
    return undefined;
  }

  private getAgeConsiderations(match: TranslationDocument): string | undefined {
    if (match.tags.includes('elder') || match.tags.includes('youth') || match.formalityLevel === 'formal') {
      return 'Consider the age difference when using this phrase. Respect for elders is important in Marathi culture.';
    }
    return undefined;
  }

  private generateCulturalNotes(match: TranslationDocument): string[] {
    const notes: string[] = [];
    
    if (match.culturalSensitivity === 'high') {
      notes.push('This phrase requires cultural sensitivity and appropriate context.');
    }
    
    if (match.category === 'greeting') {
      notes.push('Greetings are important in Marathi culture and show respect.');
    }
    
    if (match.category === 'food') {
      notes.push('Food-related phrases often have cultural significance in Maharashtra.');
    }
    
    if (match.tags.includes('religious')) {
      notes.push('This phrase has religious connotations. Use respectfully.');
    }

    return notes;
  }

  private generateUsageExamples(match: TranslationDocument): string[] {
    const examples: string[] = [];
    
    // Generate context-based examples
    switch (match.category) {
      case 'greeting':
        examples.push(`Use when meeting someone for the first time`);
        examples.push(`Appropriate for both morning and evening greetings`);
        break;
      case 'market':
        examples.push(`Use when negotiating prices in local markets`);
        examples.push(`Helpful when asking about product quality`);
        break;
      case 'food':
        examples.push(`Use when ordering at local restaurants`);
        examples.push(`Helpful when asking about ingredients or spice levels`);
        break;
      case 'transport':
        examples.push(`Use when asking for directions or transport options`);
        examples.push(`Helpful when negotiating auto-rickshaw fares`);
        break;
      default:
        examples.push(`Use in ${match.context} situations`);
    }

    return examples.slice(0, 3);
  }

  private generateStressPattern(pronunciation: string): string {
    // Simple stress pattern generation based on syllable count
    const syllables = pronunciation.split(/[-\s]/);
    if (syllables.length <= 2) {
      return 'First syllable stressed';
    } else if (syllables.length === 3) {
      return 'Second syllable stressed';
    } else {
      return 'Natural rhythm with emphasis on content words';
    }
  }

  private canGenerateFormalVariation(match: TranslationDocument): boolean {
    return ['greeting', 'social', 'cultural'].includes(match.category);
  }

  private canGenerateCasualVariation(match: TranslationDocument): boolean {
    return ['greeting', 'social', 'food', 'market'].includes(match.category);
  }

  private generateFormalVariation(text: string, language: Language): string {
    // Simple formal variation generation
    if (language === 'marathi') {
      return text.includes('तू') ? text.replace('तू', 'तुम्ही') : text + ' जी';
    } else if (language === 'hindi') {
      return text.includes('तुम') ? text.replace('तुम', 'आप') : text + ' जी';
    }
    return text;
  }

  private generateCasualVariation(text: string, language: Language): string {
    // Simple casual variation generation
    if (language === 'marathi') {
      return text.replace(' जी', '').replace('तुम्ही', 'तू');
    } else if (language === 'hindi') {
      return text.replace(' जी', '').replace('आप', 'तुम');
    }
    return text;
  }

  private generateFormalPronunciation(pronunciation: string, language: Language): string {
    // Adjust pronunciation for formal variations
    return pronunciation; // For now, keep the same pronunciation
  }

  private generateCasualPronunciation(pronunciation: string, language: Language): string {
    // Adjust pronunciation for casual variations
    return pronunciation; // For now, keep the same pronunciation
  }

  private escapeRegex(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /**
   * Context-aware translation selection
   * Selects the most appropriate translation based on context clues
   */
  async getContextAwareTranslation(
    text: string, 
    sourceLanguage: Language, 
    targetLanguage: Language,
    contextClues: {
      situation?: string;
      relationship?: 'formal' | 'casual' | 'friendly';
      location?: string;
      timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night';
    }
  ): Promise<Translation | null> {
    const request: TranslationRequest = {
      text,
      sourceLanguage,
      targetLanguage,
      formalityLevel: contextClues.relationship
    };

    const response = await this.translate(request);
    
    if (response.translations.length === 0) {
      return null;
    }

    // Select best translation based on context
    let bestTranslation = response.translations[0];

    // Prefer translations that match the relationship context
    if (contextClues.relationship) {
      const matchingTranslation = response.translations.find(t => 
        t.toneVariations.some(tv => tv.level === contextClues.relationship)
      );
      if (matchingTranslation) {
        bestTranslation = matchingTranslation;
      }
    }

    // Adjust for time of day (greetings)
    if (bestTranslation.category === 'greeting' && contextClues.timeOfDay) {
      const timeSpecificTranslation = response.translations.find(t =>
        t.usageExamples.some(example => 
          example.toLowerCase().includes(contextClues.timeOfDay!)
        )
      );
      if (timeSpecificTranslation) {
        bestTranslation = timeSpecificTranslation;
      }
    }

    return bestTranslation;
  }

  /**
   * Batch translation for multiple phrases
   */
  async translateBatch(requests: TranslationRequest[]): Promise<TranslationResponse[]> {
    const responses: TranslationResponse[] = [];
    
    for (const request of requests) {
      try {
        const response = await this.translate(request);
        responses.push(response);
      } catch (error) {
        // Add error handling for individual translation failures
        responses.push({
          originalText: request.text,
          translations: [],
          suggestions: [],
          culturalTips: [`Translation failed for: ${request.text}`],
          pronunciationGuide: {
            phonetic: '',
            stressPattern: '',
            commonMistakes: [],
            tips: []
          }
        });
      }
    }
    
    return responses;
  }
}