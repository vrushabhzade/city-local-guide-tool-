import { 
  Language, 
  PronunciationGuide, 
  RegionalVariation 
} from '../../../../shared/src/types/Translation';

export interface PhoneticMapping {
  character: string;
  phonetic: string;
  description: string;
  audioExample?: string;
}

export interface PronunciationAnalysis {
  syllables: string[];
  stressPattern: string;
  difficulty: 'easy' | 'medium' | 'hard';
  commonMistakes: string[];
  practiceWords: string[];
}

export interface AudioPronunciation {
  url?: string;
  duration?: number;
  speaker: 'male' | 'female';
  region: string;
  quality: 'high' | 'medium' | 'low';
}

export class PronunciationService {
  private marathiPhoneticMap: Map<string, PhoneticMapping>;
  private hindiPhoneticMap: Map<string, PhoneticMapping>;
  private regionalAccents: Map<string, RegionalVariation[]>;

  constructor() {
    this.marathiPhoneticMap = this.initializeMarathiPhoneticMap();
    this.hindiPhoneticMap = this.initializeHindiPhoneticMap();
    this.regionalAccents = this.initializeRegionalAccents();
  }

  /**
   * Generate phonetic guide for a given text
   */
  generatePhoneticGuide(
    text: string, 
    _language: Language, 
    region?: string
  ): PronunciationGuide {
    const phonetic = this.convertToPhonetic(text, _language);
    const analysis = this.analyzePronunciation(text, _language);
    
    return {
      phonetic,
      stressPattern: analysis.stressPattern,
      commonMistakes: analysis.commonMistakes,
      tips: this.generatePronunciationTips(text, _language, region)
    };
  }

  /**
   * Convert text to phonetic representation
   */
  convertToPhonetic(text: string, language: Language): string {
    const phoneticMap = this.getPhoneticMap(language);
    let phonetic = '';
    
    for (const char of text) {
      const mapping = phoneticMap.get(char);
      if (mapping) {
        phonetic += mapping.phonetic;
      } else if (char === ' ') {
        phonetic += ' ';
      } else if (/[a-zA-Z]/.test(char)) {
        // English characters remain as is
        phonetic += char.toLowerCase();
      } else {
        // Unknown character, keep as is
        phonetic += char;
      }
    }
    
    return this.cleanPhonetic(phonetic);
  }

  /**
   * Analyze pronunciation difficulty and patterns
   */
  analyzePronunciation(text: string, language: Language): PronunciationAnalysis {
    const syllables = this.extractSyllables(text, language);
    const stressPattern = this.determineStressPattern(syllables, language);
    const difficulty = this.assessDifficulty(text, language);
    const commonMistakes = this.identifyCommonMistakes(text, language);
    const practiceWords = this.generatePracticeWords(text, language);
    
    return {
      syllables,
      stressPattern,
      difficulty,
      commonMistakes,
      practiceWords
    };
  }

  /**
   * Generate pronunciation tips based on language and region
   */
  generatePronunciationTips(
    text: string, 
    language: Language, 
    region?: string
  ): string[] {
    const tips: string[] = [];
    
    // Language-specific tips
    if (language === 'marathi') {
      tips.push(...this.getMarathiPronunciationTips(text));
    } else if (language === 'hindi') {
      tips.push(...this.getHindiPronunciationTips(text));
    }
    
    // Regional tips
    if (region) {
      tips.push(...this.getRegionalPronunciationTips(text, language, region));
    }
    
    // General tips
    tips.push(...this.getGeneralPronunciationTips(text, language));
    
    return tips.slice(0, 5); // Limit to 5 most relevant tips
  }

  /**
   * Get regional pronunciation variations
   */
  getRegionalVariations(
    text: string, 
    language: Language
  ): RegionalVariation[] {
    const variations: RegionalVariation[] = [];
    const regions = ['Mumbai', 'Pune', 'Nashik', 'Aurangabad', 'Kolhapur', 'Nagpur'];
    
    for (const region of regions) {
      const regionalAccents = this.regionalAccents.get(region.toLowerCase());
      if (regionalAccents) {
        const variation = this.applyRegionalAccent(text, language, regionalAccents);
        if (variation) {
          variations.push({
            region,
            variation: variation.text,
            pronunciation: variation.pronunciation,
            usage: `Common in ${region} and surrounding areas`
          });
        }
      }
    }
    
    return variations;
  }

  /**
   * Generate audio pronunciation metadata
   */
  generateAudioPronunciation(
    text: string, 
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    language: Language, 
    region?: string
  ): AudioPronunciation {
    // In a real implementation, this would integrate with TTS services
    // For now, we'll return metadata structure
    return {
      speaker: 'female', // Default to female voice
      region: region || 'Mumbai',
      quality: 'high',
      duration: this.estimateAudioDuration(text)
    };
  }

  /**
   * Break down complex words into manageable parts
   */
  breakDownWord(word: string, language: Language): {
    parts: string[];
    phonetics: string[];
    meanings?: string[];
  } {
    const syllables = this.extractSyllables(word, language);
    const phonetics = syllables.map(syllable => 
      this.convertToPhonetic(syllable, language)
    );
    
    return {
      parts: syllables,
      phonetics,
      meanings: this.getSyllableMeanings(syllables, language)
    };
  }

  /**
   * Get pronunciation difficulty score
   */
  getDifficultyScore(text: string, language: Language): {
    score: number; // 1-10 scale
    factors: string[];
    recommendations: string[];
  } {
    let score = 1;
    const factors: string[] = [];
    const recommendations: string[] = [];
    
    // Check for difficult sounds
    const difficultSounds = this.identifyDifficultSounds(text, language);
    if (difficultSounds.length > 0) {
      score += difficultSounds.length * 1.5;
      factors.push(`Contains ${difficultSounds.length} difficult sounds`);
      recommendations.push('Practice individual sounds before attempting full word');
    }
    
    // Check word length
    if (text.length > 10) {
      score += 1;
      factors.push('Long word');
      recommendations.push('Break into smaller parts for practice');
    }
    
    // Check for consonant clusters
    const clusters = this.findConsonantClusters(text, language);
    if (clusters.length > 0) {
      score += clusters.length * 0.5;
      factors.push('Contains consonant clusters');
      recommendations.push('Practice consonant combinations slowly');
    }
    
    // Check for retroflex sounds (Hindi/Marathi specific)
    if (language !== 'english' && this.hasRetroflexSounds(text)) {
      score += 2;
      factors.push('Contains retroflex consonants');
      recommendations.push('Practice tongue position for retroflex sounds');
    }
    
    return {
      score: Math.min(Math.round(score), 10),
      factors,
      recommendations
    };
  }

  /**
   * Compare pronunciation between languages
   */
  comparePronunciation(
    text: string, 
    sourceLanguage: Language, 
    targetLanguage: Language
  ): {
    similarities: string[];
    differences: string[];
    transferTips: string[];
  } {
    const sourcePhonetic = this.convertToPhonetic(text, sourceLanguage);
    const targetPhonetic = this.convertToPhonetic(text, targetLanguage);
    
    const similarities: string[] = [];
    const differences: string[] = [];
    const transferTips: string[] = [];
    
    // Analyze phonetic similarities and differences
    const sourceSounds = this.extractSounds(sourcePhonetic);
    const targetSounds = this.extractSounds(targetPhonetic);
    
    const commonSounds = sourceSounds.filter(sound => targetSounds.includes(sound));
    const uniqueToTarget = targetSounds.filter(sound => !sourceSounds.includes(sound));
    
    if (commonSounds.length > 0) {
      similarities.push(`${commonSounds.length} similar sounds`);
    }
    
    if (uniqueToTarget.length > 0) {
      differences.push(`${uniqueToTarget.length} new sounds to learn`);
      transferTips.push('Focus on the new sounds not present in your native language');
    }
    
    return { similarities, differences, transferTips };
  }

  /**
   * Private helper methods
   */
  private initializeMarathiPhoneticMap(): Map<string, PhoneticMapping> {
    const map = new Map<string, PhoneticMapping>();
    
    // Vowels
    map.set('अ', { character: 'अ', phonetic: 'a', description: 'Short a sound like in "but"' });
    map.set('आ', { character: 'आ', phonetic: 'aa', description: 'Long a sound like in "father"' });
    map.set('इ', { character: 'इ', phonetic: 'i', description: 'Short i sound like in "bit"' });
    map.set('ई', { character: 'ई', phonetic: 'ii', description: 'Long i sound like in "beet"' });
    map.set('उ', { character: 'उ', phonetic: 'u', description: 'Short u sound like in "put"' });
    map.set('ऊ', { character: 'ऊ', phonetic: 'uu', description: 'Long u sound like in "boot"' });
    map.set('ए', { character: 'ए', phonetic: 'e', description: 'E sound like in "hey"' });
    map.set('ओ', { character: 'ओ', phonetic: 'o', description: 'O sound like in "go"' });
    
    // Consonants
    map.set('क', { character: 'क', phonetic: 'ka', description: 'K sound like in "kite"' });
    map.set('ख', { character: 'ख', phonetic: 'kha', description: 'Aspirated k sound' });
    map.set('ग', { character: 'ग', phonetic: 'ga', description: 'G sound like in "go"' });
    map.set('घ', { character: 'घ', phonetic: 'gha', description: 'Aspirated g sound' });
    map.set('च', { character: 'च', phonetic: 'cha', description: 'Ch sound like in "chair"' });
    map.set('छ', { character: 'छ', phonetic: 'chha', description: 'Aspirated ch sound' });
    map.set('ज', { character: 'ज', phonetic: 'ja', description: 'J sound like in "jar"' });
    map.set('झ', { character: 'झ', phonetic: 'jha', description: 'Aspirated j sound' });
    map.set('ट', { character: 'ट', phonetic: 'Ta', description: 'Retroflex t sound' });
    map.set('ठ', { character: 'ठ', phonetic: 'Tha', description: 'Aspirated retroflex t' });
    map.set('ड', { character: 'ड', phonetic: 'Da', description: 'Retroflex d sound' });
    map.set('ढ', { character: 'ढ', phonetic: 'Dha', description: 'Aspirated retroflex d' });
    map.set('त', { character: 'त', phonetic: 'ta', description: 'Dental t sound' });
    map.set('थ', { character: 'थ', phonetic: 'tha', description: 'Aspirated dental t' });
    map.set('द', { character: 'द', phonetic: 'da', description: 'Dental d sound' });
    map.set('ध', { character: 'ध', phonetic: 'dha', description: 'Aspirated dental d' });
    map.set('न', { character: 'न', phonetic: 'na', description: 'N sound like in "no"' });
    map.set('प', { character: 'प', phonetic: 'pa', description: 'P sound like in "pen"' });
    map.set('फ', { character: 'फ', phonetic: 'pha', description: 'Aspirated p sound' });
    map.set('ब', { character: 'ब', phonetic: 'ba', description: 'B sound like in "bat"' });
    map.set('भ', { character: 'भ', phonetic: 'bha', description: 'Aspirated b sound' });
    map.set('म', { character: 'म', phonetic: 'ma', description: 'M sound like in "mat"' });
    map.set('य', { character: 'य', phonetic: 'ya', description: 'Y sound like in "yes"' });
    map.set('र', { character: 'र', phonetic: 'ra', description: 'Rolled r sound' });
    map.set('ल', { character: 'ल', phonetic: 'la', description: 'L sound like in "let"' });
    map.set('व', { character: 'व', phonetic: 'va', description: 'V sound like in "van"' });
    map.set('श', { character: 'श', phonetic: 'sha', description: 'Sh sound like in "ship"' });
    map.set('ष', { character: 'ष', phonetic: 'Sha', description: 'Retroflex sh sound' });
    map.set('स', { character: 'स', phonetic: 'sa', description: 'S sound like in "sun"' });
    map.set('ह', { character: 'ह', phonetic: 'ha', description: 'H sound like in "hat"' });
    
    return map;
  }

  private initializeHindiPhoneticMap(): Map<string, PhoneticMapping> {
    // Hindi phonetic map is very similar to Marathi
    // For this implementation, we'll use the same map
    return this.initializeMarathiPhoneticMap();
  }

  private initializeRegionalAccents(): Map<string, RegionalVariation[]> {
    const map = new Map<string, RegionalVariation[]>();
    
    // Mumbai accent characteristics
    map.set('mumbai', [
      {
        region: 'Mumbai',
        variation: 'Faster speech, some vowel modifications',
        pronunciation: 'Slightly clipped vowels',
        usage: 'Urban, cosmopolitan influence'
      }
    ]);
    
    // Pune accent characteristics
    map.set('pune', [
      {
        region: 'Pune',
        variation: 'Clear pronunciation, traditional sounds',
        pronunciation: 'Well-articulated consonants',
        usage: 'Educational hub influence'
      }
    ]);
    
    return map;
  }

  private getPhoneticMap(language: Language): Map<string, PhoneticMapping> {
    switch (language) {
      case 'marathi': return this.marathiPhoneticMap;
      case 'hindi': return this.hindiPhoneticMap;
      default: return new Map(); // English doesn't need special mapping
    }
  }

  private cleanPhonetic(phonetic: string): string {
    return phonetic
      .replace(/\s+/g, ' ') // Multiple spaces to single space
      .replace(/([aeiou])\1+/g, '$1') // Remove duplicate vowels
      .trim();
  }

  private extractSyllables(text: string, language: Language): string[] {
    if (language === 'english') {
      // Simple English syllable extraction
      return text.toLowerCase().split(/[^a-z]/);
    }
    
    // For Marathi/Hindi, split on vowel boundaries
    const syllables: string[] = [];
    let currentSyllable = '';
    
    for (const char of text) {
      if (this.isVowel(char, language)) {
        currentSyllable += char;
        if (currentSyllable.trim()) {
          syllables.push(currentSyllable.trim());
        }
        currentSyllable = '';
      } else if (char !== ' ') {
        currentSyllable += char;
      } else if (currentSyllable.trim()) {
        syllables.push(currentSyllable.trim());
        currentSyllable = '';
      }
    }
    
    if (currentSyllable.trim()) {
      syllables.push(currentSyllable.trim());
    }
    
    return syllables.filter(s => s.length > 0);
  }

  private determineStressPattern(syllables: string[], language: Language): string {
    if (syllables.length === 1) {
      return 'Single syllable - natural stress';
    } else if (syllables.length === 2) {
      return 'First syllable stressed';
    } else if (syllables.length === 3) {
      return 'Second syllable stressed';
    } else {
      return 'Natural rhythm - stress on content syllables';
    }
  }

  private assessDifficulty(text: string, language: Language): 'easy' | 'medium' | 'hard' {
    const score = this.getDifficultyScore(text, language).score;
    
    if (score <= 3) return 'easy';
    if (score <= 6) return 'medium';
    return 'hard';
  }

  private identifyCommonMistakes(text: string, language: Language): string[] {
    const mistakes: string[] = [];
    
    if (language === 'marathi') {
      if (text.includes('र')) {
        mistakes.push('Don\'t pronounce "र" as English "r" - it should be rolled');
      }
      if (text.includes('ळ')) {
        mistakes.push('The "ळ" sound is unique to Marathi - practice the retroflex "l"');
      }
    }
    
    if (language === 'hindi') {
      if (text.includes('ट') || text.includes('ड')) {
        mistakes.push('Distinguish between dental and retroflex consonants');
      }
      if (text.includes('फ') || text.includes('थ')) {
        mistakes.push('Don\'t forget the aspiration in aspirated consonants');
      }
    }
    
    return mistakes;
  }

  private generatePracticeWords(text: string, language: Language): string[] {
    // Generate similar words for practice
    const practiceWords: string[] = [];
    
    // This would be more sophisticated in a real implementation
    // For now, return some common practice words
    if (language === 'marathi') {
      practiceWords.push('नमस्कार', 'धन्यवाद', 'कसे आहात');
    } else if (language === 'hindi') {
      practiceWords.push('नमस्ते', 'धन्यवाद', 'कैसे हैं');
    }
    
    return practiceWords;
  }

  private getMarathiPronunciationTips(text: string): string[] {
    const tips: string[] = [];
    
    tips.push('Marathi has a natural rhythm - don\'t stress every syllable equally');
    
    if (text.includes('र')) {
      tips.push('Roll your "र" sound - it\'s different from English "r"');
    }
    
    if (text.includes('ळ')) {
      tips.push('The "ळ" is a retroflex "l" - curl your tongue back');
    }
    
    return tips;
  }

  private getHindiPronunciationTips(text: string): string[] {
    const tips: string[] = [];
    
    tips.push('Pay attention to aspiration - some consonants have a puff of air');
    
    if (text.includes('ट') || text.includes('ड')) {
      tips.push('Retroflex consonants are pronounced with tongue curled back');
    }
    
    return tips;
  }

  private getRegionalPronunciationTips(text: string, language: Language, region: string): string[] {
    const tips: string[] = [];
    
    switch (region.toLowerCase()) {
      case 'mumbai':
        tips.push('Mumbai accent tends to be faster and more clipped');
        break;
      case 'pune':
        tips.push('Pune pronunciation is often considered the standard');
        break;
      case 'kolhapur':
        tips.push('Southern Maharashtra has distinct vowel sounds');
        break;
    }
    
    return tips;
  }

  private getGeneralPronunciationTips(text: string, language: Language): string[] {
    return [
      'Listen to native speakers to get the natural rhythm',
      'Practice slowly at first, then gradually increase speed',
      'Record yourself and compare with native pronunciation'
    ];
  }

  private applyRegionalAccent(
    text: string, 
    language: Language, 
    accents: RegionalVariation[]
  ): { text: string; pronunciation: string } | null {
    // Simplified regional accent application
    // In a real implementation, this would be more sophisticated
    return {
      text: text,
      pronunciation: this.convertToPhonetic(text, language)
    };
  }

  private estimateAudioDuration(text: string): number {
    // Rough estimate: 2 characters per second
    return Math.max(1, Math.round(text.length / 2));
  }

  private getSyllableMeanings(syllables: string[], language: Language): string[] | undefined {
    // This would require a morphological analyzer
    // For now, return undefined
    return undefined;
  }

  private identifyDifficultSounds(text: string, language: Language): string[] {
    const difficultSounds: string[] = [];
    
    if (language === 'marathi') {
      if (text.includes('ळ')) difficultSounds.push('ळ');
      if (text.includes('र')) difficultSounds.push('र');
    }
    
    if (language === 'hindi') {
      if (text.includes('ट')) difficultSounds.push('ट');
      if (text.includes('ड')) difficultSounds.push('ड');
      if (text.includes('ष')) difficultSounds.push('ष');
    }
    
    return difficultSounds;
  }

  private findConsonantClusters(text: string, language: Language): string[] {
    const clusters: string[] = [];
    // Simplified cluster detection
    const consonantPattern = /[क-ह]{2,}/g;
    const matches = text.match(consonantPattern);
    
    if (matches) {
      clusters.push(...matches);
    }
    
    return clusters;
  }

  private hasRetroflexSounds(text: string): boolean {
    return /[टठडढणषळ]/.test(text);
  }

  private extractSounds(phonetic: string): string[] {
    // Extract individual phonetic sounds
    return phonetic.split(/[\s-]/).filter(sound => sound.length > 0);
  }

  private isVowel(char: string, language: Language): boolean {
    if (language === 'english') {
      return /[aeiou]/i.test(char);
    }
    
    // Marathi/Hindi vowels
    return /[अआइईउऊएओ]/.test(char);
  }
}