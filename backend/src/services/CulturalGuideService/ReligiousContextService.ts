import { CulturalContentRepository } from './CulturalContentRepository';
import { CulturalContent } from '../../../../shared/src/types/Cultural';

export interface ReligiousSiteInfo {
  id: string;
  name: string;
  type: 'temple' | 'mosque' | 'church' | 'gurudwara' | 'monastery' | 'shrine';
  location: string;
  significance: string;
  etiquette: {
    dressCode: string[];
    behaviorGuidelines: string[];
    photographyRules: string;
    offeringProtocol?: string;
    visitingHours: string;
    specialConsiderations: string[];
  };
  accessibility: string;
  culturalContext: string;
  respectfulBehavior: string[];
  genderConsiderations?: string[];
  seasonalConsiderations?: string[];
}

export interface ReligiousEtiquetteGuide {
  context: string;
  generalGuidelines: string[];
  dressCodeRequirements: string[];
  behaviorExpectations: string[];
  photographyGuidelines: string[];
  offeringProtocols: string[];
  timingConsiderations: string[];
  genderSpecificGuidelines: {
    general: string[];
    male?: string[];
    female?: string[];
  };
  commonMistakesToAvoid: string[];
  respectfulPhrases: string[];
}

export class ReligiousContextService {
  private culturalRepository: CulturalContentRepository;

  constructor(culturalRepository: CulturalContentRepository) {
    this.culturalRepository = culturalRepository;
  }

  /**
   * Get religious sites information for a region
   */
  async getReligiousSites(region?: string): Promise<ReligiousSiteInfo[]> {
    const religiousContent = await this.culturalRepository.getReligiousInfo(region || '');
    
    return religiousContent.map(content => this.extractReligiousSiteInfo(content));
  }

  /**
   * Get religious site information by ID
   */
  async getReligiousSiteById(siteId: string): Promise<ReligiousSiteInfo | null> {
    const site = await this.culturalRepository.findById(siteId);
    
    if (!site || site.type !== 'religious') {
      return null;
    }
    
    return this.extractReligiousSiteInfo(site);
  }

  /**
   * Get religious sites by type (temple, mosque, etc.)
   */
  async getReligiousSitesByType(
    type: 'temple' | 'mosque' | 'church' | 'gurudwara' | 'monastery' | 'shrine',
    region?: string
  ): Promise<ReligiousSiteInfo[]> {
    const religiousContent = await this.culturalRepository.getReligiousInfo(region || '');
    
    const filteredSites = religiousContent.filter(content =>
      content.tags.includes(type) || 
      content.title.toLowerCase().includes(type) ||
      content.description.toLowerCase().includes(type)
    );
    
    return filteredSites.map(content => this.extractReligiousSiteInfo(content));
  }

  /**
   * Get temple etiquette guidelines
   */
  async getTempleEtiquette(region?: string): Promise<ReligiousEtiquetteGuide> {
    const templeContent = await this.getReligiousSitesByType('temple', region);
    const etiquetteContent = await this.culturalRepository.getEtiquette(region || '');
    
    const religiousEtiquette = etiquetteContent.filter(content =>
      content.tags.includes('religious') || 
      content.tags.includes('temple') ||
      content.description.toLowerCase().includes('temple') ||
      content.description.toLowerCase().includes('religious')
    );
    
    return this.compileEtiquetteGuide('temple', templeContent, religiousEtiquette);
  }

  /**
   * Get photography guidelines for religious sites
   */
  async getPhotographyGuidelines(region?: string): Promise<{
    generalRules: string[];
    siteSpecificRules: { [siteType: string]: string[] };
    consequences: string[];
    alternatives: string[];
  }> {
    const religiousContent = await this.culturalRepository.getReligiousInfo(region || '');
    
    const photographyRules = {
      generalRules: [] as string[],
      siteSpecificRules: {} as { [siteType: string]: string[] },
      consequences: [] as string[],
      alternatives: [] as string[]
    };
    
    religiousContent.forEach(content => {
      // Extract photography-related dos and don'ts
      const photoDos = content.dosDonts.dos.filter(item => 
        item.toLowerCase().includes('photo') || 
        item.toLowerCase().includes('camera') ||
        item.toLowerCase().includes('picture')
      );
      
      const photoDonts = content.dosDonts.donts.filter(item => 
        item.toLowerCase().includes('photo') || 
        item.toLowerCase().includes('camera') ||
        item.toLowerCase().includes('picture')
      );
      
      photographyRules.generalRules.push(...photoDos);
      photographyRules.generalRules.push(...photoDonts.map(dont => `Do not ${dont.toLowerCase()}`));
      
      // Extract site-specific rules
      const siteType = this.determineSiteType(content);
      if (!photographyRules.siteSpecificRules[siteType]) {
        photographyRules.siteSpecificRules[siteType] = [];
      }
      photographyRules.siteSpecificRules[siteType].push(...photoDos, ...photoDonts);
    });
    
    // Add common consequences and alternatives
    photographyRules.consequences = [
      'Removal from the premises',
      'Confiscation of camera/phone',
      'Legal action in severe cases',
      'Offense to religious sentiments'
    ];
    
    photographyRules.alternatives = [
      'Ask permission from authorities',
      'Photography in designated areas only',
      'Respectful distance photography',
      'Purchase official photographs if available'
    ];
    
    return photographyRules;
  }

  /**
   * Get respectful behavior recommendations
   */
  async getRespectfulBehaviorGuidelines(region?: string): Promise<{
    generalBehavior: string[];
    dressCode: string[];
    communication: string[];
    offerings: string[];
    timing: string[];
    genderConsiderations: {
      general: string[];
      maleSpecific: string[];
      femaleSpecific: string[];
    };
  }> {
    const religiousContent = await this.culturalRepository.getReligiousInfo(region || '');
    const etiquetteContent = await this.culturalRepository.getEtiquette(region || '');
    
    const religiousEtiquette = etiquetteContent.filter(content =>
      content.tags.includes('religious') || 
      content.description.toLowerCase().includes('religious')
    );
    
    const guidelines = {
      generalBehavior: [] as string[],
      dressCode: [] as string[],
      communication: [] as string[],
      offerings: [] as string[],
      timing: [] as string[],
      genderConsiderations: {
        general: [] as string[],
        maleSpecific: [] as string[],
        femaleSpecific: [] as string[]
      }
    };
    
    [...religiousContent, ...religiousEtiquette].forEach(content => {
      // Extract general behavior guidelines
      guidelines.generalBehavior.push(...content.dosDonts.dos);
      guidelines.generalBehavior.push(...content.dosDonts.donts.map(dont => `Avoid: ${dont}`));
      
      // Extract dress code information
      const dressCodeItems = content.practicalGuidance.filter(item =>
        item.toLowerCase().includes('dress') || 
        item.toLowerCase().includes('clothing') ||
        item.toLowerCase().includes('attire')
      );
      guidelines.dressCode.push(...dressCodeItems);
      
      // Extract communication guidelines
      const communicationItems = content.practicalGuidance.filter(item =>
        item.toLowerCase().includes('speak') || 
        item.toLowerCase().includes('talk') ||
        item.toLowerCase().includes('language')
      );
      guidelines.communication.push(...communicationItems);
      
      // Extract offering protocols
      const offeringItems = content.practicalGuidance.filter(item =>
        item.toLowerCase().includes('offering') || 
        item.toLowerCase().includes('donation') ||
        item.toLowerCase().includes('prasad')
      );
      guidelines.offerings.push(...offeringItems);
      
      // Extract timing considerations
      const timingItems = content.practicalGuidance.filter(item =>
        item.toLowerCase().includes('time') || 
        item.toLowerCase().includes('hour') ||
        item.toLowerCase().includes('schedule')
      );
      guidelines.timing.push(...timingItems);
    });
    
    // Add common gender considerations
    guidelines.genderConsiderations.general = [
      'Respect gender-specific areas and restrictions',
      'Follow local customs regarding mixed-gender interactions',
      'Be aware of different dress code requirements'
    ];
    
    guidelines.genderConsiderations.maleSpecific = [
      'Remove shoes before entering sacred areas',
      'Cover head if required by the specific religious site',
      'Avoid wearing shorts in most religious places'
    ];
    
    guidelines.genderConsiderations.femaleSpecific = [
      'Cover head and shoulders in most religious sites',
      'Wear modest clothing covering arms and legs',
      'Be aware of restrictions during certain times/festivals'
    ];
    
    return guidelines;
  }

  /**
   * Search religious information by query
   */
  async searchReligiousInfo(query: string, region?: string): Promise<ReligiousSiteInfo[]> {
    const searchResults = await this.culturalRepository.searchContent(query);
    
    const religiousResults = searchResults.filter(content => 
      content.type === 'religious' && 
      (!region || content.region.toLowerCase().includes(region.toLowerCase()))
    );
    
    return religiousResults.map(content => this.extractReligiousSiteInfo(content));
  }

  /**
   * Get religious festivals and their significance
   */
  async getReligiousFestivals(region?: string): Promise<CulturalContent[]> {
    const festivals = await this.culturalRepository.getFestivals(region || '');
    
    return festivals.filter(festival =>
      festival.tags.includes('religious') ||
      festival.description.toLowerCase().includes('religious') ||
      festival.culturalContext.toLowerCase().includes('religious')
    );
  }

  /**
   * Extract religious site information from cultural content
   */
  private extractReligiousSiteInfo(content: CulturalContent): ReligiousSiteInfo {
    const siteType = this.determineSiteType(content);
    
    return {
      id: content._id || '',
      name: content.title,
      type: siteType,
      location: content.region,
      significance: content.culturalContext,
      etiquette: {
        dressCode: this.extractDressCode(content),
        behaviorGuidelines: content.dosDonts.dos,
        photographyRules: this.extractPhotographyRules(content),
        offeringProtocol: this.extractOfferingProtocol(content),
        visitingHours: this.extractVisitingHours(content),
        specialConsiderations: content.dosDonts.donts
      },
      accessibility: this.extractAccessibilityInfo(content),
      culturalContext: content.description,
      respectfulBehavior: content.practicalGuidance,
      genderConsiderations: this.extractGenderConsiderations(content),
      seasonalConsiderations: content.seasonality ? [content.seasonality] : undefined
    };
  }

  /**
   * Determine site type from content
   */
  private determineSiteType(content: CulturalContent): 'temple' | 'mosque' | 'church' | 'gurudwara' | 'monastery' | 'shrine' {
    const text = `${content.title} ${content.description}`.toLowerCase();
    
    if (text.includes('mosque') || text.includes('masjid')) return 'mosque';
    if (text.includes('church')) return 'church';
    if (text.includes('gurudwara')) return 'gurudwara';
    if (text.includes('monastery')) return 'monastery';
    if (text.includes('shrine')) return 'shrine';
    
    return 'temple'; // Default for Maharashtra
  }

  /**
   * Extract dress code requirements
   */
  private extractDressCode(content: CulturalContent): string[] {
    const dressCodeItems = [
      ...content.dosDonts.dos,
      ...content.practicalGuidance
    ].filter(item =>
      item.toLowerCase().includes('dress') ||
      item.toLowerCase().includes('clothing') ||
      item.toLowerCase().includes('attire') ||
      item.toLowerCase().includes('cover')
    );
    
    return dressCodeItems.length > 0 ? dressCodeItems : [
      'Dress modestly and conservatively',
      'Cover shoulders and knees',
      'Remove shoes before entering'
    ];
  }

  /**
   * Extract photography rules
   */
  private extractPhotographyRules(content: CulturalContent): string {
    const photoRules = [
      ...content.dosDonts.dos,
      ...content.dosDonts.donts
    ].filter(item =>
      item.toLowerCase().includes('photo') ||
      item.toLowerCase().includes('camera') ||
      item.toLowerCase().includes('picture')
    );
    
    return photoRules.length > 0 
      ? photoRules.join('. ')
      : 'Ask permission before taking photographs. Photography may be restricted in certain areas.';
  }

  /**
   * Extract offering protocol
   */
  private extractOfferingProtocol(content: CulturalContent): string | undefined {
    const offeringItems = content.practicalGuidance.filter(item =>
      item.toLowerCase().includes('offering') ||
      item.toLowerCase().includes('donation') ||
      item.toLowerCase().includes('prasad')
    );
    
    return offeringItems.length > 0 ? offeringItems.join('. ') : undefined;
  }

  /**
   * Extract visiting hours information
   */
  private extractVisitingHours(content: CulturalContent): string {
    const timeItems = content.practicalGuidance.filter(item =>
      item.toLowerCase().includes('time') ||
      item.toLowerCase().includes('hour') ||
      item.toLowerCase().includes('open') ||
      item.toLowerCase().includes('close')
    );
    
    return timeItems.length > 0 
      ? timeItems.join('. ')
      : 'Check local timings. Generally open from early morning to evening.';
  }

  /**
   * Extract accessibility information
   */
  private extractAccessibilityInfo(content: CulturalContent): string {
    const accessibilityItems = content.practicalGuidance.filter(item =>
      item.toLowerCase().includes('access') ||
      item.toLowerCase().includes('wheelchair') ||
      item.toLowerCase().includes('disabled') ||
      item.toLowerCase().includes('elderly')
    );
    
    return accessibilityItems.length > 0 
      ? accessibilityItems.join('. ')
      : 'Accessibility may vary. Contact site directly for specific accessibility information.';
  }

  /**
   * Extract gender-specific considerations
   */
  private extractGenderConsiderations(content: CulturalContent): string[] | undefined {
    const genderItems = [
      ...content.dosDonts.dos,
      ...content.dosDonts.donts,
      ...content.practicalGuidance
    ].filter(item =>
      item.toLowerCase().includes('women') ||
      item.toLowerCase().includes('men') ||
      item.toLowerCase().includes('gender') ||
      item.toLowerCase().includes('ladies') ||
      item.toLowerCase().includes('male') ||
      item.toLowerCase().includes('female')
    );
    
    return genderItems.length > 0 ? genderItems : undefined;
  }

  /**
   * Compile etiquette guide from multiple sources
   */
  private compileEtiquetteGuide(
    context: string,
    siteInfo: ReligiousSiteInfo[],
    etiquetteContent: CulturalContent[]
  ): ReligiousEtiquetteGuide {
    const guide: ReligiousEtiquetteGuide = {
      context,
      generalGuidelines: [],
      dressCodeRequirements: [],
      behaviorExpectations: [],
      photographyGuidelines: [],
      offeringProtocols: [],
      timingConsiderations: [],
      genderSpecificGuidelines: {
        general: [],
        male: [],
        female: []
      },
      commonMistakesToAvoid: [],
      respectfulPhrases: []
    };
    
    // Compile from site information
    siteInfo.forEach(site => {
      guide.generalGuidelines.push(...site.respectfulBehavior);
      guide.dressCodeRequirements.push(...site.etiquette.dressCode);
      guide.behaviorExpectations.push(...site.etiquette.behaviorGuidelines);
      guide.photographyGuidelines.push(site.etiquette.photographyRules);
      if (site.etiquette.offeringProtocol) {
        guide.offeringProtocols.push(site.etiquette.offeringProtocol);
      }
      guide.timingConsiderations.push(site.etiquette.visitingHours);
      if (site.genderConsiderations) {
        guide.genderSpecificGuidelines.general.push(...site.genderConsiderations);
      }
    });
    
    // Compile from etiquette content
    etiquetteContent.forEach(content => {
      guide.generalGuidelines.push(...content.dosDonts.dos);
      guide.commonMistakesToAvoid.push(...content.dosDonts.donts);
    });
    
    // Add common respectful phrases
    guide.respectfulPhrases = [
      'Namaskar (respectful greeting)',
      'Kshama kara (excuse me/sorry)',
      'Dhanyawad (thank you)',
      'Jai Hind (respectful farewell)'
    ];
    
    return guide;
  }
}