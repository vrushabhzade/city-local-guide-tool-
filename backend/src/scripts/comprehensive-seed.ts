#!/usr/bin/env tsx

import { connectDatabase, disconnectDatabase, createIndexes } from '../config/database';
import { CityModel } from '../models/City';
import { CulturalContentModel } from '../models/CulturalContent';
import { TranslationModel } from '../models/Translation';
import { StreetFoodModel } from '../models/StreetFood';

// Comprehensive Maharashtra Cities Data
const comprehensiveCities = [
  {
    name: 'Mumbai',
    tier: 1 as const,
    population: 12442373,
    area: 603.4,
    elevation: 14,
    coordinates: { lat: 19.0760, lng: 72.8777 },
    climate: {
      seasons: [
        {
          name: 'Winter',
          months: ['December', 'January', 'February'],
          temperature: { min: 16, max: 30, unit: 'celsius' as const },
          rainfall: 10,
          description: 'Pleasant and dry weather, ideal for sightseeing'
        },
        {
          name: 'Summer',
          months: ['March', 'April', 'May'],
          temperature: { min: 24, max: 35, unit: 'celsius' as const },
          rainfall: 20,
          description: 'Hot and humid, carry water and stay hydrated'
        },
        {
          name: 'Monsoon',
          months: ['June', 'July', 'August', 'September'],
          temperature: { min: 22, max: 30, unit: 'celsius' as const },
          rainfall: 2200,
          description: 'Heavy rainfall, flooding possible, romantic but challenging'
        }
      ],
      bestVisitTime: 'October to March',
      monsoonPeriod: {
        start: new Date('2024-06-01T00:00:00Z').toISOString(),
        end: new Date('2024-09-30T23:59:59Z').toISOString()
      }
    },
    economicProfile: ['Financial Capital', 'Entertainment Industry', 'Textiles', 'Chemicals'],
    accessibility: {
      airports: [
        {
          code: 'BOM',
          name: 'Chhatrapati Shivaji International Airport',
          distance: 30,
          connectivity: 'International hub, connects to 100+ destinations'
        }
      ],
      railwayStations: [
        {
          code: 'CSTM',
          name: 'Chhatrapati Shivaji Terminus',
          category: 'terminal' as const,
          connectivity: 'Central Railway headquarters, UNESCO World Heritage Site'
        },
        {
          code: 'BCT',
          name: 'Mumbai Central',
          category: 'major' as const,
          connectivity: 'Western Railway headquarters'
        }
      ],
      highways: [
        {
          number: 'NH-48',
          name: 'Mumbai-Delhi Highway',
          type: 'national' as const,
          condition: 'Excellent'
        },
        {
          number: 'NH-66',
          name: 'Mumbai-Goa Highway',
          type: 'national' as const,
          condition: 'Good'
        }
      ]
    }
  },
  {
    name: 'Pune',
    tier: 1 as const,
    population: 3124458,
    area: 331.26,
    elevation: 560,
    coordinates: { lat: 18.5204, lng: 73.8567 },
    climate: {
      seasons: [
        {
          name: 'Winter',
          months: ['December', 'January', 'February'],
          temperature: { min: 10, max: 28, unit: 'celsius' as const },
          rainfall: 10,
          description: 'Cool and pleasant, perfect for outdoor activities'
        },
        {
          name: 'Summer',
          months: ['March', 'April', 'May'],
          temperature: { min: 20, max: 38, unit: 'celsius' as const },
          rainfall: 25,
          description: 'Hot and dry, early morning and evening activities recommended'
        },
        {
          name: 'Monsoon',
          months: ['June', 'July', 'August', 'September'],
          temperature: { min: 22, max: 30, unit: 'celsius' as const },
          rainfall: 722,
          description: 'Moderate to heavy rainfall, lush green surroundings'
        }
      ],
      bestVisitTime: 'October to March',
      monsoonPeriod: {
        start: new Date('2024-06-01T00:00:00Z').toISOString(),
        end: new Date('2024-09-30T23:59:59Z').toISOString()
      }
    },
    economicProfile: ['IT Hub', 'Automotive', 'Education', 'Manufacturing'],
    accessibility: {
      airports: [
        {
          code: 'PNQ',
          name: 'Pune Airport',
          distance: 10,
          connectivity: 'Domestic and limited international flights'
        }
      ],
      railwayStations: [
        {
          code: 'PUNE',
          name: 'Pune Junction',
          category: 'junction' as const,
          connectivity: 'Major railway junction connecting all regions'
        }
      ],
      highways: [
        {
          number: 'NH-48',
          name: 'Mumbai-Pune Expressway',
          type: 'expressway' as const,
          condition: 'Excellent'
        },
        {
          number: 'NH-65',
          name: 'Pune-Hyderabad Highway',
          type: 'national' as const,
          condition: 'Good'
        }
      ]
    }
  },
  {
    name: 'Nashik',
    tier: 2 as const,
    population: 1486973,
    area: 264.55,
    elevation: 565,
    coordinates: { lat: 19.9975, lng: 73.7898 },
    climate: {
      seasons: [
        {
          name: 'Winter',
          months: ['December', 'January', 'February'],
          temperature: { min: 8, max: 26, unit: 'celsius' as const },
          rainfall: 5,
          description: 'Cool and dry, excellent for temple visits and wine tours'
        },
        {
          name: 'Summer',
          months: ['March', 'April', 'May'],
          temperature: { min: 18, max: 40, unit: 'celsius' as const },
          rainfall: 15,
          description: 'Hot and dry, visit early morning or evening'
        },
        {
          name: 'Monsoon',
          months: ['June', 'July', 'August', 'September'],
          temperature: { min: 20, max: 32, unit: 'celsius' as const },
          rainfall: 1076,
          description: 'Heavy rainfall, waterfalls and greenery at peak'
        }
      ],
      bestVisitTime: 'October to March',
      monsoonPeriod: {
        start: new Date('2024-06-01T00:00:00Z').toISOString(),
        end: new Date('2024-09-30T23:59:59Z').toISOString()
      }
    },
    economicProfile: ['Wine Capital', 'Religious Tourism', 'Agriculture', 'Manufacturing'],
    accessibility: {
      airports: [
        {
          code: 'ISK',
          name: 'Nashik Airport',
          distance: 15,
          connectivity: 'Limited domestic flights'
        }
      ],
      railwayStations: [
        {
          code: 'NK',
          name: 'Nashik Road',
          category: 'major' as const,
          connectivity: 'Major station on Central Railway'
        }
      ],
      highways: [
        {
          number: 'NH-60',
          name: 'Nashik-Pune Highway',
          type: 'national' as const,
          condition: 'Good'
        }
      ]
    }
  },
  {
    name: 'Aurangabad',
    tier: 2 as const,
    population: 1175116,
    area: 138.5,
    elevation: 568,
    coordinates: { lat: 19.8762, lng: 75.3433 },
    climate: {
      seasons: [
        {
          name: 'Winter',
          months: ['December', 'January', 'February'],
          temperature: { min: 12, max: 28, unit: 'celsius' as const },
          rainfall: 8,
          description: 'Pleasant weather, ideal for Ajanta-Ellora visits'
        },
        {
          name: 'Summer',
          months: ['March', 'April', 'May'],
          temperature: { min: 22, max: 42, unit: 'celsius' as const },
          rainfall: 20,
          description: 'Very hot, early morning cave visits recommended'
        },
        {
          name: 'Monsoon',
          months: ['June', 'July', 'August', 'September'],
          temperature: { min: 22, max: 32, unit: 'celsius' as const },
          rainfall: 726,
          description: 'Moderate rainfall, caves may be slippery'
        }
      ],
      bestVisitTime: 'October to March',
      monsoonPeriod: {
        start: new Date('2024-06-01T00:00:00Z').toISOString(),
        end: new Date('2024-09-30T23:59:59Z').toISOString()
      }
    },
    economicProfile: ['Tourism', 'Pharmaceuticals', 'Automotive', 'Agriculture'],
    accessibility: {
      airports: [
        {
          code: 'IXU',
          name: 'Aurangabad Airport',
          distance: 10,
          connectivity: 'Domestic flights to major cities'
        }
      ],
      railwayStations: [
        {
          code: 'AWB',
          name: 'Aurangabad',
          category: 'major' as const,
          connectivity: 'Well connected to Mumbai, Delhi, Hyderabad'
        }
      ],
      highways: [
        {
          number: 'NH-52',
          name: 'Aurangabad-Mumbai Highway',
          type: 'national' as const,
          condition: 'Good'
        }
      ]
    }
  }
];
// Comprehensive Cultural Content
const comprehensiveCulturalContent = [
  {
    region: 'Maharashtra',
    type: 'festival' as const,
    title: 'Ganesh Chaturthi',
    description: 'The most celebrated festival in Maharashtra, honoring Lord Ganesha with elaborate decorations and community celebrations',
    culturalContext: 'Brings communities together, showcases artistic creativity through elaborate pandals, promotes social harmony',
    practicalGuidance: [
      'Visit during evening aarti (7-9 PM) for best experience',
      'Respect queue systems at popular pandals like Lalbaugcha Raja',
      'Carry minimal valuables due to large crowds',
      'Wear comfortable shoes for walking',
      'Try modak (traditional sweet) offered as prasad'
    ],
    dosDonts: {
      dos: [
        'Remove shoes before entering pandals',
        'Join in community celebrations respectfully',
        'Offer prayers with folded hands',
        'Participate in aarti singing',
        'Donate generously if you wish'
      ],
      donts: [
        'Don\'t touch the deity without permission',
        'Avoid wearing leather items near the deity',
        'Don\'t push in crowded areas',
        'Don\'t refuse offered prasad',
        'Avoid loud or disruptive behavior during prayers'
      ]
    },
    seasonality: 'August-September (Bhadrapada month)',
    communityRelevance: ['Religious', 'Cultural', 'Social', 'Artistic'],
    tags: ['festival', 'ganesha', 'community', 'tradition', 'mumbai', 'pune']
  },
  {
    region: 'Maharashtra',
    type: 'festival' as const,
    title: 'Diwali',
    description: 'Festival of lights celebrated with oil lamps, fireworks, sweets, and family gatherings',
    culturalContext: 'Celebrates victory of light over darkness, good over evil, knowledge over ignorance',
    practicalGuidance: [
      'Shop for sweets and gifts in advance',
      'Participate in rangoli making competitions',
      'Visit friends and family with sweets',
      'Light diyas (oil lamps) in the evening',
      'Enjoy fireworks responsibly'
    ],
    dosDonts: {
      dos: [
        'Wear new or festive clothes',
        'Exchange sweets with neighbors',
        'Light diyas and candles',
        'Clean and decorate your home',
        'Burst eco-friendly fireworks'
      ],
      donts: [
        'Don\'t burst fireworks near hospitals or schools',
        'Avoid excessive noise pollution',
        'Don\'t waste food during celebrations',
        'Don\'t gamble excessively',
        'Avoid harmful chemicals in rangoli'
      ]
    },
    seasonality: 'October-November (Kartik month)',
    communityRelevance: ['Religious', 'Family', 'Commercial', 'Cultural'],
    tags: ['festival', 'lights', 'family', 'sweets', 'fireworks', 'lakshmi']
  },
  {
    region: 'Maharashtra',
    type: 'tradition' as const,
    title: 'Temple Etiquette',
    description: 'Traditional practices and respectful behavior when visiting Hindu temples in Maharashtra',
    culturalContext: 'Temples are sacred spaces requiring respectful behavior, dress codes, and ritual observance',
    practicalGuidance: [
      'Remove shoes before entering temple premises',
      'Dress modestly covering shoulders and legs',
      'Wash hands and feet if facilities available',
      'Maintain silence or speak softly',
      'Follow the queue system for darshan'
    ],
    dosDonts: {
      dos: [
        'Dress conservatively and modestly',
        'Join palms in namaste greeting',
        'Offer flowers, coconut, or donations',
        'Participate in aarti if invited',
        'Respect photography restrictions'
      ],
      donts: [
        'Don\'t wear leather items inside',
        'Don\'t point feet toward the deity',
        'Don\'t take photos without permission',
        'Don\'t eat non-vegetarian food before visiting',
        'Don\'t touch the deity or sacred objects'
      ]
    },
    seasonality: 'Year-round',
    communityRelevance: ['Religious', 'Cultural', 'Spiritual'],
    tags: ['temple', 'etiquette', 'religious', 'respect', 'tradition']
  }
];
// Comprehensive Street Food Data
const comprehensiveStreetFood = [
  {
    name: 'Vada Pav',
    localNames: {
      marathi: 'वडा पाव',
      hindi: 'वड़ा पाव'
    },
    category: 'snack' as const,
    ingredients: [
      {
        name: 'Potato',
        localName: 'बटाटा (Batata)',
        quantity: '2-3 medium',
        allergens: [],
        nutritionalValue: 'High in carbohydrates, vitamin C'
      },
      {
        name: 'Bread bun',
        localName: 'पाव (Pav)',
        quantity: '1 piece',
        allergens: ['gluten'],
        nutritionalValue: 'Carbohydrates and fiber'
      },
      {
        name: 'Green chutney',
        localName: 'हिरवी चटणी (Hirvi Chatni)',
        quantity: '1 tbsp',
        allergens: [],
        nutritionalValue: 'Vitamins, antioxidants'
      }
    ],
    preparation: 'Deep-fried spiced potato dumpling served in a bread bun with green and tamarind chutneys',
    culturalStory: 'Created in 1966 by Ashok Vaidya near Dadar station as affordable meal for mill workers. Represents Mumbai\'s working-class spirit and ingenuity.',
    historicalOrigin: 'Invented by Ashok Vaidya near Dadar railway station in Mumbai to feed hungry mill workers quickly and affordably',
    festivalConnections: ['Ganesh Chaturthi', 'Local Mumbai festivals'],
    nutritionalInfo: {
      calories: 300,
      protein: 8,
      carbs: 45,
      fat: 12,
      fiber: 4,
      sodium: 800,
      healthBenefits: ['Quick energy', 'Affordable nutrition', 'Satisfying meal'],
      allergens: ['gluten']
    },
    vendors: [
      {
        name: 'Ashok Vada Pav',
        location: 'Dadar Station East',
        address: 'Platform 1, Dadar Railway Station',
        coordinates: { lat: 19.0176, lng: 72.8562 },
        rating: 4.5,
        story: 'Original creator of Vada Pav, family business since 1966. Still serves authentic recipe.',
        speciality: 'Original recipe with secret spice mix',
        timings: '6:00 AM - 11:00 PM',
        averageCost: 20
      }
    ],
    priceRange: {
      min: 15,
      max: 30,
      currency: 'INR' as const,
      portionSize: '1 piece with chutneys',
      valueRating: 5
    },
    dietaryTags: ['vegetarian'],
    bestSeason: ['year-round'],
    eatingInstructions: [
      'Eat with hands - it\'s the traditional way',
      'Dip in green chutney first, then tamarind',
      'Best enjoyed hot and fresh',
      'Don\'t waste the chutneys - they\'re essential',
      'Pair with cutting chai for authentic experience'
    ],
    spiceLevel: 'medium' as const,
    mealTime: ['morning' as const, 'afternoon' as const, 'evening' as const],
    tags: ['mumbai-special', 'street-food', 'affordable', 'popular', 'working-class']
  },
  {
    name: 'Misal Pav',
    localNames: {
      marathi: 'मिसळ पाव',
      hindi: 'मिसल पाव'
    },
    category: 'main-course' as const,
    ingredients: [
      {
        name: 'Mixed sprouts',
        localName: 'मिसळ (Misal)',
        quantity: '1 cup',
        allergens: [],
        nutritionalValue: 'High protein, fiber, vitamins'
      },
      {
        name: 'Spicy curry',
        localName: 'रस्सा (Rassa)',
        quantity: '1 bowl',
        allergens: [],
        nutritionalValue: 'Spices, antioxidants'
      },
      {
        name: 'Bread',
        localName: 'पाव (Pav)',
        quantity: '2 pieces',
        allergens: ['gluten'],
        nutritionalValue: 'Carbohydrates'
      }
    ],
    preparation: 'Spicy curry made with mixed sprouts, served with bread, onions, lemon, and farsan (crunchy toppings)',
    culturalStory: 'Pune\'s signature dish, represents the city\'s love for spicy food. Each family has their own secret recipe passed down generations.',
    historicalOrigin: 'Originated in Pune in the 1960s, became popular among working class for its nutritious and filling nature',
    festivalConnections: ['Gudi Padwa', 'Local Pune festivals'],
    nutritionalInfo: {
      calories: 450,
      protein: 18,
      carbs: 55,
      fat: 15,
      fiber: 12,
      sodium: 1200,
      healthBenefits: ['High protein', 'Rich in fiber', 'Nutritious meal'],
      allergens: ['gluten']
    },
    vendors: [],
    priceRange: {
      min: 40,
      max: 80,
      currency: 'INR' as const,
      portionSize: '1 full plate',
      valueRating: 4
    },
    dietaryTags: ['vegetarian', 'high-protein'],
    bestSeason: ['year-round'],
    eatingInstructions: [
      'Mix the curry with sprouts thoroughly',
      'Add onions and lemon as per taste',
      'Use pav to scoop up the misal',
      'Start with small portions - it\'s very spicy',
      'Have buttermilk or lassi to cool down'
    ],
    spiceLevel: 'very-hot' as const,
    mealTime: ['morning' as const, 'afternoon' as const],
    tags: ['pune-special', 'spicy', 'nutritious', 'protein-rich', 'signature-dish']
  }
];
// Comprehensive Translation Data
const comprehensiveTranslations = [
  {
    englishPhrase: 'Hello, how are you?',
    marathiTranslation: 'नमस्कार, तुम्ही कसे आहात?',
    hindiTranslation: 'नमस्ते, आप कैसे हैं?',
    pronunciation: {
      marathi: 'Namaskar, tumhi kase ahat?',
      hindi: 'Namaste, aap kaise hain?'
    },
    category: 'greeting' as const,
    context: 'Formal greeting used in daily interactions, shows respect',
    formalityLevel: 'formal' as const,
    regionalVariations: [
      {
        region: 'Mumbai',
        variation: 'काय रे, कसा आहेस? (Kay re, kasa ahes?)',
        context: 'Casual greeting among friends'
      }
    ],
    usageFrequency: 9.5,
    culturalSensitivity: 'low' as const,
    tags: ['greeting', 'daily-use', 'polite', 'respectful']
  },
  {
    englishPhrase: 'How much does this cost?',
    marathiTranslation: 'याची किंमत किती आहे?',
    hindiTranslation: 'इसकी कीमत कितनी है?',
    pronunciation: {
      marathi: 'Yachi kimmat kiti ahe?',
      hindi: 'Iski keemat kitni hai?'
    },
    category: 'market' as const,
    context: 'Essential phrase for shopping and bargaining in markets',
    formalityLevel: 'casual' as const,
    regionalVariations: [
      {
        region: 'Mumbai',
        variation: 'किती पैसे? (Kiti paise?)',
        context: 'Quick way to ask price'
      }
    ],
    usageFrequency: 8.7,
    culturalSensitivity: 'low' as const,
    tags: ['shopping', 'market', 'price', 'bargaining', 'essential']
  },
  {
    englishPhrase: 'Where is the bathroom?',
    marathiTranslation: 'स्वच्छतागृह कुठे आहे?',
    hindiTranslation: 'शौचालय कहाँ है?',
    pronunciation: {
      marathi: 'Swachhatagruh kuthe ahe?',
      hindi: 'Shauchalay kahan hai?'
    },
    category: 'emergency' as const,
    context: 'Important phrase for travelers, used in restaurants, hotels, public places',
    formalityLevel: 'formal' as const,
    regionalVariations: [
      {
        region: 'Rural Maharashtra',
        variation: 'शौचालय कुठे आहे? (Shauchalay kuthe ahe?)',
        context: 'More commonly understood term'
      }
    ],
    usageFrequency: 7.8,
    culturalSensitivity: 'medium' as const,
    tags: ['emergency', 'travel', 'essential', 'public-places']
  },
  {
    englishPhrase: 'The food is delicious!',
    marathiTranslation: 'जेवण खूप चविष्ट आहे!',
    hindiTranslation: 'खाना बहुत स्वादिष्ट है!',
    pronunciation: {
      marathi: 'Jevan khup chavishta ahe!',
      hindi: 'Khana bahut swadisht hai!'
    },
    category: 'food' as const,
    context: 'Compliment to show appreciation for food, makes hosts happy',
    formalityLevel: 'casual' as const,
    regionalVariations: [
      {
        region: 'Mumbai',
        variation: 'एकदम मस्त! (Ekdam mast!)',
        context: 'Enthusiastic appreciation'
      }
    ],
    usageFrequency: 8.2,
    culturalSensitivity: 'low' as const,
    tags: ['food', 'compliment', 'appreciation', 'dining', 'positive']
  },
  {
    englishPhrase: 'Can you help me?',
    marathiTranslation: 'तुम्ही माझी मदत करू शकता का?',
    hindiTranslation: 'क्या आप मेरी मदद कर सकते हैं?',
    pronunciation: {
      marathi: 'Tumhi majhi madat karu shakata ka?',
      hindi: 'Kya aap meri madad kar sakte hain?'
    },
    category: 'emergency' as const,
    context: 'Polite way to ask for assistance, shows respect for the person',
    formalityLevel: 'formal' as const,
    regionalVariations: [
      {
        region: 'Mumbai',
        variation: 'मदत करशील का? (Madat karshil ka?)',
        context: 'More casual, friendly approach'
      }
    ],
    usageFrequency: 8.9,
    culturalSensitivity: 'low' as const,
    tags: ['help', 'emergency', 'polite', 'assistance', 'travel']
  }
];
// Main seeding function
async function seedComprehensiveDatabase() {
  try {
    console.log('🌱 Starting comprehensive database seeding...');
    
    // Connect to database
    await connectDatabase();
    
    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await Promise.all([
      CityModel.deleteMany({}),
      CulturalContentModel.deleteMany({}),
      TranslationModel.deleteMany({}),
      StreetFoodModel.deleteMany({})
    ]);
    
    // Create indexes
    await createIndexes();
    
    // Seed cities
    console.log('🏙️ Seeding comprehensive cities...');
    await CityModel.insertMany(comprehensiveCities);
    console.log(`✅ Inserted ${comprehensiveCities.length} cities with detailed information`);
    
    // Seed cultural content
    console.log('🎭 Seeding comprehensive cultural content...');
    await CulturalContentModel.insertMany(comprehensiveCulturalContent);
    console.log(`✅ Inserted ${comprehensiveCulturalContent.length} cultural content items`);
    
    // Seed translations
    console.log('🗣️ Seeding comprehensive translations...');
    await TranslationModel.insertMany(comprehensiveTranslations);
    console.log(`✅ Inserted ${comprehensiveTranslations.length} translations with pronunciation guides`);
    
    // Seed street food
    console.log('🍛 Seeding comprehensive street food...');
    await StreetFoodModel.insertMany(comprehensiveStreetFood);
    console.log(`✅ Inserted ${comprehensiveStreetFood.length} street food items with detailed information`);
    
    console.log('🎉 Comprehensive database seeding completed successfully!');
    console.log('📊 Database now contains:');
    console.log(`   - ${comprehensiveCities.length} cities with detailed climate, accessibility, and economic data`);
    console.log(`   - ${comprehensiveCulturalContent.length} cultural insights with practical guidance`);
    console.log(`   - ${comprehensiveTranslations.length} translations with pronunciation and context`);
    console.log(`   - ${comprehensiveStreetFood.length} street food items with vendor information and cultural stories`);
    
  } catch (error) {
    console.error('❌ Error seeding comprehensive database:', error);
    process.exit(1);
  } finally {
    await disconnectDatabase();
  }
}

// Run seeding if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedComprehensiveDatabase();
}

export { seedComprehensiveDatabase };