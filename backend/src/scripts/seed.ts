#!/usr/bin/env tsx

import { connectDatabase, disconnectDatabase, createIndexes } from '../config/database';
import { CityModel } from '../models/City';
import { CulturalContentModel } from '../models/CulturalContent';
import { TranslationModel } from '../models/Translation';
import { StreetFoodModel } from '../models/StreetFood';

// Sample data for seeding
const sampleCities = [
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
          description: 'Pleasant and dry weather'
        },
        {
          name: 'Summer',
          months: ['March', 'April', 'May'],
          temperature: { min: 24, max: 35, unit: 'celsius' as const },
          rainfall: 20,
          description: 'Hot and humid'
        },
        {
          name: 'Monsoon',
          months: ['June', 'July', 'August', 'September'],
          temperature: { min: 22, max: 30, unit: 'celsius' as const },
          rainfall: 2200,
          description: 'Heavy rainfall and high humidity'
        }
      ],
      bestVisitTime: 'October to March',
      monsoonPeriod: {
        start: new Date('2024-06-01T00:00:00Z').toISOString(),
        end: new Date('2024-09-30T23:59:59Z').toISOString()
      }
    },
    economicProfile: ['Financial Capital', 'Entertainment Industry', 'Textile Hub', 'Port City'],
    accessibility: {
      airports: [
        {
          code: 'BOM',
          name: 'Chhatrapati Shivaji Maharaj International Airport',
          distance: 30,
          connectivity: 'International and domestic flights'
        }
      ],
      railwayStations: [
        {
          code: 'CSTM',
          name: 'Chhatrapati Shivaji Maharaj Terminus',
          category: 'terminal' as const,
          connectivity: 'Central Railway headquarters'
        }
      ],
      highways: [
        {
          number: 'NH-48',
          name: 'Mumbai-Delhi Highway',
          type: 'national' as const,
          condition: 'Excellent'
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
          temperature: { min: 12, max: 28, unit: 'celsius' as const },
          rainfall: 5,
          description: 'Cool and pleasant'
        },
        {
          name: 'Summer',
          months: ['March', 'April', 'May'],
          temperature: { min: 20, max: 38, unit: 'celsius' as const },
          rainfall: 15,
          description: 'Hot and dry'
        },
        {
          name: 'Monsoon',
          months: ['June', 'July', 'August', 'September'],
          temperature: { min: 20, max: 30, unit: 'celsius' as const },
          rainfall: 722,
          description: 'Moderate to heavy rainfall'
        }
      ],
      bestVisitTime: 'October to February',
      monsoonPeriod: {
        start: new Date('2024-06-01T00:00:00Z').toISOString(),
        end: new Date('2024-09-30T23:59:59Z').toISOString()
      }
    },
    economicProfile: ['IT Hub', 'Automotive Industry', 'Education Center', 'Cultural Capital'],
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
          connectivity: 'Major railway junction'
        }
      ],
      highways: [
        {
          number: 'NH-48',
          name: 'Mumbai-Pune Expressway',
          type: 'expressway' as const,
          condition: 'Excellent'
        }
      ]
    }
  }
];

const sampleCulturalContent = [
  {
    region: 'Maharashtra',
    type: 'tradition' as const,
    title: 'Gudi Padwa Celebration',
    description: 'Traditional Marathi New Year celebration with hoisting of Gudi',
    culturalContext: 'Marks the beginning of the new year according to the lunisolar Hindu calendar',
    practicalGuidance: [
      'Participate in community celebrations',
      'Witness the Gudi hoisting ceremony',
      'Enjoy traditional sweets and meals'
    ],
    dosDonts: {
      dos: [
        'Dress in traditional attire',
        'Greet people with "Gudi Padwa chya hardik shubhechha"',
        'Participate respectfully in rituals'
      ],
      donts: [
        'Avoid wearing black clothes',
        'Do not refuse offered prasad',
        'Avoid loud behavior during ceremonies'
      ]
    },
    seasonality: 'March-April (Chaitra month)',
    communityRelevance: ['Marathi community', 'Hindu families', 'Cultural organizations'],
    tags: ['festival', 'new-year', 'traditional', 'gudi-padwa']
  }
];

const sampleTranslations = [
  {
    englishPhrase: 'Hello, how are you?',
    marathiTranslation: 'नमस्कार, तुम्ही कसे आहात?',
    hindiTranslation: 'नमस्ते, आप कैसे हैं?',
    pronunciation: {
      marathi: 'Namaskar, tumhi kase ahat?',
      hindi: 'Namaste, aap kaise hain?'
    },
    category: 'greeting' as const,
    context: 'Formal greeting used in daily interactions',
    formalityLevel: 'formal' as const,
    regionalVariations: [],
    usageFrequency: 9.5,
    culturalSensitivity: 'low' as const,
    tags: ['greeting', 'daily-use', 'polite']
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
    context: 'Essential phrase for shopping and bargaining',
    formalityLevel: 'casual' as const,
    regionalVariations: [],
    usageFrequency: 8.7,
    culturalSensitivity: 'low' as const,
    tags: ['shopping', 'market', 'price', 'bargaining']
  }
];

const sampleStreetFood = [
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
        nutritionalValue: 'High in carbohydrates'
      },
      {
        name: 'Bread bun',
        localName: 'पाव (Pav)',
        quantity: '1 piece',
        allergens: ['gluten'],
        nutritionalValue: 'Carbohydrates and fiber'
      }
    ],
    preparation: 'Deep-fried spiced potato dumpling served in a bread bun with chutneys',
    culturalStory: 'Created in the 1960s as an affordable meal for mill workers in Mumbai',
    historicalOrigin: 'Invented by Ashok Vaidya near Dadar railway station in Mumbai',
    festivalConnections: ['Ganesh Chaturthi', 'Local festivals'],
    nutritionalInfo: {
      calories: 300,
      protein: 8,
      carbs: 45,
      fat: 12,
      fiber: 4,
      sodium: 800,
      healthBenefits: ['Quick energy', 'Affordable nutrition'],
      allergens: ['gluten']
    },
    vendors: [],
    priceRange: {
      min: 15,
      max: 30,
      currency: 'INR' as const,
      portionSize: '1 piece',
      valueRating: 5
    },
    dietaryTags: ['vegetarian'],
    bestSeason: ['year-round'],
    eatingInstructions: [
      'Eat with hands',
      'Dip in chutneys',
      'Best enjoyed hot'
    ],
    spiceLevel: 'medium' as const,
    mealTime: ['morning' as const, 'afternoon' as const, 'evening' as const],
    tags: ['mumbai-special', 'street-food', 'affordable', 'popular']
  }
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');
    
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
    console.log('🏙️ Seeding cities...');
    await CityModel.insertMany(sampleCities);
    console.log(`✅ Inserted ${sampleCities.length} cities`);
    
    // Seed cultural content
    console.log('🎭 Seeding cultural content...');
    await CulturalContentModel.insertMany(sampleCulturalContent);
    console.log(`✅ Inserted ${sampleCulturalContent.length} cultural content items`);
    
    // Seed translations
    console.log('🗣️ Seeding translations...');
    await TranslationModel.insertMany(sampleTranslations);
    console.log(`✅ Inserted ${sampleTranslations.length} translations`);
    
    // Seed street food
    console.log('🍛 Seeding street food...');
    await StreetFoodModel.insertMany(sampleStreetFood);
    console.log(`✅ Inserted ${sampleStreetFood.length} street food items`);
    
    console.log('🎉 Database seeding completed successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await disconnectDatabase();
  }
}

// Run seeding if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase();
}

export { seedDatabase };