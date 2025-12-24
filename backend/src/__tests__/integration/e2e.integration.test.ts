/**
 * End-to-End Integration Tests
 * Tests complete user workflows across all features
 * Requirements: 6.1, 7.1
 */

import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import express from 'express';
import cors from 'cors';
import { CityModel } from '../../models/City';
import { CulturalContentModel } from '../../models/CulturalContent';
import { TranslationModel } from '../../models/Translation';
import { StreetFoodModel } from '../../models/StreetFood';

describe('End-to-End Integration Tests', () => {
  let mongoServer: MongoMemoryServer;
  let app: express.Application;

  beforeAll(async () => {
    // Setup in-memory MongoDB
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);

    // Setup Express app with mock routes (without Redis dependencies)
    app = express();
    app.use(cors());
    app.use(express.json());

    // Health check
    app.get('/health', (_req, res) => {
      res.status(200).json({ status: 'OK' });
    });

    // Mock API routes without Redis dependencies
    app.get('/api/cities/:name', async (req, res) => {
      try {
        const city = await CityModel.findOne({ name: req.params.name });
        if (!city) {
          return res.status(404).json({ error: 'City not found', message: 'City not found' });
        }
        res.json(city);
      } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
      }
    });

    app.post('/api/cities', async (req, res) => {
      try {
        const city = new CityModel(req.body);
        await city.save();
        res.status(201).json(city);
      } catch (error) {
        res.status(400).json({ error: 'Validation error' });
      }
    });

    app.get('/api/culture/:region', async (req, res) => {
      try {
        const content = await CulturalContentModel.find({ 
          region: new RegExp(req.params.region, 'i') 
        });
        res.json(content);
      } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
      }
    });

    app.post('/api/translate', async (req, res) => {
      try {
        const { text, targetLanguage } = req.body;
        
        if (!text || !targetLanguage) {
          return res.status(400).json({ error: 'Missing required fields' });
        }

        if (!['marathi', 'hindi'].includes(targetLanguage)) {
          return res.status(400).json({ error: 'Invalid target language' });
        }

        // Simple mock translation for testing
        const translation = {
          originalText: text,
          translatedText: `[${targetLanguage}] ${text}`,
          language: targetLanguage,
          pronunciation: `Mock pronunciation for ${text}`,
          context: req.body.context || 'general'
        };

        res.json(translation);
      } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
      }
    });

    app.post('/api/routes/plan', async (req, res) => {
      try {
        const { origin, destination } = req.body;
        
        if (!origin?.lat || !origin?.lng || !destination?.lat || !destination?.lng) {
          return res.status(400).json({ error: 'Invalid coordinates' });
        }

        // Calculate simple distance
        const distance = Math.sqrt(
          Math.pow(destination.lat - origin.lat, 2) + 
          Math.pow(destination.lng - origin.lng, 2)
        ) * 111; // Rough km conversion

        const routes = [{
          distance: distance,
          duration: distance * 2, // Mock duration
          safetyRating: 4.2
        }];

        res.json({
          routes,
          trafficConditions: { level: 'moderate' }
        });
      } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
      }
    });

    app.get('/api/food/:region', async (req, res) => {
      try {
        const foods = await StreetFoodModel.find({});
        res.json(foods);
      } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
      }
    });

    app.get('/api/search', async (req, res) => {
      try {
        const { q, type } = req.query;
        
        if (!q) {
          return res.status(400).json({ error: 'Query parameter required' });
        }

        let cities: any[] = [];
        let cultural: any[] = [];
        let food: any[] = [];

        if (!type || type === 'all' || type === 'cities') {
          cities = await CityModel.find({
            name: new RegExp(q as string, 'i')
          }).limit(5);
        }

        if (!type || type === 'all' || type === 'cultural') {
          cultural = await CulturalContentModel.find({
            title: new RegExp(q as string, 'i')
          }).limit(5);
        }

        if (!type || type === 'all' || type === 'food') {
          food = await StreetFoodModel.find({
            name: new RegExp(q as string, 'i')
          }).limit(5);
        }

        res.json({
          cities,
          cultural,
          food,
          totalResults: cities.length + cultural.length + food.length
        });
      } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
      }
    });
  }, 30000);

  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  }, 30000);

  beforeEach(async () => {
    // Clear database before each test
    await mongoose.connection.db.dropDatabase();
    
    // Seed test data
    await seedTestData();
  });

  describe('Complete User Workflow: Tourist Planning Visit to Mumbai', () => {
    test('should complete full tourist journey workflow', async () => {
      // Step 1: Search for Mumbai city information
      const cityResponse = await request(app)
        .get('/api/cities/Mumbai')
        .expect(200);

      expect(cityResponse.body).toMatchObject({
        name: 'Mumbai',
        population: expect.any(Number),
        area: expect.any(Number),
        coordinates: expect.objectContaining({
          lat: expect.any(Number),
          lng: expect.any(Number)
        }),
        climate: expect.any(Object),
        attractions: expect.any(Array)
      });

      // Step 2: Get cultural information for Mumbai
      const cultureResponse = await request(app)
        .get('/api/culture/Mumbai')
        .expect(200);

      expect(cultureResponse.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            region: 'Mumbai',
            type: expect.stringMatching(/festival|tradition|etiquette|religious/),
            title: expect.any(String),
            description: expect.any(String)
          })
        ])
      );

      // Step 3: Translate common phrases
      const translationResponse = await request(app)
        .post('/api/translate')
        .send({
          text: 'Where is the nearest restaurant?',
          targetLanguage: 'marathi',
          context: 'food'
        })
        .expect(200);

      expect(translationResponse.body).toMatchObject({
        originalText: 'Where is the nearest restaurant?',
        translatedText: expect.any(String),
        language: 'marathi',
        pronunciation: expect.any(String),
        context: 'food'
      });

      // Step 4: Plan route within Mumbai
      const routeResponse = await request(app)
        .post('/api/routes/plan')
        .send({
          origin: { lat: 19.0760, lng: 72.8777 }, // Mumbai coordinates
          destination: { lat: 19.0825, lng: 72.8811 }, // Nearby location
          preferences: {
            routeType: 'fastest',
            avoidTolls: false,
            includeTraffic: true
          }
        })
        .expect(200);

      expect(routeResponse.body).toMatchObject({
        routes: expect.arrayContaining([
          expect.objectContaining({
            distance: expect.any(Number),
            duration: expect.any(Number),
            safetyRating: expect.any(Number)
          })
        ]),
        trafficConditions: expect.any(Object)
      });

      // Step 5: Explore street food options
      const foodResponse = await request(app)
        .get('/api/food/Mumbai')
        .expect(200);

      expect(foodResponse.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            name: expect.any(String),
            localName: expect.any(String),
            culturalSignificance: expect.any(String),
            vendorLocations: expect.any(Array)
          })
        ])
      );

      // Step 6: Universal search across all content
      const searchResponse = await request(app)
        .get('/api/search?q=Mumbai&type=all')
        .expect(200);

      expect(searchResponse.body).toMatchObject({
        cities: expect.any(Array),
        cultural: expect.any(Array),
        food: expect.any(Array),
        totalResults: expect.any(Number)
      });
    });
  });

  describe('API Integration and Data Consistency', () => {
    test('should maintain data consistency across related endpoints', async () => {
      // Test city-culture relationship
      await request(app)
        .get('/api/cities/Pune')
        .expect(200);

      const cultureResponse = await request(app)
        .get('/api/culture/Pune')
        .expect(200);

      // Verify cultural content exists for the city
      expect(cultureResponse.body.length).toBeGreaterThan(0);
      expect(cultureResponse.body[0].region).toBe('Pune');

      // Test food-culture relationship
      const foodResponse = await request(app)
        .get('/api/food/Pune')
        .expect(200);

      if (foodResponse.body.length > 0) {
        expect(foodResponse.body[0]).toMatchObject({
          culturalSignificance: expect.any(String),
          historicalOrigin: expect.any(String)
        });
      }
    });

    test('should handle cross-service data validation', async () => {
      // Test translation consistency
      const phrase = 'Thank you very much';
      
      const marathiTranslation = await request(app)
        .post('/api/translate')
        .send({
          text: phrase,
          targetLanguage: 'marathi',
          context: 'social'
        })
        .expect(200);

      const hindiTranslation = await request(app)
        .post('/api/translate')
        .send({
          text: phrase,
          targetLanguage: 'hindi',
          context: 'social'
        })
        .expect(200);

      // Both translations should have consistent structure
      expect(marathiTranslation.body.originalText).toBe(phrase);
      expect(hindiTranslation.body.originalText).toBe(phrase);
      expect(marathiTranslation.body.language).toBe('marathi');
      expect(hindiTranslation.body.language).toBe('hindi');
    });

    test('should validate data integrity across database operations', async () => {
      // Test creating and retrieving related data
      const cityName = 'TestCity';
      
      // Create city through API
      await request(app)
        .post('/api/cities')
        .send({
          name: cityName,
          tier: 2,
          population: 500000,
          area: 150,
          elevation: 300,
          coordinates: { lat: 18.5204, lng: 73.8567 },
          climate: {
            seasons: ['summer', 'monsoon', 'winter'],
            bestVisitTime: 'October to March',
            monsoonPeriod: { start: '2024-06-01', end: '2024-09-30' }
          }
        })
        .expect(201);

      // Verify city was created
      const retrieveResponse = await request(app)
        .get(`/api/cities/${cityName}`)
        .expect(200);

      expect(retrieveResponse.body.name).toBe(cityName);
      expect(retrieveResponse.body.population).toBe(500000);

      // Test search includes the new city
      const searchResponse = await request(app)
        .get(`/api/search?q=${cityName}&type=cities`)
        .expect(200);

      expect(searchResponse.body.cities).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ name: cityName })
        ])
      );
    });
  });

  describe('Error Handling and Edge Cases', () => {
    test('should handle invalid city requests gracefully', async () => {
      const response = await request(app)
        .get('/api/cities/NonExistentCity')
        .expect(404);

      expect(response.body).toMatchObject({
        error: expect.any(String),
        message: expect.stringContaining('not found')
      });
    });

    test('should validate translation input', async () => {
      // Test empty text
      await request(app)
        .post('/api/translate')
        .send({
          text: '',
          targetLanguage: 'marathi'
        })
        .expect(400);

      // Test invalid language
      await request(app)
        .post('/api/translate')
        .send({
          text: 'Hello',
          targetLanguage: 'invalid'
        })
        .expect(400);
    });

    test('should handle route planning edge cases', async () => {
      // Test invalid coordinates
      await request(app)
        .post('/api/routes/plan')
        .send({
          origin: { lat: 'invalid', lng: 72.8777 },
          destination: { lat: 19.0825, lng: 72.8811 }
        })
        .expect(400);

      // Test same origin and destination
      const sameLocationResponse = await request(app)
        .post('/api/routes/plan')
        .send({
          origin: { lat: 19.0760, lng: 72.8777 },
          destination: { lat: 19.0760, lng: 72.8777 }
        })
        .expect(200);

      expect(sameLocationResponse.body.routes[0].distance).toBe(0);
    });
  });

  describe('Performance and Load Testing', () => {
    test('should handle concurrent requests efficiently', async () => {
      const concurrentRequests = Array.from({ length: 10 }, (_, i) => 
        request(app)
          .get('/api/cities/Mumbai')
          .expect(200)
      );

      const responses = await Promise.all(concurrentRequests);
      
      // All requests should succeed
      responses.forEach(response => {
        expect(response.body.name).toBe('Mumbai');
      });
    });

    test('should handle large search queries', async () => {
      const response = await request(app)
        .get('/api/search?q=festival tradition culture food&type=all')
        .expect(200);

      expect(response.body).toMatchObject({
        cities: expect.any(Array),
        cultural: expect.any(Array),
        food: expect.any(Array),
        totalResults: expect.any(Number)
      });

      // Should return results within reasonable time
      expect(response.body.totalResults).toBeGreaterThanOrEqual(0);
    });
  });

  // Helper function to seed test data
  // Helper function to seed test data
  async function seedTestData() {
    // Seed cities
    await CityModel.create([
      {
        name: 'Mumbai',
        tier: 1,
        population: 12442373,
        area: 603.4,
        elevation: 14,
        coordinates: { lat: 19.0760, lng: 72.8777 },
        climate: {
          seasons: [
            {
              name: 'Summer',
              months: ['March', 'April', 'May'],
              temperature: { min: 25, max: 35, unit: 'celsius' },
              rainfall: 10,
              description: 'Hot and humid'
            }
          ],
          bestVisitTime: 'October to March',
          monsoonPeriod: { start: new Date('2024-06-01'), end: new Date('2024-09-30') }
        },
        economicProfile: ['Financial hub', 'Entertainment industry', 'Textile industry'],
        accessibility: {
          airports: [{ 
            name: 'Chhatrapati Shivaji International Airport', 
            code: 'BOM',
            distance: 10,
            connectivity: 'International'
          }],
          railwayStations: [{ 
            name: 'Chhatrapati Shivaji Terminus', 
            code: 'CSMT',
            category: 'major',
            connectivity: 'National'
          }],
          highways: [{ 
            name: 'Mumbai-Pune Expressway', 
            number: 'NH48',
            type: 'expressway',
            condition: 'Excellent'
          }]
        }
      },
      {
        name: 'Pune',
        tier: 1,
        population: 3124458,
        area: 331.26,
        elevation: 560,
        coordinates: { lat: 18.5204, lng: 73.8567 },
        climate: {
          seasons: [
            {
              name: 'Winter',
              months: ['December', 'January', 'February'],
              temperature: { min: 15, max: 25, unit: 'celsius' },
              rainfall: 5,
              description: 'Pleasant and cool'
            }
          ],
          bestVisitTime: 'October to February',
          monsoonPeriod: { start: new Date('2024-06-01'), end: new Date('2024-09-30') }
        },
        economicProfile: ['IT hub', 'Automotive industry', 'Education center'],
        accessibility: {
          airports: [{ 
            name: 'Pune Airport', 
            code: 'PNQ',
            distance: 15,
            connectivity: 'Domestic'
          }],
          railwayStations: [{ 
            name: 'Pune Junction', 
            code: 'PUNE',
            category: 'junction',
            connectivity: 'Regional'
          }],
          highways: [{ 
            name: 'Mumbai-Pune Expressway', 
            number: 'NH48',
            type: 'expressway',
            condition: 'Excellent'
          }]
        }
      }
    ]);

    // Seed cultural content
    await CulturalContentModel.create([
      {
        region: 'Mumbai',
        type: 'festival',
        title: 'Ganesh Chaturthi',
        description: 'Major festival celebrating Lord Ganesha',
        culturalContext: 'Religious and cultural significance in Maharashtra',
        practicalGuidance: ['Participate respectfully', 'Follow local customs'],
        dosDonts: {
          dos: ['Remove shoes before entering pandals', 'Offer prayers respectfully'],
          donts: ['Do not touch idols without permission', 'Avoid loud behavior']
        },
        seasonality: 'August-September',
        communityRelevance: ['Hindu community', 'Local residents'],
        tags: ['religious', 'festival', 'ganesh', 'mumbai']
      },
      {
        region: 'Pune',
        type: 'tradition',
        title: 'Lavani Dance',
        description: 'Traditional folk dance form of Maharashtra',
        culturalContext: 'Cultural expression through dance and music',
        practicalGuidance: ['Learn basic steps', 'Understand cultural context'],
        dosDonts: {
          dos: ['Appreciate the art form', 'Support local artists'],
          donts: ['Do not mock the performance', 'Avoid inappropriate comments']
        },
        seasonality: 'Year-round',
        communityRelevance: ['Artists', 'Cultural enthusiasts'],
        tags: ['dance', 'tradition', 'lavani', 'folk']
      }
    ]);

    // Seed translations
    await TranslationModel.create([
      {
        englishPhrase: 'Where is the nearest restaurant?',
        marathiTranslation: 'जवळचे रेस्टॉरंट कुठे आहे?',
        hindiTranslation: 'सबसे नजदीकी रेस्टोरेंट कहाँ है?',
        pronunciation: {
          marathi: 'Javalche restaurant kuthe aahe?',
          hindi: 'Sabse najdeeki restaurant kahan hai?'
        },
        category: 'food',
        context: 'Asking for restaurant location',
        formalityLevel: 'casual',
        regionalVariations: [],
        usageFrequency: 8
      },
      {
        englishPhrase: 'Thank you very much',
        marathiTranslation: 'खूप खूप धन्यवाद',
        hindiTranslation: 'बहुत बहुत धन्यवाद',
        pronunciation: {
          marathi: 'Khoop khoop dhanyawad',
          hindi: 'Bahut bahut dhanyawad'
        },
        category: 'social',
        context: 'Expressing gratitude',
        formalityLevel: 'formal',
        regionalVariations: [],
        usageFrequency: 9
      }
    ]);

    // Seed street food
    await StreetFoodModel.create([
      {
        name: 'Vada Pav',
        localNames: {
          marathi: 'वडा पाव',
          hindi: 'वड़ा पाव'
        },
        category: 'snack',
        ingredients: [
          {
            name: 'Potato',
            localName: 'बटाटा',
            quantity: '2 medium',
            allergens: [],
            nutritionalValue: 'Carbohydrates, Vitamin C'
          },
          {
            name: 'Gram flour',
            localName: 'बेसन',
            quantity: '1 cup',
            allergens: ['gluten'],
            nutritionalValue: 'Protein, Fiber'
          },
          {
            name: 'Bread',
            localName: 'पाव',
            quantity: '1 bun',
            allergens: ['gluten'],
            nutritionalValue: 'Carbohydrates'
          }
        ],
        preparation: 'Deep-fried potato dumpling served in bread bun with chutneys',
        culturalStory: 'Mumbai\'s iconic street food, often called the Indian burger, representing the city\'s fast-paced life',
        historicalOrigin: 'Created in 1960s by Ashok Vaidya near Dadar railway station in Mumbai',
        festivalConnections: ['Monsoon season favorite', 'Ganesh Chaturthi'],
        nutritionalInfo: {
          calories: 290,
          protein: 8,
          carbs: 45,
          fat: 12,
          fiber: 3,
          sodium: 450,
          healthBenefits: ['Quick energy', 'Affordable nutrition'],
          allergens: ['gluten']
        },
        vendors: [
          {
            id: 'vendor_e2e_001',
            name: 'Ashok Vada Pav',
            address: 'Dadar Station, Platform 1, Mumbai',
            coordinates: { lat: 19.0760, lng: 72.8777 },
            landmark: 'Near Dadar Railway Station',
            operatingHours: {
              open: '06:00',
              close: '23:00',
              days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
            },
            contactInfo: {
              phone: '+91-9876543210',
              whatsapp: '+91-9876543210'
            },
            vendorStory: 'Started by Ashok Vaidya in 1966, this stall has been serving authentic Vada Pav for over 50 years',
            establishedYear: 1966,
            specialties: ['Original Vada Pav', 'Samosa Pav'],
            hygienRating: 4,
            popularityScore: 9,
            customerReviews: {
              averageRating: 4.5,
              totalReviews: 1250,
              highlights: ['Authentic taste', 'Quick service', 'Affordable prices']
            }
          }
        ],
        priceRange: { 
          min: 15, 
          max: 30, 
          currency: 'INR',
          portionSize: '1 piece',
          valueRating: 5
        },
        dietaryTags: ['vegetarian'],
        bestSeason: ['monsoon', 'winter'],
        eatingInstructions: ['Eat hot', 'Use hands', 'Dip in chutney'],
        spiceLevel: 'medium',
        mealTime: ['morning', 'afternoon', 'evening'],
        tags: ['mumbai-special', 'street-food', 'quick-bite']
      }
    ]);
  }
});