import { Request, Response } from 'express';
import { CityDataRepository } from '../services/CityInfoService/CityDataRepository';
import { AttractionManager } from '../services/CityInfoService/AttractionManager';
import { MockDataService } from '../services/MockDataService';

export class CityController {
  private cityRepository!: CityDataRepository;

  constructor() {
    try {
      this.cityRepository = new CityDataRepository();
    } catch (error) {
      console.warn('⚠️ CityDataRepository initialization failed, using mock data');
    }
  }

  private async useMockData(): Promise<boolean> {
    return (global as any).useMockData === true;
  }

  getCityDetails = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name } = req.params;
      
      if (!name || name.trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'City name is required'
        });
        return;
      }

      let city;
      
      if (await this.useMockData()) {
        city = await MockDataService.getCityByName(name.trim());
        if (!city) {
          res.status(404).json({
            error: 'Not Found',
            message: `City '${name}' not found in Maharashtra (using demo data)`
          });
          return;
        }
      } else {
        city = await this.cityRepository.findByName(name.trim());
        if (!city) {
          res.status(404).json({
            error: 'Not Found',
            message: `City '${name}' not found in Maharashtra`
          });
          return;
        }
        city = city.toObject();
      }

      // Enrich city data with additional information
      const enrichedCity = {
        ...city,
        distanceCalculator: {
          available: true,
          description: 'Use /api/cities/:name/distance endpoint to calculate distances'
        },
        attractions: {
          count: 0, // Attractions are managed separately
          endpoint: `/api/cities/${name}/attractions`
        }
      };

      res.status(200).json({
        success: true,
        data: enrichedCity
      });
    } catch (error) {
      console.error('Error fetching city details:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve city information'
      });
    }
  };

  searchCities = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        q, // text query
        limit = '20',
        offset = '0',
        sortBy = 'name',
        sortOrder = 'asc'
      } = req.query;

      let result;

      if (await this.useMockData()) {
        const cities = await MockDataService.getCities();
        let filteredCities = cities;

        // Apply text search if query provided
        if (q && (q as string).trim() !== '') {
          const query = (q as string).trim().toLowerCase();
          filteredCities = cities.filter(city => 
            city.name.toLowerCase().includes(query) ||
            city.economicProfile.some(profile => profile.toLowerCase().includes(query))
          );
        }

        const limitNum = Math.min(parseInt(limit as string), 100);
        const offsetNum = Math.max(parseInt(offset as string), 0);

        result = {
          cities: filteredCities.slice(offsetNum, offsetNum + limitNum),
          total: filteredCities.length
        };
      } else {
        // Build search filters and options for real database
        const filters: any = {};
        const options = {
          limit: Math.min(parseInt(limit as string), 100),
          offset: Math.max(parseInt(offset as string), 0),
          sortBy: ['name', 'population', 'area', 'tier'].includes(sortBy as string) 
            ? sortBy as 'name' | 'population' | 'area' | 'tier'
            : 'name',
          sortOrder: ['asc', 'desc'].includes(sortOrder as string) 
            ? sortOrder as 'asc' | 'desc'
            : 'asc'
        };

        if (q && (q as string).trim() !== '') {
          const cities = await this.cityRepository.searchByText((q as string).trim());
          result = {
            cities: cities.slice(options.offset, options.offset + options.limit),
            total: cities.length
          };
        } else {
          result = await this.cityRepository.search(filters, options);
        }
      }

      const response = {
        success: true,
        data: {
          cities: result.cities,
          pagination: {
            total: result.total,
            limit: parseInt(limit as string),
            offset: parseInt(offset as string),
            hasMore: parseInt(offset as string) + parseInt(limit as string) < result.total
          }
        }
      };

      res.status(200).json(response);
    } catch (error) {
      console.error('Error searching cities:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to search cities'
      });
    }
  };

  /**
   * GET /api/cities/:name/attractions - Get attractions for a specific city
   */
  getCityAttractions = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name } = req.params;
      const {
        category,
        maxDistance,
        hasEntryFee,
        minDuration,
        maxDuration,
        accessibility,
        sortBy = 'name',
        includeHiddenGems = 'false',
        includeRecommendations = 'false',
        createItinerary = 'false',
        availableHours
      } = req.query;

      if (!name || name.trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'City name is required'
        });
        return;
      }

      const city = await this.cityRepository.findByName(name.trim());
      
      if (!city) {
        res.status(404).json({
          error: 'Not Found',
          message: `City '${name}' not found in Maharashtra`
        });
        return;
      }

      // For demo purposes, generate sample attractions
      // In a real implementation, attractions would be stored separately
      const sampleAttractions = [
        {
          id: `${name.toLowerCase()}-attraction-1`,
          name: `${name} Fort`,
          description: `Historic fort in ${name}`,
          category: 'historical' as const,
          coordinates: city.coordinates,
          estimatedDuration: '2-3 hours',
          openingHours: '9:00 AM - 6:00 PM',
          bestTimeToVisit: 'Morning or evening',
          accessibility: 'Moderate - some stairs involved'
        },
        {
          id: `${name.toLowerCase()}-attraction-2`,
          name: `${name} Temple`,
          description: `Ancient temple in ${name}`,
          category: 'religious' as const,
          coordinates: city.coordinates,
          estimatedDuration: '1-2 hours',
          openingHours: '6:00 AM - 8:00 PM',
          bestTimeToVisit: 'Early morning or evening',
          accessibility: 'Good - wheelchair accessible'
        }
      ];

      // Build attraction filters
      const filters: any = {};
      if (category) filters.category = category;
      if (maxDistance) filters.maxDistance = parseFloat(maxDistance as string);
      if (hasEntryFee !== undefined) filters.hasEntryFee = hasEntryFee === 'true';
      if (minDuration) filters.minDuration = parseFloat(minDuration as string);
      if (maxDuration) filters.maxDuration = parseFloat(maxDuration as string);
      if (accessibility) filters.accessibility = accessibility;

      // Filter and sort attractions
      let attractions = AttractionManager.filterAttractions(
        sampleAttractions, 
        filters, 
        city.coordinates
      );

      attractions = AttractionManager.sortAttractions(
        attractions,
        sortBy as any,
        city.coordinates
      );

      // Prepare response data
      const responseData: any = {
        city: {
          name: city.name,
          coordinates: city.coordinates
        },
        attractions,
        totalCount: attractions.length,
        filters: filters
      };

      // Add duration estimates
      if (attractions.length > 0) {
        responseData.durationEstimates = AttractionManager.estimateTouristDuration(attractions);
      }

      // Add hidden gems if requested
      if (includeHiddenGems === 'true') {
        responseData.hiddenGems = AttractionManager.generateHiddenGems(city.name);
      }

      // Add local recommendations if requested
      if (includeRecommendations === 'true') {
        responseData.localRecommendations = AttractionManager.generateLocalRecommendations(city.name);
      }

      // Create itinerary if requested
      if (createItinerary === 'true' && availableHours) {
        const hours = parseFloat(availableHours as string);
        if (hours > 0) {
          responseData.suggestedItinerary = AttractionManager.createItinerary(
            attractions,
            hours,
            city.coordinates
          );
        }
      }

      res.status(200).json({
        success: true,
        data: responseData
      });
    } catch (error) {
      console.error('Error fetching city attractions:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve city attractions'
      });
    }
  };

  /**
   * GET /api/cities/:name/distance - Calculate distance from city to coordinates
   */
  calculateDistanceFromCity = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name } = req.params;
      const { lat, lng } = req.query;

      if (!name || name.trim() === '') {
        res.status(400).json({
          error: 'Bad Request',
          message: 'City name is required'
        });
        return;
      }

      if (!lat || !lng) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Latitude and longitude are required'
        });
        return;
      }

      const latitude = parseFloat(lat as string);
      const longitude = parseFloat(lng as string);

      if (isNaN(latitude) || isNaN(longitude)) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'Invalid latitude or longitude values'
        });
        return;
      }

      const distance = await this.cityRepository.getDistanceFromCity(
        name.trim(),
        latitude,
        longitude
      );

      if (distance === null) {
        res.status(404).json({
          error: 'Not Found',
          message: `City '${name}' not found in Maharashtra`
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          city: name,
          targetCoordinates: { lat: latitude, lng: longitude },
          distance: {
            kilometers: Math.round(distance * 100) / 100,
            miles: Math.round(distance * 0.621371 * 100) / 100
          }
        }
      });
    } catch (error) {
      console.error('Error calculating distance:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to calculate distance'
      });
    }
  };

  /**
   * GET /api/cities/stats - Get statistics about cities
   */
  getCityStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const tierCounts = await this.cityRepository.getCountByTier();
      const { cities: allCities } = await this.cityRepository.findAll({ limit: 1000 });

      const stats = {
        totalCities: allCities.length,
        byTier: tierCounts,
        averagePopulation: allCities.reduce((sum, city) => sum + city.population, 0) / allCities.length,
        averageArea: allCities.reduce((sum, city) => sum + city.area, 0) / allCities.length,
        economicSectors: this.getUniqueEconomicSectors(allCities),
        lastUpdated: new Date().toISOString()
      };

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching city stats:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve city statistics'
      });
    }
  };

  // Helper method
  private getUniqueEconomicSectors(cities: any[]): string[] {
    const sectors = new Set<string>();
    cities.forEach(city => {
      if (city.economicProfile) {
        city.economicProfile.forEach((sector: string) => sectors.add(sector));
      }
    });
    return Array.from(sectors).sort();
  }
}