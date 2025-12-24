/**
 * Property-Based Tests for City Selection Cultural Display
 * Feature: maharashtra-culture-guide, Property 8: City Selection Cultural Display
 * Validates: Requirements 1.5
 */

import * as fc from 'fast-check';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { CityDataRepository } from '../../CityInfoService/CityDataRepository';
import { CulturalContentRepository } from '../CulturalContentRepository';
import { FestivalCalendarService } from '../FestivalCalendarService';
import { CityModel } from '../../../models/City';
import { CulturalContentModel } from '../../../models/CulturalContent';

// Mock Redis client to avoid initialization issues in tests
jest.mock('../../../config/redis', () => ({
  connectRedis: jest.fn(),
  getRedisClient: jest.fn(() => ({
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    exists: jest.fn(),
    expire: jest.fn(),
    flushAll: jest.fn(),
    quit: jest.fn(),
    isOpen: true,
    isReady: true
  })),
  disconnectRedis: jest.fn()
}));

// Mock CacheService to avoid Redis dependency
jest.mock('../../../services/CacheService/CacheService', () => ({
  CacheService: jest.fn().mockImplementation(() => ({
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    exists: jest.fn(),
    clear: jest.fn()
  })),
  getCacheService: jest.fn(() => ({
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    exists: jest.fn(),
    clear: jest.fn()
  }))
}));

// Mock CityDataCache to avoid Redis dependency
jest.mock('../../../services/CacheService/CityDataCache', () => ({
  CityDataCache: jest.fn().mockImplementation(() => ({
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    exists: jest.fn(),
    clear: jest.fn()
  })),
  getCityDataCache: jest.fn(() => ({
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    exists: jest.fn(),
    clear: jest.fn()
  }))
}));

describe('Property Tests: City Selection Cultural Display', () => {
  let mongoServer: MongoMemoryServer;
  let cityRepository: CityDataRepository;
  let culturalRepository: CulturalContentRepository;
  let festivalService: FestivalCalendarService;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
    
    cityRepository = new CityDataRepository();
    culturalRepository = new CulturalContentRepository();
    festivalService = new FestivalCalendarService(culturalRepository);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    // Clear database before each test
    await CityModel.deleteMany({});
    await CulturalContentModel.deleteMany({});
    
    // Wait a bit to ensure cleanup is complete
    await new Promise(resolve => setTimeout(resolve, 100));
  });

  // Helper function to get region from city name
  const getCityRegion = (cityName: string): string => {
    const cityToRegionMap: Record<string, string> = {
      'Mumbai': 'Mumbai Metropolitan Region',
      'Pune': 'Western Maharashtra',
      'Nagpur': 'Vidarbha',
      'Nashik': 'Western Maharashtra',
      'Aurangabad': 'Marathwada',
      'Solapur': 'Western Maharashtra',
      'Amravati': 'Vidarbha',
      'Kolhapur': 'Western Maharashtra',
      'Sangli': 'Western Maharashtra',
      'Jalgaon': 'Khandesh',
      'Akola': 'Vidarbha',
      'Latur': 'Marathwada'
    };

    // Extract base city name (remove unique identifier)
    const baseCityName = cityName.split('_')[0];
    return cityToRegionMap[baseCityName] || 'Western Maharashtra';
  };

  // Generators for test data
  const maharashtraCitiesArb = fc.constantFrom(
    'Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Solapur', 
    'Amravati', 'Kolhapur', 'Sangli', 'Jalgaon', 'Akola', 'Latur'
  );

  const maharashtraRegionsArb = fc.constantFrom(
    'Western Maharashtra', 'Vidarbha', 'Marathwada', 'Konkan', 
    'Khandesh', 'Mumbai Metropolitan Region'
  );

  const safeStringArb = (minLength: number = 1, maxLength: number = 100) => 
    fc.string({ minLength, maxLength })
      .filter(s => s.trim().length >= minLength)
      .map(s => s.trim())
      .filter(s => {
        const regexSpecialChars = /[()[\]{}*+?^$|\\]/;
        return !regexSpecialChars.test(s);
      })
      .map(s => s || 'default');

  const cityDataArb = fc.record({
    name: maharashtraCitiesArb.map(city => `${city}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`).noShrink(),
    tier: fc.constantFrom(1 as const, 2 as const, 3 as const),
    population: fc.integer({ min: 50000, max: 20000000 }),
    area: fc.float({ min: 10, max: 5000 }),
    elevation: fc.integer({ min: 0, max: 2000 }),
    coordinates: fc.record({
      lat: fc.float({ min: Math.fround(15.6), max: Math.fround(22.0) }), // Maharashtra latitude range
      lng: fc.float({ min: Math.fround(72.6), max: Math.fround(80.9) })  // Maharashtra longitude range
    }),
    climate: fc.record({
      seasons: fc.array(fc.record({
        name: fc.constantFrom('Winter', 'Summer', 'Monsoon', 'Post-Monsoon'),
        months: fc.array(fc.constantFrom('Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'), { minLength: 2, maxLength: 4 }),
        temperature: fc.record({
          min: fc.integer({ min: 10, max: 25 }),
          max: fc.integer({ min: 25, max: 45 }),
          unit: fc.constant('celsius' as const)
        }),
        rainfall: fc.integer({ min: 0, max: 3000 }),
        description: safeStringArb(10, 100)
      }), { minLength: 3, maxLength: 4 }),
      bestVisitTime: fc.constantFrom('October to March', 'November to February', 'Winter months'),
      monsoonPeriod: fc.record({
        start: fc.constant('2024-06-01T00:00:00.000Z'),
        end: fc.constant('2024-09-30T23:59:59.999Z')
      })
    }),
    economicProfile: fc.array(fc.constantFrom('Agriculture', 'Manufacturing', 'IT Services', 'Tourism', 'Textiles', 'Automotive'), { minLength: 1, maxLength: 4 }),
    accessibility: fc.record({
      airports: fc.array(fc.record({
        code: fc.string({ minLength: 3, maxLength: 3 }).map(s => s.toUpperCase()),
        name: safeStringArb(5, 50),
        distance: fc.integer({ min: 5, max: 200 }),
        connectivity: safeStringArb(10, 100)
      }), { minLength: 0, maxLength: 2 }),
      railwayStations: fc.array(fc.record({
        code: fc.string({ minLength: 2, maxLength: 4 }).map(s => s.toUpperCase()),
        name: safeStringArb(5, 50),
        category: fc.constantFrom('major' as const, 'junction' as const, 'terminal' as const, 'halt' as const),
        connectivity: safeStringArb(10, 100)
      }), { minLength: 1, maxLength: 3 }),
      highways: fc.array(fc.record({
        number: fc.string({ minLength: 2, maxLength: 6 }),
        name: safeStringArb(5, 50),
        type: fc.constantFrom('national' as const, 'state' as const, 'expressway' as const),
        condition: fc.constantFrom('Excellent', 'Good', 'Fair')
      }), { minLength: 1, maxLength: 3 })
    })
  });

  const culturalContentArb = fc.record({
    region: maharashtraRegionsArb,
    type: fc.constantFrom('tradition' as const, 'festival' as const, 'etiquette' as const, 'religious' as const),
    title: safeStringArb(5, 100),
    description: safeStringArb(20, 500),
    culturalContext: safeStringArb(20, 500),
    practicalGuidance: fc.array(safeStringArb(10, 200), { minLength: 1, maxLength: 5 }),
    dosDonts: fc.record({
      dos: fc.array(safeStringArb(5, 100), { minLength: 1, maxLength: 5 }),
      donts: fc.array(safeStringArb(5, 100), { minLength: 1, maxLength: 5 })
    }),
    seasonality: fc.constantFrom('Spring', 'Summer', 'Monsoon', 'Winter', 'Year-round', 'October', 'November', 'December'),
    communityRelevance: fc.array(safeStringArb(3, 50), { minLength: 1, maxLength: 3 }),
    tags: fc.array(safeStringArb(2, 30), { minLength: 1, maxLength: 5 })
  });

  /**
   * Property 8: City Selection Cultural Display
   * For any city selection, the system should automatically display region-specific 
   * cultural practices and festival calendars
   */
  test('Property 8: City selection triggers cultural display', async () => {
    await fc.assert(
      fc.asyncProperty(
        cityDataArb,
        fc.array(culturalContentArb, { minLength: 2, maxLength: 5 }),
        async (cityData, culturalContents) => {
          // Clear database for this iteration
          await CityModel.deleteMany({});
          await CulturalContentModel.deleteMany({});
          
          // Create city in database (or use existing if already created)
          let savedCity = await cityRepository.findByName(cityData.name);
          if (!savedCity) {
            savedCity = await cityRepository.create(cityData);
          }
          expect(savedCity).toBeTruthy();
          expect(savedCity.name).toBe(cityData.name);

          const cityRegion = getCityRegion(cityData.name);
          
          // Create cultural content for the city's region
          const regionCulturalContents = culturalContents.map(content => ({
            ...content,
            region: cityRegion
          }));

          const savedCulturalContents = [];
          for (const content of regionCulturalContents) {
            const saved = await culturalRepository.create(content);
            savedCulturalContents.push(saved);
          }

          // Simulate city selection by retrieving the city
          const selectedCity = await cityRepository.findByName(cityData.name);
          expect(selectedCity).toBeTruthy();
          expect(selectedCity!.name).toBe(cityData.name);

          // When a city is selected, the system should automatically display 
          // region-specific cultural practices and festival calendars
          
          // 1. Retrieve cultural practices for the city's region
          const culturalPractices = await culturalRepository.findByRegion(cityRegion);
          
          // Verify cultural practices are displayed
          expect(culturalPractices.length).toBeGreaterThan(0);
          expect(culturalPractices.length).toBe(regionCulturalContents.length);
          
          // Verify all cultural practices belong to the correct region
          culturalPractices.forEach(practice => {
            expect(practice.region).toBe(cityRegion);
            expect(practice._id).toBeTruthy();
            expect(practice.title).toBeTruthy();
            expect(practice.description).toBeTruthy();
            expect(practice.culturalContext).toBeTruthy();
            expect(practice.practicalGuidance.length).toBeGreaterThan(0);
            expect(practice.dosDonts.dos.length).toBeGreaterThan(0);
            expect(practice.dosDonts.donts.length).toBeGreaterThan(0);
          });

          // 2. Retrieve festival calendar for the city's region
          const festivals = await culturalRepository.getFestivals(cityRegion);
          const festivalCalendar = await festivalService.getUpcomingFestivals(cityRegion);
          
          // Verify festival calendar is displayed
          expect(festivals).toBeDefined();
          expect(Array.isArray(festivals)).toBe(true);
          expect(festivalCalendar).toBeDefined();
          expect(Array.isArray(festivalCalendar)).toBe(true);
          
          // If there are festivals in the cultural content, verify they are accessible
          const festivalContents = regionCulturalContents.filter(content => content.type === 'festival');
          if (festivalContents.length > 0) {
            expect(festivals.length).toBeGreaterThan(0);
            
            // Verify festival information completeness
            festivals.forEach(festival => {
              expect(festival._id).toBeTruthy();
              expect(festival.title).toBeTruthy();
              expect(festival.description).toBeTruthy();
              expect(festival.culturalContext).toBeTruthy();
              expect(festival.type).toBe('festival');
              expect(festival.region).toBe(cityRegion);
            });
          }

          // 3. Verify cultural content types are comprehensive
          const traditions = await culturalRepository.getTraditions(cityRegion);
          const etiquette = await culturalRepository.getEtiquette(cityRegion);
          const religiousInfo = await culturalRepository.getReligiousInfo(cityRegion);
          
          expect(traditions).toBeDefined();
          expect(etiquette).toBeDefined();
          expect(religiousInfo).toBeDefined();
          
          // Verify that each type of cultural content is properly categorized
          const allCulturalContent = [...traditions, ...festivals, ...etiquette, ...religiousInfo];
          expect(allCulturalContent.length).toBe(culturalPractices.length);
          
          // Verify each cultural content type has appropriate information
          allCulturalContent.forEach(content => {
            expect(content.region).toBe(cityRegion);
            expect(['tradition', 'festival', 'etiquette', 'religious']).toContain(content.type);
            
            // Type-specific validation
            switch (content.type) {
              case 'tradition':
                expect(content.culturalContext).toBeTruthy();
                expect(content.communityRelevance.length).toBeGreaterThan(0);
                break;
              case 'festival':
                expect(content.seasonality).toBeTruthy();
                expect(content.practicalGuidance.length).toBeGreaterThan(0);
                break;
              case 'etiquette':
                expect(content.dosDonts.dos.length).toBeGreaterThan(0);
                expect(content.dosDonts.donts.length).toBeGreaterThan(0);
                break;
              case 'religious':
                expect(content.culturalContext).toBeTruthy();
                expect(content.dosDonts.dos.length).toBeGreaterThan(0);
                break;
            }
          });

          // 4. Verify automatic display means immediate availability without additional queries
          // The cultural content should be retrievable immediately after city selection
          const immediateRetrieval = await culturalRepository.findByRegion(cityRegion);
          expect(immediateRetrieval.length).toBe(culturalPractices.length);
          expect(immediateRetrieval).toEqual(culturalPractices);
        }
      ),
      { numRuns: 5 }
    );
  }, 30000);

  /**
   * Property 8.1: Festival Calendar Integration
   * For any city selection, festival calendars should be automatically available
   */
  test('Property 8.1: Festival calendar automatic display', async () => {
    await fc.assert(
      fc.asyncProperty(
        cityDataArb,
        fc.array(culturalContentArb.filter(content => content.type === 'festival'), { minLength: 1, maxLength: 3 }),
        async (cityData, festivalContents) => {
          // Clear database for this iteration
          await CityModel.deleteMany({});
          await CulturalContentModel.deleteMany({});
          
          // Create city (or use existing if already created)
          let savedCity = await cityRepository.findByName(cityData.name);
          if (!savedCity) {
            savedCity = await cityRepository.create(cityData);
          }
          
          const cityRegion = getCityRegion(cityData.name);
          
          // Create festival content for the region
          const regionFestivals = festivalContents.map(festival => ({
            ...festival,
            region: cityRegion,
            type: 'festival' as const
          }));

          for (const festival of regionFestivals) {
            await culturalRepository.create(festival);
          }

          // Simulate city selection
          const selectedCity = await cityRepository.findByName(cityData.name);
          expect(selectedCity).toBeTruthy();

          // Festival calendar should be automatically available
          const upcomingFestivals = await festivalService.getUpcomingFestivals(cityRegion);
          const seasonalFestivals = await festivalService.getSeasonalFestivals('Winter', cityRegion);
          const yearlyCalendar = await festivalService.getYearlyCalendar(2024, cityRegion);
          
          // Verify festival calendar completeness
          expect(upcomingFestivals).toBeDefined();
          expect(Array.isArray(upcomingFestivals)).toBe(true);
          expect(seasonalFestivals).toBeDefined();
          expect(Array.isArray(seasonalFestivals)).toBe(true);
          expect(yearlyCalendar).toBeDefined();
          expect(yearlyCalendar instanceof Map).toBe(true);
          
          // Verify festival information structure
          const allFestivalMethods = [upcomingFestivals, seasonalFestivals];
          allFestivalMethods.forEach(festivals => {
            festivals.forEach(festival => {
              expect(festival.id).toBeTruthy();
              expect(festival.name).toBeTruthy();
              expect(festival.startDate).toBeInstanceOf(Date);
              expect(festival.endDate).toBeInstanceOf(Date);
              expect(['fixed', 'lunar', 'seasonal']).toContain(festival.type);
              expect(festival.significance).toBeTruthy();
              expect(Array.isArray(festival.celebrations)).toBe(true);
              expect(Array.isArray(festival.preparations)).toBe(true);
              expect(Array.isArray(festival.regionalVariations)).toBe(true);
              expect(Array.isArray(festival.participationGuidelines)).toBe(true);
              expect(festival.photographyRules).toBeTruthy();
            });
          });
        }
      ),
      { numRuns: 5 }
    );
  });

  /**
   * Property 8.2: Regional Cultural Practices Completeness
   * For any city selection, all types of cultural practices should be available
   */
  test('Property 8.2: Regional cultural practices completeness', async () => {
    await fc.assert(
      fc.asyncProperty(
        cityDataArb,
        fc.record({
          traditions: fc.array(culturalContentArb.filter(c => c.type === 'tradition'), { minLength: 1, maxLength: 2 }),
          festivals: fc.array(culturalContentArb.filter(c => c.type === 'festival'), { minLength: 1, maxLength: 2 }),
          etiquette: fc.array(culturalContentArb.filter(c => c.type === 'etiquette'), { minLength: 1, maxLength: 2 }),
          religious: fc.array(culturalContentArb.filter(c => c.type === 'religious'), { minLength: 1, maxLength: 2 })
        }),
        async (cityData, culturalContentsByType) => {
          // Clear database for this iteration
          await CityModel.deleteMany({});
          await CulturalContentModel.deleteMany({});
          
          // Create city (or use existing if already created)
          let savedCity = await cityRepository.findByName(cityData.name);
          if (!savedCity) {
            savedCity = await cityRepository.create(cityData);
          }
          
          const cityRegion = getCityRegion(cityData.name);
          
          // Create all types of cultural content
          const allContents = [
            ...culturalContentsByType.traditions.map(c => ({ ...c, region: cityRegion, type: 'tradition' as const })),
            ...culturalContentsByType.festivals.map(c => ({ ...c, region: cityRegion, type: 'festival' as const })),
            ...culturalContentsByType.etiquette.map(c => ({ ...c, region: cityRegion, type: 'etiquette' as const })),
            ...culturalContentsByType.religious.map(c => ({ ...c, region: cityRegion, type: 'religious' as const }))
          ];

          for (const content of allContents) {
            await culturalRepository.create(content);
          }

          // Simulate city selection and verify all cultural practice types are available
          const selectedCity = await cityRepository.findByName(cityData.name);
          expect(selectedCity).toBeTruthy();

          // Verify each type of cultural practice is available
          const traditions = await culturalRepository.getTraditions(cityRegion);
          const festivals = await culturalRepository.getFestivals(cityRegion);
          const etiquette = await culturalRepository.getEtiquette(cityRegion);
          const religiousInfo = await culturalRepository.getReligiousInfo(cityRegion);

          // Verify completeness of each type
          expect(traditions.length).toBe(culturalContentsByType.traditions.length);
          expect(festivals.length).toBe(culturalContentsByType.festivals.length);
          expect(etiquette.length).toBe(culturalContentsByType.etiquette.length);
          expect(religiousInfo.length).toBe(culturalContentsByType.religious.length);

          // Verify all content belongs to the correct region and type
          [
            { content: traditions, expectedType: 'tradition' },
            { content: festivals, expectedType: 'festival' },
            { content: etiquette, expectedType: 'etiquette' },
            { content: religiousInfo, expectedType: 'religious' }
          ].forEach(({ content, expectedType }) => {
            content.forEach(item => {
              expect(item.region).toBe(cityRegion);
              expect(item.type).toBe(expectedType);
              expect(item._id).toBeTruthy();
              expect(item.title).toBeTruthy();
              expect(item.description).toBeTruthy();
              expect(item.culturalContext).toBeTruthy();
            });
          });

          // Verify total cultural content matches what was created
          const allRetrievedContent = await culturalRepository.findByRegion(cityRegion);
          expect(allRetrievedContent.length).toBe(allContents.length);
        }
      ),
      { numRuns: 3 }
    );
  });
});