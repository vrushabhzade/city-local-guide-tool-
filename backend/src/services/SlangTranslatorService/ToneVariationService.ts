import { 
  FormalityLevel, 
  ToneVariation, 
  Language, 
  PhraseCategory
} from '../../../../shared/src/types/Translation';
import { TranslationModel, TranslationDocument } from '../../models/Translation';

export interface CulturalContext {
  relationship: 'elder' | 'peer' | 'younger' | 'stranger' | 'authority' | 'service';
  setting: 'formal' | 'informal' | 'religious' | 'business' | 'social' | 'family';
  gender: 'male' | 'female' | 'neutral';
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night';
  occasion?: 'festival' | 'wedding' | 'business' | 'casual' | 'emergency';
}

export interface AppropriatenessFlag {
  level: 'appropriate' | 'caution' | 'inappropriate';
  reason: string;
  suggestion?: string;
  culturalNote?: string;
}

export interface RegionalVariationRule {
  region: string;
  formalityAdjustment: 'more_formal' | 'less_formal' | 'neutral';
  commonModifications: string[];
  culturalNotes: string[];
}

export class ToneVariationService {
  private formalityRules: Map<PhraseCategory, FormalityRule[]>;
  private culturalAppropriatenessRules: Map<string, AppropriatenessRule[]>;
  private regionalVariationRules: Map<string, RegionalVariationRule>;

  constructor() {
    this.formalityRules = this.initializeFormalityRules();
    this.culturalAppropriatenessRules = this.initializeCulturalRules();
    this.regionalVariationRules = this.initializeRegionalRules();
  }

  /**
   * Generate tone variations for a given phrase
   */
  async generateToneVariations(
    originalPhrase: string,
    language: Language,
    category: PhraseCategory,
    context?: CulturalContext
  ): Promise<ToneVariation[]> {
    const variations: ToneVariation[] = [];
    
    // Get base translation from database
    const baseTranslation = await this.findBaseTranslation(originalPhrase, language);
    
    if (!baseTranslation) {
      return variations;
    }

    // Generate formal variation
    const formalVariation = this.generateFormalVariation(
      baseTranslation, 
      language, 
      category, 
      context
    );
    if (formalVariation) {
      variations.push(formalVariation);
    }

    // Generate casual variation
    const casualVariation = this.generateCasualVariation(
      baseTranslation, 
      language, 
      category, 
      context
    );
    if (casualVariation) {
      variations.push(casualVariation);
    }

    // Generate friendly variation
    const friendlyVariation = this.generateFriendlyVariation(
      baseTranslation, 
      language, 
      category, 
      context
    );
    if (friendlyVariation) {
      variations.push(friendlyVariation);
    }

    return variations;
  }

  /**
   * Check cultural appropriateness of a phrase
   */
  checkCulturalAppropriateness(
    phrase: string,
    language: Language,
    formalityLevel: FormalityLevel,
    context: CulturalContext
  ): AppropriatenessFlag {
    const rules = this.culturalAppropriatenessRules.get(context.relationship) || [];
    
    for (const rule of rules) {
      if (rule.applies(phrase, language, formalityLevel, context)) {
        return rule.getFlag(phrase, context);
      }
    }

    // Default to appropriate if no specific rules apply
    return {
      level: 'appropriate',
      reason: 'No specific cultural concerns identified'
    };
  }

  /**
   * Get regional variations for a phrase
   */
  getRegionalVariations(
    phrase: string,
    language: Language,
    baseRegion: string = 'mumbai'
  ): Promise<{ region: string; variation: string; notes: string[] }[]> {
    const variations: { region: string; variation: string; notes: string[] }[] = [];
    
    for (const [region, rule] of this.regionalVariationRules) {
      if (region !== baseRegion.toLowerCase()) {
        const variation = this.applyRegionalModifications(phrase, language, rule);
        variations.push({
          region: rule.region,
          variation: variation,
          notes: rule.culturalNotes
        });
      }
    }

    return Promise.resolve(variations);
  }

  /**
   * Suggest appropriate formality level based on context
   */
  suggestFormalityLevel(context: CulturalContext): {
    recommended: FormalityLevel;
    alternatives: FormalityLevel[];
    reasoning: string;
  } {
    let recommended: FormalityLevel = 'casual';
    const alternatives: FormalityLevel[] = [];
    let reasoning = '';

    // Relationship-based suggestions
    switch (context.relationship) {
      case 'elder':
        recommended = 'formal';
        alternatives.push('friendly');
        reasoning = 'Respect for elders is important in Marathi culture';
        break;
      case 'authority':
        recommended = 'formal';
        reasoning = 'Formal language shows respect for authority figures';
        break;
      case 'peer':
        recommended = 'friendly';
        alternatives.push('casual', 'formal');
        reasoning = 'Friendly tone builds rapport with peers';
        break;
      case 'younger':
        recommended = 'friendly';
        alternatives.push('casual');
        reasoning = 'Friendly approach is appropriate with younger people';
        break;
      case 'stranger':
        recommended = 'formal';
        alternatives.push('friendly');
        reasoning = 'Start formal with strangers, can become friendlier';
        break;
      case 'service':
        recommended = 'friendly';
        alternatives.push('formal');
        reasoning = 'Friendly but respectful with service providers';
        break;
    }

    // Setting-based adjustments
    if (context.setting === 'religious') {
      recommended = 'formal';
      reasoning += '. Religious settings require formal language';
    } else if (context.setting === 'business') {
      recommended = 'formal';
      reasoning += '. Business contexts prefer formal communication';
    } else if (context.setting === 'family') {
      recommended = 'friendly';
      alternatives.push('casual');
      reasoning += '. Family settings allow for warmer tones';
    }

    return { recommended, alternatives, reasoning };
  }

  /**
   * Generate context-aware translation
   */
  async generateContextAwareTranslation(
    phrase: string,
    sourceLanguage: Language,
    targetLanguage: Language,
    context: CulturalContext
  ): Promise<{
    translation: string;
    formalityLevel: FormalityLevel;
    appropriateness: AppropriatenessFlag;
    alternatives: ToneVariation[];
    culturalTips: string[];
  }> {
    // Get formality suggestion
    const formalitySuggestion = this.suggestFormalityLevel(context);
    
    // Find appropriate translation
    const translation = await this.findContextualTranslation(
      phrase, 
      sourceLanguage, 
      targetLanguage, 
      formalitySuggestion.recommended,
      context
    );

    // Check appropriateness
    const appropriateness = this.checkCulturalAppropriateness(
      translation, 
      targetLanguage, 
      formalitySuggestion.recommended, 
      context
    );

    // Generate alternatives
    const alternatives = await this.generateToneVariations(
      translation, 
      targetLanguage, 
      'social', // Default category
      context
    );

    // Generate cultural tips
    const culturalTips = this.generateCulturalTips(context, targetLanguage);

    return {
      translation,
      formalityLevel: formalitySuggestion.recommended,
      appropriateness,
      alternatives,
      culturalTips
    };
  }

  /**
   * Private helper methods
   */
  private async findBaseTranslation(
    phrase: string, 
    language: Language
  ): Promise<TranslationDocument | null> {
    const searchField = language === 'english' ? 'englishPhrase' : 
                      language === 'marathi' ? 'marathiTranslation' : 'hindiTranslation';
    
    return await TranslationModel.findOne({
      [searchField]: new RegExp(phrase, 'i')
    }).exec();
  }

  private generateFormalVariation(
    baseTranslation: TranslationDocument,
    language: Language,
    category: PhraseCategory,
    context?: CulturalContext
  ): ToneVariation | null {
    if (baseTranslation.formalityLevel === 'formal') {
      return null; // Already formal
    }

    const rules = this.formalityRules.get(category) || [];
    const formalRule = rules.find(rule => rule.targetLevel === 'formal');
    
    if (!formalRule) {
      return null;
    }

    const formalText = this.applyFormalityRule(
      this.getTextByLanguage(baseTranslation, language),
      language,
      formalRule
    );

    return {
      level: 'formal',
      text: formalText,
      pronunciation: this.adjustPronunciation(
        this.getPronunciationByLanguage(baseTranslation, language),
        'formal',
        language
      ),
      usage: this.getFormalUsageDescription(category, context),
      culturalNote: this.getFormalCulturalNote(category, language)
    };
  }

  private generateCasualVariation(
    baseTranslation: TranslationDocument,
    language: Language,
    category: PhraseCategory,
    context?: CulturalContext
  ): ToneVariation | null {
    if (baseTranslation.formalityLevel === 'casual') {
      return null; // Already casual
    }

    const rules = this.formalityRules.get(category) || [];
    const casualRule = rules.find(rule => rule.targetLevel === 'casual');
    
    if (!casualRule) {
      return null;
    }

    const casualText = this.applyFormalityRule(
      this.getTextByLanguage(baseTranslation, language),
      language,
      casualRule
    );

    return {
      level: 'casual',
      text: casualText,
      pronunciation: this.adjustPronunciation(
        this.getPronunciationByLanguage(baseTranslation, language),
        'casual',
        language
      ),
      usage: this.getCasualUsageDescription(category, context),
      culturalNote: this.getCasualCulturalNote(category, language)
    };
  }

  private generateFriendlyVariation(
    baseTranslation: TranslationDocument,
    language: Language,
    category: PhraseCategory,
    context?: CulturalContext
  ): ToneVariation | null {
    if (baseTranslation.formalityLevel === 'friendly') {
      return null; // Already friendly
    }

    const rules = this.formalityRules.get(category) || [];
    const friendlyRule = rules.find(rule => rule.targetLevel === 'friendly');
    
    if (!friendlyRule) {
      return null;
    }

    const friendlyText = this.applyFormalityRule(
      this.getTextByLanguage(baseTranslation, language),
      language,
      friendlyRule
    );

    return {
      level: 'friendly',
      text: friendlyText,
      pronunciation: this.adjustPronunciation(
        this.getPronunciationByLanguage(baseTranslation, language),
        'friendly',
        language
      ),
      usage: this.getFriendlyUsageDescription(category, context),
      culturalNote: this.getFriendlyCulturalNote(category, language)
    };
  }

  private async findContextualTranslation(
    phrase: string,
    sourceLanguage: Language,
    targetLanguage: Language,
    formalityLevel: FormalityLevel,
    context: CulturalContext
  ): Promise<string> {
    const searchField = sourceLanguage === 'english' ? 'englishPhrase' : 
                      sourceLanguage === 'marathi' ? 'marathiTranslation' : 'hindiTranslation';
    
    const translation = await TranslationModel.findOne({
      [searchField]: new RegExp(phrase, 'i'),
      formalityLevel: formalityLevel
    }).exec();

    if (translation) {
      return this.getTextByLanguage(translation, targetLanguage);
    }

    // Fallback to any formality level
    const fallbackTranslation = await TranslationModel.findOne({
      [searchField]: new RegExp(phrase, 'i')
    }).exec();

    return fallbackTranslation ? 
      this.getTextByLanguage(fallbackTranslation, targetLanguage) : 
      phrase;
  }

  private generateCulturalTips(context: CulturalContext, language: Language): string[] {
    const tips: string[] = [];

    // Relationship-based tips
    switch (context.relationship) {
      case 'elder':
        tips.push('Always use respectful language with elders');
        tips.push('Consider adding "ji" as a sign of respect');
        break;
      case 'authority':
        tips.push('Maintain formal tone throughout the conversation');
        break;
      case 'peer':
        tips.push('You can be more relaxed but still respectful');
        break;
    }

    // Setting-based tips
    switch (context.setting) {
      case 'religious':
        tips.push('Religious contexts require extra cultural sensitivity');
        break;
      case 'business':
        tips.push('Professional language shows competence and respect');
        break;
      case 'family':
        tips.push('Family settings allow for warmer, more personal language');
        break;
    }

    // Language-specific tips
    if (language === 'marathi') {
      tips.push('Marathi speakers appreciate effort to use local language');
    } else if (language === 'hindi') {
      tips.push('Hindi is widely understood but local phrases are valued');
    }

    return tips.slice(0, 3); // Limit to most relevant tips
  }

  private applyRegionalModifications(
    phrase: string, 
    language: Language, 
    rule: RegionalVariationRule
  ): string {
    let modified = phrase;
    
    // Apply common modifications for the region
    for (const _modification of rule.commonModifications) {
      // This would contain specific regional transformation rules
      // For now, we'll return the original phrase
    }
    
    return modified;
  }

  private getTextByLanguage(translation: TranslationDocument, language: Language): string {
    switch (language) {
      case 'english': return translation.englishPhrase;
      case 'marathi': return translation.marathiTranslation;
      case 'hindi': return translation.hindiTranslation;
      default: return translation.englishPhrase;
    }
  }

  private getPronunciationByLanguage(translation: TranslationDocument, language: Language): string {
    switch (language) {
      case 'marathi': return translation.pronunciation.marathi;
      case 'hindi': return translation.pronunciation.hindi;
      default: return translation.englishPhrase;
    }
  }

  private applyFormalityRule(text: string, language: Language, rule: FormalityRule): string {
    let modified = text;
    
    for (const transformation of rule.transformations) {
      modified = transformation.apply(modified, language);
    }
    
    return modified;
  }

  private adjustPronunciation(
    basePronunciation: string, 
    formalityLevel: FormalityLevel, 
    language: Language
  ): string {
    // In a real implementation, this would adjust pronunciation based on formality
    // For now, return the base pronunciation
    return basePronunciation;
  }

  private getFormalUsageDescription(category: PhraseCategory, context?: CulturalContext): string {
    const base = 'Use in formal situations, with elders, or in professional settings';
    
    if (context?.setting === 'religious') {
      return base + '. Especially appropriate in religious contexts';
    }
    
    return base;
  }

  private getCasualUsageDescription(category: PhraseCategory, context?: CulturalContext): string {
    return 'Use with friends, peers, or in relaxed informal settings';
  }

  private getFriendlyUsageDescription(category: PhraseCategory, context?: CulturalContext): string {
    return 'Use to create a warm, approachable atmosphere while maintaining respect';
  }

  private getFormalCulturalNote(category: PhraseCategory, language: Language): string {
    return 'Formal language shows respect and maintains social hierarchy in Marathi culture';
  }

  private getCasualCulturalNote(category: PhraseCategory, language: Language): string {
    return 'Casual language creates a relaxed atmosphere but ensure it\'s appropriate for the relationship';
  }

  private getFriendlyCulturalNote(category: PhraseCategory, language: Language): string {
    return 'Friendly tone balances warmth with respect, suitable for most social interactions';
  }

  /**
   * Initialize formality rules for different categories
   */
  private initializeFormalityRules(): Map<PhraseCategory, FormalityRule[]> {
    const map = new Map<PhraseCategory, FormalityRule[]>();
    
    // Greeting rules
    map.set('greeting', [
      new FormalityRule('formal', [
        new FormalityTransformation('add_ji', 'Add "ji" for respect'),
        new FormalityTransformation('use_aap', 'Use "आप" instead of "तुम्ही"')
      ]),
      new FormalityRule('casual', [
        new FormalityTransformation('remove_ji', 'Remove formal suffixes'),
        new FormalityTransformation('use_tu', 'Use "तू" for close relationships')
      ])
    ]);
    
    // Add rules for other categories...
    
    return map;
  }

  private initializeCulturalRules(): Map<string, AppropriatenessRule[]> {
    const map = new Map<string, AppropriatenessRule[]>();
    
    // Elder relationship rules
    map.set('elder', [
      new AppropriatenessRule(
        (phrase, lang, formality, context) => formality === 'casual',
        (phrase, context) => ({
          level: 'caution',
          reason: 'Casual language with elders may be inappropriate',
          suggestion: 'Consider using formal or friendly tone instead',
          culturalNote: 'Respect for elders is fundamental in Marathi culture'
        })
      )
    ]);
    
    return map;
  }

  private initializeRegionalRules(): Map<string, RegionalVariationRule> {
    const map = new Map<string, RegionalVariationRule>();
    
    map.set('mumbai', {
      region: 'Mumbai',
      formalityAdjustment: 'less_formal',
      commonModifications: ['faster_speech', 'urban_slang'],
      culturalNotes: ['Cosmopolitan influence', 'Business-oriented communication']
    });
    
    map.set('pune', {
      region: 'Pune',
      formalityAdjustment: 'neutral',
      commonModifications: ['clear_pronunciation', 'traditional_forms'],
      culturalNotes: ['Educational hub', 'Traditional values maintained']
    });
    
    return map;
  }
}

/**
 * Helper classes for formality rules
 */
class FormalityRule {
  constructor(
    public targetLevel: FormalityLevel,
    public transformations: FormalityTransformation[]
  ) {}
}

class FormalityTransformation {
  constructor(
    public type: string,
    public description: string
  ) {}

  apply(text: string, language: Language): string {
    switch (this.type) {
      case 'add_ji':
        return text + ' जी';
      case 'remove_ji':
        return text.replace(/ जी$/, '');
      case 'use_aap':
        return text.replace(/तुम्ही/g, 'आप');
      case 'use_tu':
        return text.replace(/तुम्ही/g, 'तू');
      default:
        return text;
    }
  }
}

class AppropriatenessRule {
  constructor(
    public applies: (phrase: string, language: Language, formality: FormalityLevel, context: CulturalContext) => boolean,
    public getFlag: (phrase: string, context: CulturalContext) => AppropriatenessFlag
  ) {}
}