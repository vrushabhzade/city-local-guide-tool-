import { CulturalContentRepository } from './CulturalContentRepository';
import { CulturalContent } from '../../../../shared/src/types/Cultural';

export interface FestivalDateInfo {
  id: string;
  name: string;
  localName?: string;
  startDate: Date;
  endDate: Date;
  type: 'fixed' | 'lunar' | 'seasonal';
  significance: string;
  celebrations: string[];
  preparations: string[];
  regionalVariations: string[];
  participationGuidelines: string[];
  photographyRules: string;
}

export interface FestivalSearchOptions {
  region?: string;
  month?: number;
  year?: number;
  dateRange?: {
    start: Date;
    end: Date;
  };
  festivalType?: 'fixed' | 'lunar' | 'seasonal';
}

export class FestivalCalendarService {
  private culturalRepository: CulturalContentRepository;

  constructor(culturalRepository: CulturalContentRepository) {
    this.culturalRepository = culturalRepository;
  }

  /**
   * Get festivals for a specific date
   */
  async getFestivalsForDate(date: Date, region?: string): Promise<FestivalDateInfo[]> {
    const festivals = await this.culturalRepository.getFestivals(region || '');
    
    return festivals
      .filter(festival => this.isFestivalOnDate(festival, date))
      .map(festival => this.extractFestivalDateInfo(festival, date));
  }

  /**
   * Get festivals for a specific month and year
   */
  async getFestivalsForMonth(month: number, year: number, region?: string): Promise<FestivalDateInfo[]> {
    const festivals = await this.culturalRepository.getFestivals(region || '');
    
    return festivals
      .filter(festival => this.isFestivalInMonth(festival, month, year))
      .map(festival => this.extractFestivalDateInfo(festival, new Date(year, month - 1, 1)));
  }

  /**
   * Get festivals within a date range
   */
  async getFestivalsInRange(startDate: Date, endDate: Date, region?: string): Promise<FestivalDateInfo[]> {
    const festivals = await this.culturalRepository.getFestivals(region || '');
    
    return festivals
      .filter(festival => this.isFestivalInRange(festival, startDate, endDate))
      .map(festival => this.extractFestivalDateInfo(festival, startDate));
  }

  /**
   * Get upcoming festivals (next 30 days)
   */
  async getUpcomingFestivals(region?: string, days: number = 30): Promise<FestivalDateInfo[]> {
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + days);
    
    return this.getFestivalsInRange(today, futureDate, region);
  }

  /**
   * Search festivals by name or significance
   */
  async searchFestivals(query: string, region?: string): Promise<FestivalDateInfo[]> {
    const festivals = await this.culturalRepository.searchContent(query);
    
    const festivalContent = festivals.filter(content => 
      content.type === 'festival' && 
      (!region || content.region.toLowerCase().includes(region.toLowerCase()))
    );
    
    return festivalContent.map(festival => 
      this.extractFestivalDateInfo(festival, new Date())
    );
  }

  /**
   * Get festival details by ID
   */
  async getFestivalDetails(festivalId: string): Promise<FestivalDateInfo | null> {
    const festival = await this.culturalRepository.findById(festivalId);
    
    if (!festival || festival.type !== 'festival') {
      return null;
    }
    
    return this.extractFestivalDateInfo(festival, new Date());
  }

  /**
   * Get regional festival variations
   */
  async getRegionalVariations(festivalName: string): Promise<CulturalContent[]> {
    const festivals = await this.culturalRepository.searchContent(festivalName);
    
    return festivals.filter(content => 
      content.type === 'festival' &&
      content.title.toLowerCase().includes(festivalName.toLowerCase())
    );
  }

  /**
   * Get festivals by significance (religious, cultural, harvest, etc.)
   */
  async getFestivalsBySignificance(significance: string, region?: string): Promise<FestivalDateInfo[]> {
    const festivals = await this.culturalRepository.getFestivals(region || '');
    
    const matchingFestivals = festivals.filter(festival =>
      festival.description.toLowerCase().includes(significance.toLowerCase()) ||
      festival.culturalContext.toLowerCase().includes(significance.toLowerCase()) ||
      festival.tags.some(tag => tag.toLowerCase().includes(significance.toLowerCase()))
    );
    
    return matchingFestivals.map(festival => 
      this.extractFestivalDateInfo(festival, new Date())
    );
  }

  /**
   * Get seasonal festivals
   */
  async getSeasonalFestivals(season: string, region?: string): Promise<FestivalDateInfo[]> {
    const festivals = await this.culturalRepository.findSeasonal(season);
    
    const festivalContent = festivals.filter(content => 
      content.type === 'festival' && 
      (!region || content.region.toLowerCase().includes(region.toLowerCase()))
    );
    
    return festivalContent.map(festival => 
      this.extractFestivalDateInfo(festival, new Date())
    );
  }

  /**
   * Get festival calendar for entire year
   */
  async getYearlyCalendar(year: number, region?: string): Promise<Map<number, FestivalDateInfo[]>> {
    const calendar = new Map<number, FestivalDateInfo[]>();
    
    // Get festivals for each month
    for (let month = 1; month <= 12; month++) {
      const monthlyFestivals = await this.getFestivalsForMonth(month, year, region);
      calendar.set(month, monthlyFestivals);
    }
    
    return calendar;
  }

  /**
   * Check if a festival occurs on a specific date
   */
  private isFestivalOnDate(festival: CulturalContent, date: Date): boolean {
    // This is a simplified implementation
    // In a real system, you'd need more sophisticated date calculation
    // for lunar and seasonal festivals
    
    const festivalDate = this.calculateFestivalDate(festival, date.getFullYear());
    if (!festivalDate) return false;
    
    return festivalDate.toDateString() === date.toDateString();
  }

  /**
   * Check if a festival occurs in a specific month
   */
  private isFestivalInMonth(festival: CulturalContent, month: number, year: number): boolean {
    const festivalDate = this.calculateFestivalDate(festival, year);
    if (!festivalDate) return false;
    
    return festivalDate.getMonth() + 1 === month;
  }

  /**
   * Check if a festival occurs within a date range
   */
  private isFestivalInRange(festival: CulturalContent, startDate: Date, endDate: Date): boolean {
    const festivalDate = this.calculateFestivalDate(festival, startDate.getFullYear());
    if (!festivalDate) return false;
    
    return festivalDate >= startDate && festivalDate <= endDate;
  }

  /**
   * Calculate festival date for a given year
   * This is a simplified implementation - real lunar/seasonal calculations would be more complex
   */
  private calculateFestivalDate(festival: CulturalContent, year: number): Date | null {
    // Extract date information from festival description or tags
    // This is a placeholder implementation
    
    // Look for month names in the description or seasonality
    const monthNames = [
      'january', 'february', 'march', 'april', 'may', 'june',
      'july', 'august', 'september', 'october', 'november', 'december'
    ];
    
    const text = `${festival.description} ${festival.seasonality}`.toLowerCase();
    
    for (let i = 0; i < monthNames.length; i++) {
      if (text.includes(monthNames[i])) {
        // Default to mid-month for festivals
        return new Date(year, i, 15);
      }
    }
    
    // Check for seasonal indicators
    if (text.includes('spring')) return new Date(year, 2, 15); // March
    if (text.includes('summer')) return new Date(year, 5, 15); // June
    if (text.includes('monsoon') || text.includes('rainy')) return new Date(year, 7, 15); // August
    if (text.includes('autumn') || text.includes('fall')) return new Date(year, 9, 15); // October
    if (text.includes('winter')) return new Date(year, 11, 15); // December
    
    return null;
  }

  /**
   * Extract festival date information from cultural content
   */
  private extractFestivalDateInfo(festival: CulturalContent, referenceDate: Date): FestivalDateInfo {
    const festivalDate = this.calculateFestivalDate(festival, referenceDate.getFullYear()) || referenceDate;
    
    // Extract structured information from the cultural content
    const celebrations = this.extractListFromText(festival.description, 'celebration');
    const preparations = this.extractListFromText(festival.culturalContext, 'preparation');
    const regionalVariations = festival.communityRelevance;
    const participationGuidelines = festival.practicalGuidance;
    
    return {
      id: festival._id || '',
      name: festival.title,
      localName: this.extractLocalName(festival.description),
      startDate: festivalDate,
      endDate: new Date(festivalDate.getTime() + 24 * 60 * 60 * 1000), // Default 1 day duration
      type: this.determineFestivalType(festival),
      significance: festival.culturalContext,
      celebrations,
      preparations,
      regionalVariations,
      participationGuidelines,
      photographyRules: this.extractPhotographyRules(festival.dosDonts)
    };
  }

  /**
   * Extract local name from description
   */
  private extractLocalName(description: string): string {
    // Look for patterns like "also known as", "locally called", etc.
    const patterns = [
      /also known as ([^,.\n]+)/i,
      /locally called ([^,.\n]+)/i,
      /in marathi[:\s]+([^,.\n]+)/i
    ];
    
    for (const pattern of patterns) {
      const match = description.match(pattern);
      if (match) {
        return match[1].trim();
      }
    }
    
    return '';
  }

  /**
   * Determine festival type from content
   */
  private determineFestivalType(festival: CulturalContent): 'fixed' | 'lunar' | 'seasonal' {
    const text = `${festival.description} ${festival.seasonality}`.toLowerCase();
    
    if (text.includes('lunar') || text.includes('moon')) return 'lunar';
    if (text.includes('seasonal') || text.includes('harvest') || text.includes('spring') || text.includes('monsoon')) return 'seasonal';
    
    return 'fixed';
  }

  /**
   * Extract list items from text based on context
   */
  private extractListFromText(text: string, context: string): string[] {
    // Simple extraction - in a real system, this would be more sophisticated
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    
    return sentences
      .filter(sentence => sentence.toLowerCase().includes(context))
      .map(sentence => sentence.trim())
      .slice(0, 5); // Limit to 5 items
  }

  /**
   * Extract photography rules from dos and don'ts
   */
  private extractPhotographyRules(dosDonts: { dos: string[]; donts: string[] }): string {
    const photoRules = [
      ...dosDonts.dos.filter(item => item.toLowerCase().includes('photo')),
      ...dosDonts.donts.filter(item => item.toLowerCase().includes('photo'))
    ];
    
    return photoRules.join('. ') || 'Photography guidelines not specified.';
  }
}