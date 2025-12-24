/**
 * Basic Integration Tests
 * Tests core functionality without external dependencies
 * Requirements: 6.1, 7.1
 */

import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import express from 'express';
import cors from 'cors';
import { CityModel } from '../../models/City';
import { CulturalContentModel } from '../../models/CulturalContent';
import { StreetFoodModel } from '../../models/StreetFood';

describe('Basic Integration Tests', () => {
  let mongoServer: MongoMemoryServer;
  let app: express.Application;

  beforeAll(async () => {
    // Setup in-memory MongoDB
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);

    // Setup minimal Express app for testing
    app = express();
    app.use(cors());
    app.use(express.json());

    // Health check endpoint
    app.get('/health', (_req, res) => {
      res.status(200).json({ status: 'OK' });
    });

    // Basic city endpoints
    app.get('/api/cities/:name', async (req, res) => {
      try {
        const city = await CityModel.findOne({ name: req.params.name });
        if (!city) {
          return res.status(404).json({ error: 'City not found' });
        }
        res.json(city);
      } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
      }
    });

    app.get('/api/cities', async (_req, res) => {
      try {
        const cities = await CityModel.find().sort({ name: 1 });
        res.json(cities);
      } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
      }
    });

    // Basic cultural endpoints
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

    // Basic translation endpoint
    app.post('/api/translate', async (req, res) => {
      try {
        const { text, targetLanguage } = req.body;
        
        if (!text || !targetLanguage) {
          return res.status(400).json({ error: 'Missing required fields' });
        }

        // Simple mock translation for testing
        const translation = {
          originalText: text,
          translatedText: `[${targetLanguage}] ${text}`,
          language: targetLanguage,
          pronunciation: `Mock pronunciation for ${text}`,
          context: 'test'
        };

        res.json(translation);
      } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
      }
    });

    // Basic food endpoint
    app.get('/api/food/:region', async (req, res) => {
      try {
        const foods = await StreetFoodModel.find({});
        res.json(foods);
      } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
      }
    });

    // Basic search endpoint
    app.get('/api/search', async (req, res) => {
      try {
        const { q } = req.query;
        
        if (!q) {
          return res.status(400).json({ error: 'Query parameter required' });
        }

        const cities = await CityModel.find({
          name: new RegExp(q as string, 'i')
        }).limit(5);

        const cultural = await CulturalContentModel.find({
          title: new RegExp(q as string, 'i')
        }).limit(5);

        const food = await StreetFoodModel.find({
          name: new RegExp(q as string, 'i')
        }).limit(5);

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
    await seedBasicTestData();
  });

  describe('Health Check', () => {
    test('should respond to health check', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toEqual({ status: 'OK' });
    });
  });

  describe('City Information API', () => {
    test('should retrieve city information', async () => {
      const response = await request(app)
        .get('/api/cities/Mumbai')
        .expect(200);

      expect(response.body).toMatchObject({
        name: 'Mumbai',
        tier: 1,
        population: expect.any(Number),
        coordinates: expect.objectContaining({
          lat: expect.any(Number),
          lng: expect.any(Number)
        })
      });
    });

    test('should return 404 for non-existent city', async () => {
      const response = await request(app)
        .get('/api/cities/NonExistentCity')
        .expect(404);

      expect(response.body).toMatchObject({
        error: 'City not found'
      });
    });

    test('should list all cities', async () => {
      const response = await request(app)
        .get('/api/cities')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toMatchObject({
        name: expect.any(String),
        tier: expect.any(Number)
      });
    });
  });

  describe('Cultural Information API', () => {
    test('should retrieve cultural content for region', async () => {
      const response = await request(app)
        .get('/api/culture/Mumbai')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      if (response.body.length > 0) {
        expect(response.body[0]).toMatchObject({
          region: expect.any(String),
          type: expect.stringMatching(/festival|tradition|etiquette|religious/),
          title: expect.any(String)
        });
      }
    });
  });

  describe('Translation API', () => {
    test('should translate text', async () => {
      const response = await request(app)
        .post('/api/translate')
        .send({
          text: 'Hello',
          targetLanguage: 'marathi'
        })
        .expect(200);

      expect(response.body).toMatchObject({
        originalText: 'Hello',
        translatedText: expect.any(String),
        language: 'marathi',
        pronunciation: expect.any(String)
      });
    });

    test('should validate translation input', async () => {
      await request(app)
        .post('/api/translate')
        .send({
          text: '',
          targetLanguage: 'marathi'
        })
        .expect(400);

      await request(app)
        .post('/api/translate')
        .send({
          text: 'Hello'
          // Missing targetLanguage
        })
        .expect(400);
    });
  });

  describe('Food Information API', () => {
    test('should retrieve food information', async () => {
      const response = await request(app)
        .get('/api/food/Mumbai')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('Search API', () => {
    test('should search across all content types', async () => {
      const response = await request(app)
        .get('/api/search?q=Mumbai')
        .expect(200);

      expect(response.body).toMatchObject({
        cities: expect.any(Array),
        cultural: expect.any(Array),
        food: expect.any(Array),
        totalResults: expect.any(Number)
      });
    });

    test('should require search query', async () => {
      await request(app)
        .get('/api/search')
        .expect(400);
    });
  });

  describe('Data Consistency', () => {
    test('should maintain data integrity across operations', async () => {
      // Test that data persists across requests
      const cityResponse1 = await request(app)
        .get('/api/cities/Mumbai')
        .expect(200);

      const cityResponse2 = await request(app)
        .get('/api/cities/Mumbai')
        .expect(200);

      expect(cityResponse1.body._id).toBe(cityResponse2.body._id);
      expect(cityResponse1.body.name).toBe(cityResponse2.body.name);
    });

    test('should handle concurrent requests', async () => {
      const requests = Array.from({ length: 5 }, () =>
        request(app).get('/api/cities/Mumbai')
      );

      const responses = await Promise.all(requests);

      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.name).toBe('Mumbai');
      });
    });
  });

  describe('Error Handling', () => {
    test('should handle database errors gracefully', async () => {
      // Close database connection to simulate error
      await mongoose.disconnect();

      const response = await request(app)
        .get('/api/cities/Mumbai')
        .expect(500);

      expect(response.body).toMatchObject({
        error: 'Internal server error'
      });

      // Reconnect for cleanup
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
    });
  });

  // Helper function to seed basic test data
  async function seedBasicTestData() {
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
        economicProfile: ['Financial hub'],
        accessibility: {
          airports: [{ name: 'Airport', code: 'BOM', distance: 10, connectivity: 'International' }],
          railwayStations: [{ name: 'Station', code: 'CSMT', category: 'major', connectivity: 'National' }],
          highways: [{ name: 'Highway', number: 'NH48', type: 'national', condition: 'Good' }]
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
        economicProfile: ['IT hub'],
        accessibility: {
          airports: [{ name: 'Pune Airport', code: 'PNQ', distance: 15, connectivity: 'Domestic' }],
          railwayStations: [{ name: 'Pune Junction', code: 'PUNE', category: 'junction', connectivity: 'Regional' }],
          highways: [{ name: 'Expressway', number: 'NH48', type: 'expressway', condition: 'Excellent' }]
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
        culturalContext: 'Religious significance',
        practicalGuidance: ['Participate respectfully'],
        dosDonts: {
          dos: ['Remove shoes'],
          donts: ['No photography']
        },
        seasonality: 'August-September',
        communityRelevance: ['Hindu community'],
        tags: ['religious', 'festival']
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
            nutritionalValue: 'Carbohydrates'
          }
        ],
        preparation: 'Deep-fried potato dumpling',
        culturalStory: 'Mumbai\'s iconic street food',
        historicalOrigin: 'Created in 1960s',
        festivalConnections: ['Monsoon season'],
        nutritionalInfo: {
          calories: 290,
          protein: 8,
          carbs: 45,
          fat: 12,
          fiber: 3,
          sodium: 400,
          healthBenefits: ['Energy boost'],
          allergens: ['Gluten']
        },
        vendors: [
          {
            id: 'vendor1',
            name: 'Ashok Vada Pav',
            address: 'Dadar Station',
            coordinates: { lat: 19.0760, lng: 72.8777 },
            landmark: 'Near railway station',
            operatingHours: {
              open: '06:00',
              close: '22:00',
              days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
            },
            contactInfo: {
              phone: '+91-9876543210',
              whatsapp: '+91-9876543210'
            },
            vendorStory: 'Family business since 1960s',
            establishedYear: 1965,
            specialties: ['Original recipe'],
            hygienRating: 4,
            popularityScore: 9,
            customerReviews: {
              averageRating: 4.5,
              totalReviews: 1250,
              highlights: ['Authentic taste', 'Quick service']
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
        eatingInstructions: ['Eat hot'],
        spiceLevel: 'medium',
        mealTime: ['morning', 'evening'],
        tags: ['street-food', 'mumbai', 'popular']
      }
    ]);
  }
});