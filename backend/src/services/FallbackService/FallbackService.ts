// Simple fallback data interfaces
interface SimpleCityData {
  name: string;
  population: number;
  tier: 1 | 2 | 3;
  coordinates: { lat: number; lng: number };
}

interface SimpleCulturalData {
  region: string;
  traditions: Array<{
    name: string;
    description: string;
    practicalGuidance: string[];
    culturalContext?: string;
    communityValues?: string[];
    localEtiquette?: string[];
    donts?: string[];
  }>;
  festivals: Array<{
    name: string;
    description: string;
    significance: string;
    seasonality?: string;
  }>;
  culturalIdentity?: {
    theme: string;
    values: string[];
    attitude: string;
    workCulture?: string;
  };
  neighborhoods?: Array<{
    name: string;
    character: string;
  }>;
}

interface SimpleTranslationData {
  englishText: string;
  marathiText: string;
  hindiText: string;
  pronunciation: string;
  category: string;
  meaning?: string;
  context?: string;
  culturalSignificance?: string;
  usageFrequency?: string;
  toneVariations?: {
    formal?: string;
    casual?: string;
    friendly?: string;
    humorous?: string;
  };
  usageExamples?: string[];
  regionalVariations?: {
    [key: string]: string;
  };
  whenToUse?: string;
  whenToAvoid?: string;
  culturalNote?: string;
  relatedPhrases?: string[];
  commonResponses?: string[];
  bargainingFollowUps?: string[];
  autoRickshawTerms?: {
    [key: string]: string;
  };
  driverRefusalResponses?: string[];
  usageLevels?: {
    [key: string]: string;
  };
  handGesture?: string;
}

interface SimpleFoodData {
  name: string;
  localName: string;
  description: string;
  ingredients: string[];
}

export interface FallbackData {
  cities: SimpleCityData[];
  culturalContent: SimpleCulturalData[];
  translations: SimpleTranslationData[];
  streetFood: SimpleFoodData[];
  lastUpdated: Date;
}

export class FallbackService {
  private static instance: FallbackService;
  private fallbackData: FallbackData;
  private isInitialized: boolean = false;

  private constructor() {
    this.fallbackData = {
      cities: [],
      culturalContent: [],
      translations: [],
      streetFood: [],
      lastUpdated: new Date()
    };
  }

  public static getInstance(): FallbackService {
    if (!FallbackService.instance) {
      FallbackService.instance = new FallbackService();
    }
    return FallbackService.instance;
  }

  /**
   * Initialize fallback data with essential information
   */
  public async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Load essential city data
      this.fallbackData.cities = [
        {
          name: 'Mumbai',
          population: 12442373,
          tier: 1,
          coordinates: { lat: 19.0760, lng: 72.8777 }
        },
        {
          name: 'Pune',
          population: 3124458,
          tier: 1,
          coordinates: { lat: 18.5204, lng: 73.8567 }
        },
        {
          name: 'Nashik',
          population: 1486973,
          tier: 2,
          coordinates: { lat: 19.9975, lng: 73.7898 }
        },
        {
          name: 'Aurangabad',
          population: 1175116,
          tier: 2,
          coordinates: { lat: 19.8762, lng: 75.3433 }
        },
        {
          name: 'Nagpur',
          population: 2405421,
          tier: 2,
          coordinates: { lat: 21.1458, lng: 79.0882 }
        },
        {
          name: 'Kolhapur',
          population: 549236,
          tier: 3,
          coordinates: { lat: 16.7050, lng: 74.2433 }
        }
      ];

      // Load comprehensive Maharashtra cultural content
      this.fallbackData.culturalContent = [
        {
          region: 'Mumbai',
          culturalIdentity: {
            theme: 'Diversity, Entrepreneurship, Bollywood Dreams, Modern India',
            values: ['Hardwork', 'Ambition', 'Meritocracy', 'Speed'],
            attitude: 'Mumbai spirit - inclusive, accepting, forward-thinking',
            workCulture: '24/7 city, never sleeps, fast-paced lifestyle'
          },
          traditions: [
            {
              name: 'Dahi Handi (Janmashtami)',
              description: 'Young people break earthen pots suspended high (Krishna tradition)',
              practicalGuidance: ['Join community celebrations', 'Watch from safe distance', 'Participate respectfully'],
              culturalContext: 'Celebrates Lord Krishna\'s playful nature',
              communityValues: ['Team spirit', 'Community bonding', 'Youth participation']
            },
            {
              name: 'Street Food Culture',
              description: 'Integral to identity (vada pav, pav bhaji street vendors as institutions)',
              practicalGuidance: ['Try food from busy stalls', 'Carry small change', 'Eat with your right hand'],
              culturalContext: 'Street food vendors are cultural institutions',
              communityValues: ['Accessibility', 'Democratic eating', 'Local entrepreneurship']
            },
            {
              name: 'Multi-faith Celebrations',
              description: 'Eid, Christmas, Diwali celebrated together with street decorations',
              practicalGuidance: ['Participate in all festivals', 'Respect all religions equally', 'Join street celebrations'],
              culturalContext: 'Religious harmony and inclusivity',
              communityValues: ['Religious tolerance', 'Unity in diversity', 'Secular celebrations']
            }
          ],
          festivals: [
            {
              name: 'Ganesh Immersion',
              description: 'Grand processions, street celebrations, communal gatherings',
              significance: 'Brings communities together across religious lines',
              seasonality: 'August-September'
            },
            {
              name: 'Navratri Garba',
              description: 'Community dance celebrations (especially in specific neighborhoods)',
              significance: 'Celebrates divine feminine energy through dance',
              seasonality: 'September-October'
            }
          ],
          neighborhoods: [
            { name: 'Colaba', character: 'Colonial heritage, artist community, bohemian vibes' },
            { name: 'Bandra', character: 'Young, progressive, Bollywood influence, nightlife' },
            { name: 'Fort', character: 'Business hub, corporate culture, formal atmosphere' },
            { name: 'Dharavi', character: 'Entrepreneurial spirit, hardworking communities, authentic Mumbai' },
            { name: 'Dadar', character: 'Middle-class values, conservative pockets, family-oriented' }
          ]
        },
        {
          region: 'Pune',
          culturalIdentity: {
            theme: 'Education, Spirituality, Culture, Innovation, Youth',
            values: ['Learning mindset', 'Spiritual exploration', 'Cultural appreciation', 'Simplicity'],
            attitude: 'Educational hub with spiritual consciousness',
            workCulture: 'IT innovation with traditional values'
          },
          traditions: [
            {
              name: 'Aarti at Temples',
              description: 'Morning & evening prayers important (Shaniwar Wada temple)',
              practicalGuidance: ['Attend morning/evening prayers', 'Follow temple dress codes', 'Participate respectfully'],
              culturalContext: 'Deep spiritual connection in daily life',
              communityValues: ['Spiritual discipline', 'Community worship', 'Traditional values']
            },
            {
              name: 'Misal Pav Heritage',
              description: 'Eating Misal Pav is daily ritual, vendor relationships strong',
              practicalGuidance: ['Try different misal vendors', 'Build relationships with vendors', 'Appreciate spice levels'],
              culturalContext: 'Food as cultural identity and social bonding',
              communityValues: ['Local loyalty', 'Culinary pride', 'Community relationships']
            },
            {
              name: 'Book Reading Culture',
              description: 'Literary culture, book clubs, author discussions common',
              practicalGuidance: ['Join book clubs', 'Attend literary events', 'Engage in intellectual discussions'],
              culturalContext: 'Education and literature deeply valued',
              communityValues: ['Intellectual curiosity', 'Cultural refinement', 'Knowledge sharing']
            }
          ],
          festivals: [
            {
              name: 'Ganesh Chaturthi',
              description: 'Pandal hopping (visiting multiple Ganesh installations), sweet distribution',
              significance: 'Community bonding through religious celebration',
              seasonality: 'August-September'
            },
            {
              name: 'Guru\'s Birthday',
              description: 'Many ashrams celebrate (Osho influence)',
              significance: 'Spiritual teacher reverence and learning',
              seasonality: 'Various times'
            }
          ]
        },
        {
          region: 'Nashik',
          culturalIdentity: {
            theme: 'Spirituality, Pilgrimage, Harvest, Wine, Sacred River',
            values: ['Spiritual dedication', 'Agricultural pride', 'Hospitality', 'Simplicity'],
            attitude: 'Religious traditions paramount with agricultural roots',
            workCulture: 'Seasonal awareness with wine and farming tradition'
          },
          traditions: [
            {
              name: 'Godavari Worship',
              description: 'Daily prayers at ghats (river bathing areas)',
              practicalGuidance: ['Participate in morning prayers', 'Respect river sanctity', 'Follow bathing rituals'],
              culturalContext: 'River reverence as spiritual practice',
              communityValues: ['Environmental respect', 'Spiritual discipline', 'Water conservation'],
              donts: ['Don\'t litter in Godavari', 'Don\'t disrespect river sanctity']
            },
            {
              name: 'Wine Festivals',
              description: 'Annual celebrations, vineyard tours, tasting events',
              practicalGuidance: ['Participate in harvest celebrations', 'Learn wine culture', 'Support local vineyards'],
              culturalContext: 'Modern wine culture with traditional farming',
              communityValues: ['Agricultural innovation', 'Cultural adaptation', 'Economic development']
            },
            {
              name: 'Temple Rituals',
              description: 'Daily prayers significant (Trimbakeshwar, Kalaram temples)',
              practicalGuidance: ['Follow strict temple etiquette', 'Dress modestly', 'Remove shoes'],
              culturalContext: 'One of 4 sacred pilgrimage sites in India',
              communityValues: ['Religious devotion', 'Pilgrimage hospitality', 'Sacred traditions'],
              donts: ['Don\'t mock religious beliefs', 'Don\'t dress casually in temples']
            }
          ],
          festivals: [
            {
              name: 'Maha Shivaratri Pilgrimage',
              description: 'Massive gathering, devotional atmosphere, night-long vigil',
              significance: 'Major pilgrimage bringing millions of devotees',
              seasonality: 'February-March'
            },
            {
              name: 'Harvest Festivals',
              description: 'Celebrate grape harvest (Sept-Feb season)',
              significance: 'Agricultural prosperity and community celebration',
              seasonality: 'September-February'
            }
          ]
        },
        {
          region: 'Aurangabad',
          culturalIdentity: {
            theme: 'Hindu-Muslim Harmony, History, Crafts, Cave Heritage',
            values: ['Religious tolerance', 'Artisan pride', 'Historical awareness', 'Community harmony'],
            attitude: 'Communal harmony with historical consciousness',
            workCulture: 'Craft traditions with modern tourism'
          },
          traditions: [
            {
              name: 'Himroo Weaving',
              description: 'Ancient fabric craft, family businesses',
              practicalGuidance: ['Visit weaving workshops', 'Learn about techniques', 'Support artisan families'],
              culturalContext: 'Centuries-old craft tradition passed through generations',
              communityValues: ['Artisan pride', 'Cultural preservation', 'Family traditions'],
              donts: ['Don\'t touch artisans\' work without permission']
            },
            {
              name: 'Community Iftar',
              description: 'During Ramzan, public feasting traditions',
              practicalGuidance: ['Participate respectfully', 'Join community meals', 'Respect fasting periods'],
              culturalContext: 'Muslim community traditions shared with all',
              communityValues: ['Religious inclusivity', 'Community sharing', 'Interfaith harmony'],
              donts: ['Don\'t eat meat openly during Ramzan']
            },
            {
              name: 'Cave Worship',
              description: 'Spiritual reverence for ancient caves',
              practicalGuidance: ['Treat caves with reverence', 'Follow guide instructions', 'Maintain silence'],
              culturalContext: 'Ancient Buddhist heritage sites',
              communityValues: ['Historical preservation', 'Spiritual respect', 'Cultural heritage'],
              donts: ['Don\'t photograph sacred cave areas without permission']
            }
          ],
          festivals: [
            {
              name: 'Eid Celebrations',
              description: 'Massive festive atmosphere (Muslim community large)',
              significance: 'Major religious celebration with community participation',
              seasonality: 'Lunar calendar based'
            },
            {
              name: 'Temple Festivals',
              description: 'Ganesh Chaturthi, Diwali celebrated grandly',
              significance: 'Hindu traditions celebrated with Muslim community participation',
              seasonality: 'Various times'
            }
          ]
        },
        {
          region: 'Nagpur',
          culturalIdentity: {
            theme: 'Wrestling Tradition, Sports, Agriculture (Oranges), Ambedkar Legacy',
            values: ['Physical fitness', 'Martial discipline', 'Agricultural connection', 'Social equality'],
            attitude: 'Wrestling legacy with sports consciousness',
            workCulture: 'Central location mentality with community strength'
          },
          traditions: [
            {
              name: 'Wrestling Tournaments',
              description: 'Year-round, community celebrations',
              practicalGuidance: ['Watch matches respectfully', 'Understand techniques', 'Appreciate skill'],
              culturalContext: 'Wrestling schools (Akhadas) produce national champions',
              communityValues: ['Physical excellence', 'Disciplined training', 'Community pride'],
              donts: ['Don\'t disrespect wrestling tradition', 'Don\'t mock physical fitness']
            },
            {
              name: 'Orange Harvest Celebration',
              description: 'Sept-Feb season, local pride',
              practicalGuidance: ['Buy directly from farmers', 'Appreciate quality', 'Support local economy'],
              culturalContext: 'Orange capital identity with agricultural pride',
              communityValues: ['Agricultural heritage', 'Local economy', 'Seasonal awareness'],
              donts: ['Don\'t bargain for oranges during season']
            },
            {
              name: 'Deekshabhoomi Pilgrimages',
              description: 'Buddhist site, conversion anniversary celebrations',
              practicalGuidance: ['Show respect to Buddhist pilgrims', 'Learn about social justice', 'Understand historical significance'],
              culturalContext: 'Dr. Ambedkar\'s Buddhist conversion site',
              communityValues: ['Social equality', 'Religious freedom', 'Historical significance'],
              donts: ['Don\'t disrespect Ambedkar legacy']
            }
          ],
          festivals: [
            {
              name: 'Sports Events',
              description: 'Wrestling matches, kabaddi tournaments attended by masses',
              significance: 'Community celebration of physical excellence',
              seasonality: 'Year-round'
            },
            {
              name: 'Ganesh Chaturthi',
              description: 'Grand processions, community pandals',
              significance: 'Religious celebration with community participation',
              seasonality: 'August-September'
            }
          ]
        },
        {
          region: 'Kolhapur',
          culturalIdentity: {
            theme: 'Warriors, Wrestling, Spice, Palace Culture, Martial Pride',
            values: ['Warrior mentality', 'Wrestling as religion', 'Martial discipline', 'Family honor'],
            attitude: 'Royal traditions with warrior heritage',
            workCulture: 'Wrestling dominance with palace culture'
          },
          traditions: [
            {
              name: 'Wrestling Tournaments',
              description: 'Annual events, community gatherings',
              practicalGuidance: ['Watch matches silently', 'Understand techniques', 'Applaud skill'],
              culturalContext: 'Multiple Olympic wrestlers from this region',
              communityValues: ['Martial excellence', 'Physical strength', 'Competitive spirit'],
              donts: ['Don\'t disrespect wrestlers', 'Don\'t visit wrestling schools without permission']
            },
            {
              name: 'Tambda Rassa Feasts',
              description: 'Weddings & celebrations feature spicy signature curry',
              practicalGuidance: ['Accept spicy food gracefully', 'Don\'t refuse offerings', 'Appreciate heat levels'],
              culturalContext: 'Kolhapuri cuisine famous for heat & intensity',
              communityValues: ['Culinary pride', 'Spice tolerance', 'Hospitality'],
              donts: ['Don\'t show fear of spice', 'Don\'t refuse food offerings']
            },
            {
              name: 'Martial Discipline',
              description: 'Wrestling training starts young, family tradition',
              practicalGuidance: ['Respect training schedules', 'Understand dedication required', 'Support young wrestlers'],
              culturalContext: 'Wrestling considered sacred, training rigorous',
              communityValues: ['Disciplined training', 'Family traditions', 'Physical excellence'],
              donts: ['Don\'t question spice levels of food']
            }
          ],
          festivals: [
            {
              name: 'Mahalakshmi Temple Fair',
              description: 'Annual pilgrimage, crowded celebrations',
              significance: 'Goddess devotion with royal grandeur',
              seasonality: 'Various times'
            }
          ]
        }
      ];

      // Load comprehensive Maharashtra slang translations
      this.fallbackData.translations = [
        // Core Maharashtra Slang (Used Across All Cities)
        {
          englishText: 'Chalega',
          marathiText: 'चलेगा',
          hindiText: 'चलेगा',
          pronunciation: 'Chuh-lay-guh',
          category: 'core_slang',
          meaning: 'It will work / It\'s okay / Let\'s go with it',
          context: 'Flexible, optimistic attitude; accepting approximate solutions',
          culturalSignificance: 'Defines Maharashtra\'s adaptable mindset',
          usageFrequency: 'Very high - heard everywhere daily',
          toneVariations: {
            formal: 'Ye sahi hoga (This will be fine)',
            casual: 'Chalega na? (Should be okay, right?)',
            friendly: 'Bhai, chalega yaar! (Come on, it\'ll work out!)',
            humorous: 'Chalega... kal dekh lenge (It\'ll work... we\'ll see tomorrow!)'
          },
          usageExamples: [
            'Hotel fully booked? "Chalega, koi aur hotel dhundo" (Okay, find another hotel)',
            'Train delayed? "Chalega, traffic se bach jayenge" (Fine, we\'ll avoid traffic)',
            'Food imperfect? "Chalega, khao" (It\'s okay, eat it)'
          ],
          regionalVariations: {
            mumbai: 'Very common (fast-paced, solution-oriented culture)',
            nashik: 'Common (relaxed, spiritual attitude)',
            kolhapur: 'Less common (more strict, traditional approach)',
            alibaug: 'Very common (beach relaxation mindset)'
          },
          whenToUse: 'Getting late? Adjustment needed? Use chalega!',
          whenToAvoid: 'Serious situations (legal, medical, safety issues)'
        },
        {
          englishText: 'Jugaad',
          marathiText: 'जुगाड़',
          hindiText: 'जुगाड़',
          pronunciation: 'Joo-gaad',
          category: 'core_slang',
          meaning: 'Creative problem-solving / Quick solution / Makeshift arrangement',
          context: 'Indian innovation - finding unconventional solutions with limited resources',
          culturalSignificance: 'Core to Indian entrepreneurship & resourcefulness',
          toneVariations: {
            formal: 'Samadhan nikal diya (We found a solution)',
            casual: 'Jugaad kar lenge (We\'ll manage something)',
            friendly: 'Bhai, jugaad karte hain! (Come on, let\'s figure it out!)',
            humorous: 'Ye jugaad toh Bollywood mein dikhai dega (This solution seems from a movie!)'
          },
          usageExamples: [
            'AC broken? "Jugaad karte hain, fan laga do" (Let\'s fix it - turn on the fan)',
            'No transport? "Jugaad kar, kisi ka bike maang le" (Solve it - borrow someone\'s bike)',
            'Item unavailable? "Jugaad kar, dosra le de" (Figure it out - give them an alternative)'
          ],
          regionalVariations: {
            nagpur: 'Very common (entrepreneurial IT culture)',
            baramati: 'Very common (agricultural innovation)',
            pune: 'Common (startup mindset)',
            kolhapur: 'Less common (traditional approach)'
          },
          whenToUse: 'Problem-solving, innovation discussions, entrepreneurship',
          whenToAvoid: 'Formal situations, serious/legal matters'
        },
        {
          englishText: 'Pakka',
          marathiText: 'पक्का',
          hindiText: 'पक्का',
          pronunciation: 'Puck-kuh',
          category: 'core_slang',
          meaning: 'Solid / Genuine / Permanent / Sure / Authentic',
          context: 'Quality assurance, trust, reliability',
          culturalSignificance: 'Trust & authenticity valued in commerce & relationships',
          toneVariations: {
            formal: 'Pakka guarantee hai (It\'s a solid guarantee)',
            casual: 'Pakka bol, acha hoga? (Promise it\'ll be good?)',
            friendly: 'Bhai, pakka deal! (Brother, it\'s a solid deal!)',
            humorous: 'Ye pakka hai... abhi ke liye (This is solid... for now!)'
          },
          usageExamples: [
            'Quality assurance? "Pakka, jhooth nahi bolega" (He\'s genuine, won\'t lie)',
            'Building material? "Pakka cement lagana" (Use solid cement)',
            'Promise-making? "Pakka ek pal mein aa jayunga" (I promise I\'ll come in a moment)',
            'Relationship trust? "Ye banda pakka hai" (This guy is trustworthy)'
          ],
          regionalVariations: {
            all_cities: 'Universal usage, consistently understood',
            kolhapur_nashik: 'Extra emphasis (warrior/spiritual trustworthiness)',
            mumbai: 'Common but faster pace'
          },
          whenToUse: 'Quality checking, trust-building, guarantees',
          whenToAvoid: 'Never - appropriate everywhere'
        },
        {
          englishText: 'Arre',
          marathiText: 'अरे',
          hindiText: 'अरे',
          pronunciation: 'Ar-eh',
          category: 'core_slang',
          meaning: 'Interjection expressing emphasis, surprise, or casual greeting',
          context: 'Emotion amplifier - used frequently in conversations',
          culturalSignificance: 'Casual, friendly register; marks informal speech',
          toneVariations: {
            formal: 'Not used (too casual for formal settings)',
            casual: 'Arre, kya bolti ho? (Hey, what are you saying?)',
            friendly: 'Arre bhai, sab theek? (Hey buddy, all good?)',
            humorous: 'Arre wa! Ye toh amazing hai! (Wow! This is amazing!)'
          },
          usageExamples: [
            'Greeting friend: "Arre, tu aaya!" (Hey, you\'re here!)',
            'Express surprise: "Arre, ye toh unexpected tha!" (Whoa, that was unexpected!)',
            'Get attention: "Arre, sun to!" (Hey, listen!)',
            'Emphatic agreement: "Arre, bilkul sahi kaha!" (Absolutely right!)'
          ],
          regionalVariations: {
            all_cities: 'Universal, very frequent',
            kolhapur: 'Emphasizes strength ("Arre, majak mat kar!")',
            alibaug: 'Relaxed ("Arre, relax")'
          },
          whenToUse: 'Informal conversations, among friends, casual settings',
          whenToAvoid: 'Formal business meetings, respect-requiring situations'
        },

        // Market & Shopping Slang
        {
          englishText: 'Kya Dam Hoga?',
          marathiText: 'क्या दाम होगा?',
          hindiText: 'क्या दाम होगा?',
          pronunciation: 'Kya dum huh-guh?',
          category: 'market_shopping',
          meaning: 'What\'s the price? / How much does this cost?',
          context: 'Market bargaining, shopping',
          culturalSignificance: 'Bargaining is expected & welcomed in traditional markets',
          toneVariations: {
            formal: 'Is item ka dam kya hai? (What is the price of this item?)',
            casual: 'Kitne ka hai? (How much?)',
            friendly: 'Bhai, ye kitne ka diye? (Brother, what are you asking for this?)',
            humorous: 'Is dhanda se toh amir hone ka hai! (With this pricing, you\'ll become rich!)'
          },
          bargainingFollowUps: [
            'Thoda kam kar do (Give it for less)',
            'Ye toh bohot mahnga hai (This is very expensive)',
            'Dosra dukan mein sasta hai (It\'s cheaper at another shop)',
            'Mujhe sirf ₹50 hai (I only have ₹50)',
            'Last price kya hai? (What\'s your final price?)'
          ],
          regionalVariations: {
            mumbai: 'Fast-paced "Ye kitne ka?" (Direct, quick)',
            nashik: 'Relaxed, friendly bargaining',
            kolhapur: 'Firm prices, less bargaining expected',
            baramati: 'Friendly negotiation'
          },
          whenToUse: 'Street markets, shops, street vendors',
          whenToAvoid: 'Fixed-price modern shops, malls (pre-set prices)',
          culturalNote: 'Offer 20-30% less than asking price. It\'s a friendly interaction, not aggressive. Smile and be respectful. Accept final price gracefully.'
        },
        {
          englishText: 'Aakhri Dam',
          marathiText: 'आखरी दाम',
          hindiText: 'आखरी दाम',
          pronunciation: 'Aah-kree dum',
          category: 'market_shopping',
          meaning: 'Final price / Last offer / Bottom price',
          context: 'Bargaining conclusion',
          culturalSignificance: 'Respecting negotiation process',
          toneVariations: {
            formal: 'Ye mera final offer hai (This is my final offer)',
            casual: 'Aakhri dam ₹200, usse kam nahi (₹200 final, no less)',
            friendly: 'Bhai, ₹200 aakhri dam, shukriya (Brother, ₹200 final price, thank you)',
            humorous: 'Ye mere aakhri paise hain! (This is literally my last money!)'
          },
          usageExamples: [
            'Setting boundary: "₹500 aakhri dam, negotiate mat kar" (₹500 final, don\'t bargain)',
            'Accepting: "Theek hai aakhri dam, pakka?" (Okay, this is final, promise?)',
            'Walking away: "Aakhri dam isse zyada de sakta hoon" (I can\'t offer more than this)'
          ],
          whenToUse: 'When concluding bargaining',
          whenToAvoid: 'If you plan to negotiate further (loses credibility)'
        },

        // Food & Dining Slang
        {
          englishText: 'Ye Kya Hota Hai?',
          marathiText: 'ये क्या होता है?',
          hindiText: 'ये क्या होता है?',
          pronunciation: 'Yay kya huh-tuh hi?',
          category: 'food_dining',
          meaning: 'What is this? / What\'s this dish?',
          context: 'Asking about unfamiliar food',
          culturalSignificance: 'Curiosity appreciated, locals love explaining food',
          toneVariations: {
            formal: 'Is dish ka naam kya hai? (What is this dish called?)',
            casual: 'Ye kya hai? (What\'s this?)',
            friendly: 'Bhai, ye specialty kya hai? (Brother, what\'s the specialty here?)',
            humorous: 'Ye toh chemistry experiment lagta hai! (This looks like a chemistry experiment!)'
          },
          relatedPhrases: [
            'Isme kya dala hai? (What\'s in this?)',
            'Ye ghar par banate ho? (Do you make this at home?)',
            'Ye kahan ka special hai? (What region is this from?)',
            'Pehli baar dekh raha hoon (First time seeing this)'
          ],
          commonResponses: [
            'Ye Marathi special hai (This is a Marathi special)',
            'Ye traditional recipe hai (This is traditional)',
            'Isme mirch bohat hai (There\'s lots of chili in this)',
            'Ye sweet dish hai (This is sweet)'
          ],
          whenToUse: 'When exploring new food, ordering unfamiliar dishes',
          whenToAvoid: 'When you\'ve eaten the dish before'
        },
        {
          englishText: 'Maza Aa Gaya',
          marathiText: 'मजा आ गया',
          hindiText: 'मजा आ गया',
          pronunciation: 'Muh-za aa guh-yuh',
          category: 'food_dining',
          meaning: 'That was delicious / I enjoyed it / It was fun',
          context: 'Complimenting food or experience',
          culturalSignificance: 'Appreciation valued; chef/vendor pleased by this',
          toneVariations: {
            formal: 'Bohot badhiya taste tha (The taste was very good)',
            casual: 'Bohot acha tha! (Very good!)',
            friendly: 'Bhai, maza aa gaya! Shukriya (Brother, that was delicious! Thanks)',
            humorous: 'Ye toh Taj Mahal jitna famous hona chahiye! (This should be as famous as Taj Mahal!)'
          },
          usageExamples: [
            'Complimenting vendor: "Misal toh ekdum maza aa gaya!" (The misal was absolutely delicious!)',
            'Complimenting cook: "Khana bohot accha banya, shukriya!" (Food was very good, thanks!)',
            'Complimenting restaurant: "Ye restaurant toh famous hona chahiye" (This restaurant should be famous)'
          ],
          relatedPhrases: [
            'Bohot swaadi tha (Very tasty)',
            'Recipe toh ekdum perfect hai (The recipe is perfect)',
            'Fir se banao, aur lao (Make it again, bring more)',
            'Teri cooking toh acha hai (Your cooking is good)'
          ],
          whenToUse: 'After enjoying food, complimenting vendors',
          whenToAvoid: 'When food was bad (don\'t force it)'
        },

        // Transportation Slang
        {
          englishText: 'Kitne Mein Jayega?',
          marathiText: 'कितने में जाएगा?',
          hindiText: 'कितने में जाएगा?',
          pronunciation: 'Kit-nay mein jy-guh?',
          category: 'transportation',
          meaning: 'How much will it cost to go there?',
          context: 'Auto-rickshaw & taxi negotiations',
          culturalSignificance: 'Negotiation expected for non-metered rides',
          toneVariations: {
            formal: 'Is jagah ke liye kitna denge aap? (How much do you charge for this place?)',
            casual: 'Kitne mein? (How much?)',
            friendly: 'Bhai, ye jagah kitne mein? (Brother, how much for that place?)',
            humorous: 'Mere poore mahine ka paisa to yehi hai! (That\'s my entire monthly salary!)'
          },
          usageExamples: [
            'Ye toh bohot zyada (That\'s too much)',
            'Dosra auto mein ₹50 de deta hai (Another auto will do it for ₜ50)',
            'Aakhri dam kya hai? (What\'s your final price?)',
            'Meter lagao na (Use the meter)'
          ],
          autoRickshawTerms: {
            meterChalan: 'Using meter (official rate)',
            negotiate: 'Outside meter negotiation',
            meterKarDe: 'Switch on the meter',
            aakriRate: 'Final agreed price'
          },
          regionalVariations: {
            mumbai: 'Meters common, less negotiation',
            nashik_kolhapur: 'Negotiation expected',
            pune: 'Mix of meter and negotiation',
            alibaug: 'Friendly negotiation'
          },
          whenToUse: 'Non-metered auto-rickshaws, long-distance taxis',
          whenToAvoid: 'Metered taxis (use meter instead)',
          culturalNote: 'Always negotiate before boarding (not after). Smile and be friendly. Walk away if price is unfair (many others available). Don\'t pay more than ₹30-50 per 5km in most cities.'
        },
        {
          englishText: 'Meter Chalao',
          marathiText: 'मीटर चलाओ',
          hindiText: 'मीटर चलाओ',
          pronunciation: 'Mee-tar chuh-lao',
          category: 'transportation',
          meaning: 'Turn on the meter / Use the meter',
          context: 'Requesting fair pricing in metered cabs',
          culturalSignificance: 'Anti-corruption, transparency expected',
          toneVariations: {
            formal: 'Kripaya meter on kar dijiye (Please turn on the meter)',
            casual: 'Meter lagao na (Switch on the meter)',
            friendly: 'Bhai, meter chalao, sab theek ho jayega (Brother, use meter, everything will be fine)',
            humorous: 'Meter nahi tha? Fix karo! (The meter wasn\'t working? Fix it!)'
          },
          usageExamples: [
            'Entering taxi: "Meter chalao" (Turn on meter)',
            'Noticing meter off: "Meter nahi chal raha?" (The meter isn\'t working?)',
            'Being diplomatic: "Meter lagao bhai, meri budget hai" (Use meter brother, I have a budget)'
          ],
          driverRefusalResponses: [
            'Driver: "Meter nahi chalta" (Meter is broken)',
            'Response: "Toh fixed rate de" (Then give a fixed rate) or find another taxi',
            'If rate seems unfair, don\'t board'
          ],
          whenToUse: 'All official taxis, cabs in cities',
          whenToAvoid: 'Pre-negotiated deals (agreed price overrides meter)',
          culturalNote: 'Meters in major cities (Mumbai, Pune, Aurangabad). Respect for fair pricing system. Drivers appreciate honesty.'
        },

        // Social Interaction Slang
        {
          englishText: 'Namaste',
          marathiText: 'नमस्ते',
          hindiText: 'नमस्ते',
          pronunciation: 'Nuh-mus-tay',
          category: 'social_interaction',
          meaning: 'Hello / Goodbye / Respectful greeting',
          context: 'All situations, most respectful greeting',
          culturalSignificance: 'Ancient Sanskrit greeting; "I bow to you"',
          usageLevels: {
            elders: 'Namaste uncle/aunty (Most respectful)',
            peers: 'Namaste (Friendly)',
            casualFriends: 'Namaste yaar (With warmth)',
            goodbye: 'Namaste (While leaving)'
          },
          handGesture: 'Palms together at chest level, slight bow',
          whenToUse: 'Meeting anyone, showing respect, formal situations',
          whenToAvoid: 'Never inappropriate - always respectful',
          culturalNote: 'Universal greeting across all religions and regions in Maharashtra'
        },

        // Basic Essential Phrases
        {
          englishText: 'Hello',
          marathiText: 'नमस्कार',
          hindiText: 'नमस्ते',
          pronunciation: 'Namaskar / Namaste',
          category: 'greeting'
        },
        {
          englishText: 'Thank you',
          marathiText: 'धन्यवाद',
          hindiText: 'धन्यवाद',
          pronunciation: 'Dhanyawad',
          category: 'greeting'
        },
        {
          englishText: 'How much does this cost?',
          marathiText: 'याची किंमत किती आहे?',
          hindiText: 'इसकी कीमत कितनी है?',
          pronunciation: 'Yaachi kimmat kiti aahe? / Iski keemat kitni hai?',
          category: 'shopping'
        },
        {
          englishText: 'Bas',
          marathiText: 'बस',
          hindiText: 'बस',
          pronunciation: 'Buss',
          category: 'core_slang',
          meaning: 'Just / Only / That\'s it / Enough / Stop',
          context: 'Limitation, conclusion, emphasis',
          culturalSignificance: 'Marks finality and simplicity',
          toneVariations: {
            formal: 'Bass itna hi (Just this much)',
            casual: 'Bass kar, ab rukh ja (Stop, end it now)',
            friendly: 'Bass yaar, ab maan ja (Come on buddy, accept this now)',
            humorous: 'Bass, ab aur kuch nahi sunna (Done, I don\'t want to hear anymore!)'
          },
          usageExamples: [
            'Setting limit: "Bass ₹500, usse zyada nahi dunga" (Just 500, no more)',
            'Finishing topic: "Bass, ab is baare mein mat bolna" (That\'s it, don\'t talk about it)',
            'Stopping action: "Bass, yahan akar ruk ja" (Stop here)',
            'Simplifying: "Bass ek simple baat hai" (It\'s just one simple thing)'
          ],
          regionalVariations: {
            all_cities: 'Universally understood',
            kolhapur: 'Assertive ("Bass, definitely nahi!")',
            nashik: 'Peaceful ("Bass, shaanti se suno")'
          },
          whenToUse: 'Setting limits, concluding discussions, stopping actions',
          whenToAvoid: 'When you want to continue discussion'
        },
        {
          englishText: 'Thik Hai',
          marathiText: 'ठीक है',
          hindiText: 'ठीक है',
          pronunciation: 'Theek hi',
          category: 'core_slang',
          meaning: 'Okay / Alright / Agreed / Fine / Sounds good',
          context: 'Acceptance, agreement, moving forward',
          culturalSignificance: 'Social smoothness, conflict avoidance',
          toneVariations: {
            formal: 'Theek hai, bilkul (Okay, absolutely)',
            casual: 'Theek hai na? (Okay, right?)',
            friendly: 'Theek hai bhai, chalte hain (Okay buddy, let\'s go)',
            humorous: 'Thik hai... par tera plan badi risky lagta hai (Okay... but your plan seems risky!)'
          },
          usageExamples: [
            'Accept plan: "Theek hai, chalo 5 bajey" (Okay, let\'s go at 5)',
            'Agree to price: "Theek hai, ye price sahi hai" (Okay, this price is right)',
            'Accept apology: "Theek hai, koe baat nahi" (Fine, no problem)',
            'Move past issue: "Theek hai, ab aage chalte hain" (Okay, let\'s move on)'
          ],
          regionalVariations: {
            all_cities: 'Universal',
            mumbai: 'Quick, businesslike ("Theek hai, next!")',
            nashik: 'Spiritual acceptance ("Theek hai, jo hoga")'
          },
          whenToUse: 'Agreeing, moving forward, acceptance',
          whenToAvoid: 'When you disagree (misleading agreement seen as rude)'
        },
        {
          englishText: 'Bewakoof',
          marathiText: 'बेवकूफ',
          hindiText: 'बेवकूफ',
          pronunciation: 'Bay-vuh-koof',
          category: 'social_interaction',
          meaning: 'Foolish / Stupid / Silly person / Idiot',
          context: 'Lighthearted criticism or friendly teasing',
          culturalSignificance: 'Playful insult, not meant to seriously offend',
          toneVariations: {
            formal: 'Not used (too casual)',
            casual: 'Ye toh bilkul bewakoof idea hai (That\'s a silly idea)',
            friendly: 'Tum toh bilkul bewakoof ho! Hehehe (You\'re such a goof!)',
            humorous: 'Bewakoof ka exam lote, toh tu top karega (If there was a stupidity exam, you\'d rank first!)'
          },
          usageExamples: [
            'Teasing friend: "Bewakoof, ye toh sab ko pata tha!" (Silly, everyone knew that!)',
            'Criticizing decision: "Ye bewakoof kaam mat kar" (Don\'t do this stupid thing)',
            'Joking around: "Bewakoof hai tu!" (You\'re such a goofball!)'
          ],
          regionalVariations: {
            all_cities: 'Universally understood',
            kolhapur: 'Stronger emphasis ("Bewakoof! Kya kar raha hai?")',
            pune: 'Lighter, joking tone'
          },
          whenToUse: 'With friends, teasing, lighthearted context',
          whenToAvoid: 'Strangers, serious situations, formal settings (offensive)'
        }
      ];

      // Load essential street food data
      this.fallbackData.streetFood = [
        {
          name: 'Vada Pav',
          localName: 'वडा पाव',
          description: 'Deep-fried potato dumpling served in a bread bun',
          ingredients: ['Potato', 'Gram flour', 'Bread bun', 'Chutneys']
        },
        {
          name: 'Misal Pav',
          localName: 'मिसळ पाव',
          description: 'Spicy curry made of sprouted moth beans served with bread',
          ingredients: ['Sprouted moth beans', 'Spices', 'Onions', 'Bread']
        }
      ];

      this.fallbackData.lastUpdated = new Date();
      this.isInitialized = true;

      console.log('✅ Fallback service initialized with essential data');
    } catch (error) {
      console.error('❌ Failed to initialize fallback service:', error);
      throw error;
    }
  }

  /**
   * Get fallback city information
   */
  public getFallbackCities(): SimpleCityData[] {
    return this.fallbackData.cities;
  }

  /**
   * Get fallback city by name
   */
  public getFallbackCity(name: string): SimpleCityData | null {
    const city = this.fallbackData.cities.find(
      c => c.name?.toLowerCase() === name.toLowerCase()
    );
    return city || null;
  }

  /**
   * Get fallback cultural content
   */
  public getFallbackCulturalContent(region?: string): SimpleCulturalData[] {
    if (region) {
      return this.fallbackData.culturalContent.filter(
        c => c.region?.toLowerCase() === region.toLowerCase()
      );
    }
    return this.fallbackData.culturalContent;
  }

  /**
   * Get fallback translations
   */
  public getFallbackTranslations(category?: string): SimpleTranslationData[] {
    if (category) {
      return this.fallbackData.translations.filter(
        t => t.category?.toLowerCase() === category.toLowerCase()
      );
    }
    return this.fallbackData.translations;
  }

  /**
   * Search fallback translations
   */
  public searchFallbackTranslations(query: string): SimpleTranslationData[] {
    const searchTerm = query.toLowerCase();
    return this.fallbackData.translations.filter(t =>
      t.englishText?.toLowerCase().includes(searchTerm) ||
      t.marathiText?.toLowerCase().includes(searchTerm) ||
      t.hindiText?.toLowerCase().includes(searchTerm)
    );
  }

  /**
   * Get fallback street food information
   */
  public getFallbackStreetFood(): SimpleFoodData[] {
    return this.fallbackData.streetFood;
  }

  /**
   * Search fallback street food
   */
  public searchFallbackStreetFood(query: string): SimpleFoodData[] {
    const searchTerm = query.toLowerCase();
    return this.fallbackData.streetFood.filter(f =>
      f.name?.toLowerCase().includes(searchTerm) ||
      f.description?.toLowerCase().includes(searchTerm) ||
      f.localName?.toLowerCase().includes(searchTerm)
    );
  }

  /**
   * Get fallback error messages
   */
  public getFallbackErrorMessage(context: string): string {
    const messages: Record<string, string> = {
      'database': 'We\'re experiencing temporary database issues. Please try again in a few moments.',
      'external_api': 'External services are temporarily unavailable. We\'re showing cached information.',
      'network': 'Network connectivity issues detected. Showing offline content.',
      'search': 'Search service is temporarily unavailable. Try browsing by category.',
      'translation': 'Translation service is offline. Showing basic phrase translations.',
      'traffic': 'Real-time traffic data is unavailable. Route information may not be current.',
      'general': 'Some features are temporarily unavailable. We\'re working to restore full functionality.'
    };

    return messages[context] || messages['general'];
  }

  /**
   * Check if service is in fallback mode
   */
  public isInFallbackMode(): boolean {
    return this.isInitialized;
  }

  /**
   * Get fallback data statistics
   */
  public getFallbackStats(): {
    cities: number;
    culturalContent: number;
    translations: number;
    streetFood: number;
    lastUpdated: Date;
  } {
    return {
      cities: this.fallbackData.cities.length,
      culturalContent: this.fallbackData.culturalContent.length,
      translations: this.fallbackData.translations.length,
      streetFood: this.fallbackData.streetFood.length,
      lastUpdated: this.fallbackData.lastUpdated
    };
  }

  /**
   * Update fallback data (for periodic updates)
   */
  public async updateFallbackData(newData: Partial<FallbackData>): Promise<void> {
    try {
      if (newData.cities) {
        this.fallbackData.cities = [...this.fallbackData.cities, ...newData.cities];
      }
      if (newData.culturalContent) {
        this.fallbackData.culturalContent = [...this.fallbackData.culturalContent, ...newData.culturalContent];
      }
      if (newData.translations) {
        this.fallbackData.translations = [...this.fallbackData.translations, ...newData.translations];
      }
      if (newData.streetFood) {
        this.fallbackData.streetFood = [...this.fallbackData.streetFood, ...newData.streetFood];
      }

      this.fallbackData.lastUpdated = new Date();
      console.log('✅ Fallback data updated successfully');
    } catch (error) {
      console.error('❌ Failed to update fallback data:', error);
      throw error;
    }
  }
}