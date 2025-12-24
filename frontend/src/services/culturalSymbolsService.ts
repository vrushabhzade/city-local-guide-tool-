// Cultural symbols and imagery service for Maharashtra regions

export interface CulturalSymbol {
  id: string;
  name: string;
  emoji: string;
  unicode: string;
  description: string;
  category: 'religious' | 'festival' | 'food' | 'art' | 'nature' | 'architecture' | 'traditional';
  regions: string[];
  significance: string;
  usage: string[];
}

export interface RegionalTheme {
  region: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  symbols: string[];
  patterns: string[];
  description: string;
}

class CulturalSymbolsService {
  private symbols: CulturalSymbol[] = [
    // Religious Symbols
    {
      id: 'ganesha',
      name: 'Ganesha',
      emoji: '🐘',
      unicode: 'U+1F418',
      description: 'Lord Ganesha, the remover of obstacles',
      category: 'religious',
      regions: ['Mumbai', 'Pune', 'Nashik', 'Aurangabad'],
      significance: 'Most revered deity in Maharashtra, especially during Ganesh Chaturthi',
      usage: ['festivals', 'temples', 'celebrations', 'new beginnings']
    },
    {
      id: 'om',
      name: 'Om Symbol',
      emoji: '🕉️',
      unicode: 'U+1F549',
      description: 'Sacred sound and spiritual symbol',
      category: 'religious',
      regions: ['All regions'],
      significance: 'Universal spiritual symbol in Hindu culture',
      usage: ['temples', 'prayers', 'meditation', 'religious ceremonies']
    },
    {
      id: 'temple',
      name: 'Temple',
      emoji: '🛕',
      unicode: 'U+1F6D5',
      description: 'Hindu temple architecture',
      category: 'religious',
      regions: ['All regions'],
      significance: 'Sacred places of worship and community gathering',
      usage: ['religious sites', 'pilgrimage', 'architecture', 'cultural heritage']
    },

    // Festival Symbols
    {
      id: 'diya',
      name: 'Diya (Oil Lamp)',
      emoji: '🪔',
      unicode: 'U+1FA94',
      description: 'Traditional oil lamp used in festivals',
      category: 'festival',
      regions: ['All regions'],
      significance: 'Symbol of light over darkness, used in Diwali and other festivals',
      usage: ['Diwali', 'Gudi Padwa', 'religious ceremonies', 'celebrations']
    },
    {
      id: 'rangoli',
      name: 'Rangoli Pattern',
      emoji: '🌸',
      unicode: 'U+1F338',
      description: 'Decorative art patterns made on floors',
      category: 'art',
      regions: ['All regions'],
      significance: 'Traditional art form for welcoming guests and deities',
      usage: ['festivals', 'celebrations', 'home decoration', 'cultural events']
    },
    {
      id: 'fireworks',
      name: 'Fireworks',
      emoji: '🎆',
      unicode: 'U+1F386',
      description: 'Celebratory fireworks',
      category: 'festival',
      regions: ['All regions'],
      significance: 'Joy and celebration in festivals',
      usage: ['Diwali', 'Gudi Padwa', 'Ganesh Chaturthi', 'celebrations']
    },

    // Food Symbols
    {
      id: 'coconut',
      name: 'Coconut',
      emoji: '🥥',
      unicode: 'U+1F965',
      description: 'Sacred coconut used in rituals and food',
      category: 'food',
      regions: ['Coastal regions', 'Konkan'],
      significance: 'Sacred offering and essential ingredient in Maharashtrian cuisine',
      usage: ['religious offerings', 'cooking', 'festivals', 'coastal cuisine']
    },
    {
      id: 'rice',
      name: 'Rice',
      emoji: '🍚',
      unicode: 'U+1F35A',
      description: 'Staple food grain',
      category: 'food',
      regions: ['Konkan', 'Vidarbha'],
      significance: 'Primary staple food and ritual offering',
      usage: ['daily meals', 'religious ceremonies', 'festivals', 'traditional dishes']
    },
    {
      id: 'mango',
      name: 'Mango',
      emoji: '🥭',
      unicode: 'U+1F96D',
      description: 'King of fruits, especially Alphonso variety',
      category: 'food',
      regions: ['Konkan', 'Ratnagiri'],
      significance: 'Pride of Maharashtra, especially Alphonso mangoes',
      usage: ['seasonal delicacy', 'cultural pride', 'export specialty', 'summer festivals']
    },

    // Architecture & Art
    {
      id: 'fort',
      name: 'Fort',
      emoji: '🏰',
      unicode: 'U+1F3F0',
      description: 'Historical Maratha forts',
      category: 'architecture',
      regions: ['Pune', 'Satara', 'Raigad'],
      significance: 'Legacy of Maratha empire and Chhatrapati Shivaji',
      usage: ['historical sites', 'tourism', 'cultural heritage', 'Maratha history']
    },
    {
      id: 'warli',
      name: 'Warli Art',
      emoji: '🎨',
      unicode: 'U+1F3A8',
      description: 'Traditional tribal art form',
      category: 'art',
      regions: ['Thane', 'Palghar', 'Nashik'],
      significance: 'Ancient tribal art depicting daily life and nature',
      usage: ['traditional art', 'cultural exhibitions', 'home decoration', 'tribal heritage']
    },

    // Nature & Geography
    {
      id: 'mountain',
      name: 'Sahyadri Mountains',
      emoji: '⛰️',
      unicode: 'U+26F0',
      description: 'Western Ghats mountain range',
      category: 'nature',
      regions: ['Western Maharashtra'],
      significance: 'Biodiversity hotspot and natural heritage',
      usage: ['trekking', 'monsoon tourism', 'natural heritage', 'adventure sports']
    },
    {
      id: 'waterfall',
      name: 'Waterfall',
      emoji: '💧',
      unicode: 'U+1F4A7',
      description: 'Monsoon waterfalls',
      category: 'nature',
      regions: ['Western Ghats', 'Konkan'],
      significance: 'Spectacular monsoon attractions',
      usage: ['monsoon tourism', 'natural beauty', 'photography', 'trekking destinations']
    },

    // Traditional Items
    {
      id: 'dhol',
      name: 'Dhol (Drum)',
      emoji: '🥁',
      unicode: 'U+1F941',
      description: 'Traditional percussion instrument',
      category: 'traditional',
      regions: ['All regions'],
      significance: 'Essential in folk music and festivals',
      usage: ['Ganesh festivals', 'folk music', 'celebrations', 'cultural performances']
    },
    {
      id: 'peacock',
      name: 'Peacock',
      emoji: '🦚',
      unicode: 'U+1F99A',
      description: 'State bird of Maharashtra',
      category: 'nature',
      regions: ['All regions'],
      significance: 'State bird and symbol of beauty and grace',
      usage: ['state symbol', 'cultural motifs', 'art and craft', 'natural heritage']
    }
  ];

  private regionalThemes: RegionalTheme[] = [
    {
      region: 'Mumbai',
      primaryColor: '#FF6B35', // Vibrant orange
      secondaryColor: '#004E89', // Deep blue
      accentColor: '#FFD23F', // Golden yellow
      symbols: ['ganesha', 'temple', 'diya', 'dhol'],
      patterns: ['geometric', 'modern', 'urban'],
      description: 'Cosmopolitan blend of traditional and modern elements'
    },
    {
      region: 'Pune',
      primaryColor: '#8B4513', // Saddle brown
      secondaryColor: '#228B22', // Forest green
      accentColor: '#FF4500', // Orange red
      symbols: ['fort', 'temple', 'peacock', 'warli'],
      patterns: ['historical', 'educational', 'cultural'],
      description: 'Cultural capital with rich Maratha heritage'
    },
    {
      region: 'Konkan',
      primaryColor: '#20B2AA', // Light sea green
      secondaryColor: '#FF7F50', // Coral
      accentColor: '#FFD700', // Gold
      symbols: ['coconut', 'waterfall', 'mango', 'rice'],
      patterns: ['coastal', 'tropical', 'natural'],
      description: 'Coastal region with lush greenery and beaches'
    },
    {
      region: 'Nashik',
      primaryColor: '#800080', // Purple
      secondaryColor: '#32CD32', // Lime green
      accentColor: '#FF69B4', // Hot pink
      symbols: ['temple', 'mountain', 'warli', 'om'],
      patterns: ['religious', 'pilgrimage', 'vineyard'],
      description: 'Holy city with ancient temples and modern vineyards'
    },
    {
      region: 'Aurangabad',
      primaryColor: '#B8860B', // Dark goldenrod
      secondaryColor: '#4682B4', // Steel blue
      accentColor: '#DC143C', // Crimson
      symbols: ['fort', 'temple', 'peacock', 'rangoli'],
      patterns: ['historical', 'architectural', 'heritage'],
      description: 'Historical city with magnificent monuments'
    }
  ];

  getSymbolsByCategory(category: CulturalSymbol['category']): CulturalSymbol[] {
    return this.symbols.filter(symbol => symbol.category === category);
  }

  getSymbolsByRegion(region: string): CulturalSymbol[] {
    return this.symbols.filter(symbol => 
      symbol.regions.includes(region) || symbol.regions.includes('All regions')
    );
  }

  getSymbolById(id: string): CulturalSymbol | undefined {
    return this.symbols.find(symbol => symbol.id === id);
  }

  getAllSymbols(): CulturalSymbol[] {
    return [...this.symbols];
  }

  getRegionalTheme(region: string): RegionalTheme | undefined {
    return this.regionalThemes.find(theme => 
      theme.region.toLowerCase() === region.toLowerCase()
    );
  }

  getAllRegionalThemes(): RegionalTheme[] {
    return [...this.regionalThemes];
  }

  getSymbolsForRegion(region: string): CulturalSymbol[] {
    const theme = this.getRegionalTheme(region);
    if (!theme) return [];

    return theme.symbols.map(symbolId => this.getSymbolById(symbolId)).filter(Boolean) as CulturalSymbol[];
  }

  searchSymbols(query: string): CulturalSymbol[] {
    const lowercaseQuery = query.toLowerCase();
    return this.symbols.filter(symbol =>
      symbol.name.toLowerCase().includes(lowercaseQuery) ||
      symbol.description.toLowerCase().includes(lowercaseQuery) ||
      symbol.significance.toLowerCase().includes(lowercaseQuery) ||
      symbol.usage.some(use => use.toLowerCase().includes(lowercaseQuery))
    );
  }

  getRandomSymbolsByCategory(category: CulturalSymbol['category'], count: number = 3): CulturalSymbol[] {
    const categorySymbols = this.getSymbolsByCategory(category);
    const shuffled = [...categorySymbols].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  getFestivalSymbols(): CulturalSymbol[] {
    return this.symbols.filter(symbol => 
      symbol.category === 'festival' || 
      symbol.usage.some(use => use.includes('festival'))
    );
  }

  getReligiousSymbols(): CulturalSymbol[] {
    return this.symbols.filter(symbol => 
      symbol.category === 'religious' || 
      symbol.usage.some(use => use.includes('religious'))
    );
  }

  getTraditionalArtSymbols(): CulturalSymbol[] {
    return this.symbols.filter(symbol => 
      symbol.category === 'art' || 
      symbol.category === 'traditional'
    );
  }
}

// Export singleton instance
export const culturalSymbolsService = new CulturalSymbolsService();
export default culturalSymbolsService;