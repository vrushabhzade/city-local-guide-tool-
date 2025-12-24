import { CityModel, CityDocument } from '../../models/City';
import { City, GeoPoint } from '../../../../shared/src/types/City';
import { FilterQuery, UpdateQuery } from 'mongoose';
import { getCityDataCache } from '../CacheService';

export interface CitySearchFilters {
  tier?: 1 | 2 | 3;
  minPopulation?: number;
  maxPopulation?: number;
  minArea?: number;
  maxArea?: number;
  economicSectors?: string[];
  nearLocation?: {
    coordinates: GeoPoint;
    maxDistance: number; // in kilometers
  };
}

export interface CitySearchOptions {
  limit?: number;
  offset?: number;
  sortBy?: 'name' | 'population' | 'area' | 'tier';
  sortOrder?: 'asc' | 'desc';
}

export class CityDataRepository {
  private cache = getCityDataCache();

  /**
   * Create a new city record
   */
  async create(cityData: Omit<City, '_id' | 'createdAt' | 'updatedAt'>): Promise<CityDocument> {
    try {
      const city = new CityModel(cityData);
      const savedCity = await city.save();
      
      // Invalidate related caches
      await this.cache.clearAllCityCache();
      
      return savedCity;
    } catch (error) {
      throw new Error(`Failed to create city: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Find a city by its unique name
   */
  async findByName(name: string): Promise<CityDocument | null> {
    try {
      // Check cache first
      const cached = await this.cache.getCityByName(name);
      if (cached) {
        return cached;
      }

      // Fetch from database
      const city = await CityModel.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') } 
      });

      // Cache the result if found
      if (city) {
        await this.cache.setCityByName(name, city);
      }

      return city;
    } catch (error) {
      throw new Error(`Failed to find city by name: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Find a city by its MongoDB ID
   */
  async findById(id: string): Promise<CityDocument | null> {
    try {
      return await CityModel.findById(id);
    } catch (error) {
      throw new Error(`Failed to find city by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Search cities with text query and filters
   */
  async searchCities(query: string, options: { tier?: number[]; limit?: number } = {}): Promise<CityDocument[]> {
    try {
      // Check cache first
      const cacheKey = `${query}_${JSON.stringify(options)}`;
      const cached = await this.cache.getCitySearchResults(cacheKey);
      if (cached) {
        return cached;
      }

      const searchQuery: FilterQuery<CityDocument> = {
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { economicProfile: { $regex: query, $options: 'i' } }
        ]
      };

      if (options.tier && options.tier.length > 0) {
        searchQuery.tier = { $in: options.tier };
      }

      const results = await CityModel.find(searchQuery)
        .limit(options.limit || 10)
        .sort({ name: 1 });

      // Cache the results
      await this.cache.setCitySearchResults(cacheKey, results);

      return results;
    } catch (error) {
      throw new Error(`Failed to search cities: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Search cities with text query
   */
  async searchByText(query: string): Promise<CityDocument[]> {
    try {
      return await CityModel.searchByName(query);
    } catch (error) {
      throw new Error(`Failed to search cities: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Find cities by tier
   */
  async findByTier(tier: 1 | 2 | 3): Promise<CityDocument[]> {
    try {
      // Check cache first
      const cached = await this.cache.getCitiesByTier(tier);
      if (cached) {
        return cached;
      }

      const cities = await CityModel.findByTier(tier);
      
      // Cache the results
      await this.cache.setCitiesByTier(tier, cities);
      
      return cities;
    } catch (error) {
      throw new Error(`Failed to find cities by tier: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Find cities near a geographic location
   */
  async findNearby(lat: number, lng: number, maxDistance: number = 100): Promise<CityDocument[]> {
    try {
      return await CityModel.findNearby(lat, lng, maxDistance);
    } catch (error) {
      throw new Error(`Failed to find nearby cities: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Advanced search with multiple filters
   */
  async search(filters: CitySearchFilters, options: CitySearchOptions = {}): Promise<{
    cities: CityDocument[];
    total: number;
  }> {
    try {
      const query: FilterQuery<CityDocument> = {};

      // Apply filters
      if (filters.tier) {
        query.tier = filters.tier;
      }

      if (filters.minPopulation || filters.maxPopulation) {
        query.population = {};
        if (filters.minPopulation) query.population.$gte = filters.minPopulation;
        if (filters.maxPopulation) query.population.$lte = filters.maxPopulation;
      }

      if (filters.minArea || filters.maxArea) {
        query.area = {};
        if (filters.minArea) query.area.$gte = filters.minArea;
        if (filters.maxArea) query.area.$lte = filters.maxArea;
      }

      if (filters.economicSectors && filters.economicSectors.length > 0) {
        query.economicProfile = { $in: filters.economicSectors };
      }

      // Handle geographic search
      if (filters.nearLocation) {
        query.coordinates = {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [filters.nearLocation.coordinates.lng, filters.nearLocation.coordinates.lat]
            },
            $maxDistance: filters.nearLocation.maxDistance * 1000 // Convert km to meters
          }
        };
      }

      // Build sort criteria
      const sortCriteria: Record<string, 1 | -1> = {};
      if (options.sortBy) {
        sortCriteria[options.sortBy] = options.sortOrder === 'desc' ? -1 : 1;
      } else {
        sortCriteria.name = 1; // Default sort by name ascending
      }

      // Execute query with pagination
      const limit = options.limit || 20;
      const offset = options.offset || 0;

      const [cities, total] = await Promise.all([
        CityModel.find(query)
          .sort(sortCriteria)
          .limit(limit)
          .skip(offset),
        CityModel.countDocuments(query)
      ]);

      return { cities, total };
    } catch (error) {
      throw new Error(`Failed to search cities: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update a city by ID
   */
  async updateById(id: string, updateData: UpdateQuery<CityDocument>): Promise<CityDocument | null> {
    try {
      return await CityModel.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );
    } catch (error) {
      throw new Error(`Failed to update city: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update a city by name
   */
  async updateByName(name: string, updateData: UpdateQuery<CityDocument>): Promise<CityDocument | null> {
    try {
      const result = await CityModel.findOneAndUpdate(
        { name: { $regex: new RegExp(`^${name}$`, 'i') } },
        updateData,
        { new: true, runValidators: true }
      );

      // Invalidate cache for this city
      if (result) {
        await this.cache.invalidateCityCache(name);
      }

      return result;
    } catch (error) {
      throw new Error(`Failed to update city by name: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Delete a city by ID
   */
  async deleteById(id: string): Promise<boolean> {
    try {
      const result = await CityModel.findByIdAndDelete(id);
      return result !== null;
    } catch (error) {
      throw new Error(`Failed to delete city: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Delete a city by name
   */
  async deleteByName(name: string): Promise<boolean> {
    try {
      const result = await CityModel.findOneAndDelete({
        name: { $regex: new RegExp(`^${name}$`, 'i') }
      });
      return result !== null;
    } catch (error) {
      throw new Error(`Failed to delete city by name: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get all cities with pagination
   */
  async findAll(options: CitySearchOptions = {}): Promise<{
    cities: CityDocument[];
    total: number;
  }> {
    try {
      const limit = options.limit || 20;
      const offset = options.offset || 0;

      const sortCriteria: Record<string, 1 | -1> = {};
      if (options.sortBy) {
        sortCriteria[options.sortBy] = options.sortOrder === 'desc' ? -1 : 1;
      } else {
        sortCriteria.name = 1;
      }

      const [cities, total] = await Promise.all([
        CityModel.find({})
          .sort(sortCriteria)
          .limit(limit)
          .skip(offset),
        CityModel.countDocuments({})
      ]);

      return { cities, total };
    } catch (error) {
      throw new Error(`Failed to retrieve cities: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Check if a city exists by name
   */
  async exists(name: string): Promise<boolean> {
    try {
      const count = await CityModel.countDocuments({
        name: { $regex: new RegExp(`^${name}$`, 'i') }
      });
      return count > 0;
    } catch (error) {
      throw new Error(`Failed to check city existence: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get cities count by tier
   */
  async getCountByTier(): Promise<Record<1 | 2 | 3, number>> {
    try {
      const result = await CityModel.aggregate([
        {
          $group: {
            _id: '$tier',
            count: { $sum: 1 }
          }
        }
      ]);

      const counts: Record<1 | 2 | 3, number> = { 1: 0, 2: 0, 3: 0 };
      result.forEach(item => {
        if (item._id >= 1 && item._id <= 3) {
          counts[item._id as 1 | 2 | 3] = item.count;
        }
      });

      return counts;
    } catch (error) {
      throw new Error(`Failed to get city counts by tier: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Calculate distance between a city and given coordinates
   */
  async getDistanceFromCity(cityName: string, lat: number, lng: number): Promise<number | null> {
    try {
      const city = await this.findByName(cityName);
      if (!city) return null;

      return city.getDistanceFrom(lat, lng);
    } catch (error) {
      throw new Error(`Failed to calculate distance: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}