import { StreetFoodModel, StreetFoodDocument } from '../../models/StreetFood';
import { VendorLocation } from '../../../../shared/src/types/Food';

export interface VendorSearchOptions {
  radius?: number; // in kilometers
  minRating?: number;
  maxPrice?: number;
  openNow?: boolean;
  sortBy?: 'distance' | 'rating' | 'popularity' | 'price';
}

export interface VendorStoryData {
  vendorId: string;
  story: string;
  establishedYear?: number;
  familyHistory?: string;
  specialties: string[];
  awards?: string[];
  mediaFeatures?: string[];
}

export interface CostEstimation {
  vendorId: string;
  foodId: string;
  basePrice: number;
  portionSizes: {
    small?: number;
    medium?: number;
    large?: number;
  };
  seasonalPricing?: {
    season: string;
    multiplier: number;
  }[];
  discounts?: {
    type: string;
    description: string;
    amount: number;
  }[];
  totalEstimate: {
    min: number;
    max: number;
    recommended: number;
  };
}

export class VendorLocationService {
  /**
   * Find vendors near a specific location
   */
  async findVendorsNearby(
    latitude: number,
    longitude: number,
    options: VendorSearchOptions = {}
  ): Promise<{ vendors: VendorLocation[]; foods: StreetFoodDocument[] }> {
    const { 
      radius = 5, 
      minRating = 1, 
      maxPrice = Infinity,
      openNow = false,
      sortBy = 'distance' 
    } = options;

    let matchStage: any = {
      'vendors.coordinates': {
        $near: {
          $geometry: { type: 'Point', coordinates: [longitude, latitude] },
          $maxDistance: radius * 1000 // Convert km to meters
        }
      },
      'vendors.customerReviews.averageRating': { $gte: minRating },
      'priceRange.max': { $lte: maxPrice }
    };

    // Filter by operating hours if openNow is true
    if (openNow) {
      const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
      
      matchStage['vendors.operatingHours.days'] = currentDay;
      // Note: This is a simplified time check - in production, you'd want more sophisticated time parsing
    }

    const foods = await StreetFoodModel.find(matchStage);
    
    // Extract and flatten vendors
    const vendors: VendorLocation[] = [];
    foods.forEach(food => {
      food.vendors.forEach(vendor => {
        vendors.push(vendor);
      });
    });

    // Sort vendors based on criteria
    this.sortVendors(vendors, sortBy, latitude, longitude);

    return { vendors, foods };
  }

  /**
   * Get detailed vendor information including story and background
   */
  async getVendorDetails(vendorId: string): Promise<{
    vendor: VendorLocation | null;
    foods: StreetFoodDocument[];
    story: VendorStoryData | null;
  }> {
    const foods = await StreetFoodModel.find({
      'vendors.id': vendorId
    });

    let vendor: VendorLocation | null = null;
    let story: VendorStoryData | null = null;

    if (foods.length > 0) {
      // Find the vendor in the first food item (should be consistent across all)
      vendor = foods[0].vendors.find(v => v.id === vendorId) || null;
      
      if (vendor) {
        story = {
          vendorId: vendor.id,
          story: vendor.vendorStory,
          establishedYear: vendor.establishedYear,
          specialties: vendor.specialties,
          // Additional story data would come from a separate collection in a real app
          familyHistory: `${vendor.name} has been serving authentic Maharashtra street food for ${
            vendor.establishedYear ? new Date().getFullYear() - vendor.establishedYear : 'many'
          } years.`,
          awards: vendor.customerReviews.highlights.filter(h => 
            h.toLowerCase().includes('award') || h.toLowerCase().includes('winner')
          ),
          mediaFeatures: vendor.customerReviews.highlights.filter(h => 
            h.toLowerCase().includes('featured') || h.toLowerCase().includes('tv') || h.toLowerCase().includes('newspaper')
          )
        };
      }
    }

    return { vendor, foods, story };
  }

  /**
   * Get cost estimation for food items at a specific vendor
   */
  async getCostEstimation(
    vendorId: string, 
    foodId: string,
    portionSize: 'small' | 'medium' | 'large' = 'medium'
  ): Promise<CostEstimation | null> {
    const food = await StreetFoodModel.findById(foodId);
    if (!food) return null;

    const vendor = food.vendors.find(v => v.id === vendorId);
    if (!vendor) return null;

    const basePrice = food.priceRange.min;
    
    // Calculate portion-based pricing
    const portionMultipliers = {
      small: 0.7,
      medium: 1.0,
      large: 1.4
    };

    const portionSizes = {
      small: Math.round(basePrice * portionMultipliers.small),
      medium: Math.round(basePrice * portionMultipliers.medium),
      large: Math.round(basePrice * portionMultipliers.large)
    };

    // Seasonal pricing (simplified - would be more complex in real app)
    const seasonalPricing = [
      { season: 'monsoon', multiplier: 1.1 }, // June-September (6-9)
      { season: 'festival', multiplier: 1.2 }, // October-November (10-11)
      { season: 'winter', multiplier: 1.0 }, // December-February (12,1,2)
      { season: 'summer', multiplier: 0.9 }   // March-May (3-5)
    ];

    // Potential discounts based on vendor popularity and ratings
    const discounts = [];
    if (vendor.customerReviews.averageRating >= 4.5) {
      discounts.push({
        type: 'quality',
        description: 'High-rated vendor premium',
        amount: 0.1 // 10% premium for quality
      });
    }

    if (vendor.popularityScore <= 3) {
      discounts.push({
        type: 'discovery',
        description: 'Hidden gem discount',
        amount: -0.15 // 15% discount for less popular but good vendors
      });
    }

    const selectedPrice = portionSizes[portionSize];
    const totalEstimate = {
      min: Math.round(selectedPrice * 0.9),
      max: Math.round(selectedPrice * 1.2),
      recommended: selectedPrice
    };

    return {
      vendorId,
      foodId,
      basePrice,
      portionSizes,
      seasonalPricing,
      discounts,
      totalEstimate
    };
  }

  /**
   * Add or update vendor information
   */
  async updateVendorInfo(
    foodId: string,
    vendorId: string,
    updates: Partial<VendorLocation>
  ): Promise<StreetFoodDocument | null> {
    const food = await StreetFoodModel.findById(foodId);
    if (!food) return null;

    const vendorIndex = food.vendors.findIndex(v => v.id === vendorId);
    if (vendorIndex === -1) return null;

    // Update vendor information
    Object.assign(food.vendors[vendorIndex], updates);
    
    return await food.save();
  }

  /**
   * Add new vendor to a food item
   */
  async addVendor(
    foodId: string,
    vendorData: VendorLocation
  ): Promise<StreetFoodDocument | null> {
    const food = await StreetFoodModel.findById(foodId);
    if (!food) return null;

    // Check if vendor already exists
    const existingVendor = food.vendors.find(v => v.id === vendorData.id);
    if (existingVendor) {
      throw new Error('Vendor already exists for this food item');
    }

    food.vendors.push(vendorData);
    return await food.save();
  }

  /**
   * Remove vendor from a food item
   */
  async removeVendor(foodId: string, vendorId: string): Promise<StreetFoodDocument | null> {
    const food = await StreetFoodModel.findById(foodId);
    if (!food) return null;

    food.vendors = food.vendors.filter(v => v.id !== vendorId);
    return await food.save();
  }

  /**
   * Get vendors by rating range
   */
  async getVendorsByRating(
    minRating: number = 4.0,
    maxRating: number = 5.0
  ): Promise<{ vendors: VendorLocation[]; foods: StreetFoodDocument[] }> {
    const foods = await StreetFoodModel.find({
      'vendors.customerReviews.averageRating': {
        $gte: minRating,
        $lte: maxRating
      }
    });

    const vendors: VendorLocation[] = [];
    foods.forEach(food => {
      food.vendors
        .filter(vendor => 
          vendor.customerReviews.averageRating >= minRating &&
          vendor.customerReviews.averageRating <= maxRating
        )
        .forEach(vendor => vendors.push(vendor));
    });

    return { vendors, foods };
  }

  /**
   * Get vendor statistics and analytics
   */
  async getVendorAnalytics(): Promise<{
    totalVendors: number;
    averageRating: number;
    ratingDistribution: Record<string, number>;
    popularityDistribution: Record<string, number>;
    locationClusters: Array<{
      area: string;
      vendorCount: number;
      averageRating: number;
    }>;
  }> {
    const foods = await StreetFoodModel.find();
    
    const allVendors: VendorLocation[] = [];
    foods.forEach(food => {
      food.vendors.forEach(vendor => allVendors.push(vendor));
    });

    const totalVendors = allVendors.length;
    const averageRating = allVendors.reduce((sum, v) => sum + v.customerReviews.averageRating, 0) / totalVendors;

    // Rating distribution
    const ratingDistribution: Record<string, number> = {};
    allVendors.forEach(vendor => {
      const rating = Math.floor(vendor.customerReviews.averageRating);
      const key = `${rating}-${rating + 1}`;
      ratingDistribution[key] = (ratingDistribution[key] || 0) + 1;
    });

    // Popularity distribution
    const popularityDistribution: Record<string, number> = {};
    allVendors.forEach(vendor => {
      const popularity = Math.floor(vendor.popularityScore / 2) * 2; // Group by 2s
      const key = `${popularity}-${popularity + 2}`;
      popularityDistribution[key] = (popularityDistribution[key] || 0) + 1;
    });

    // Location clusters (simplified - would use proper geospatial clustering in production)
    const locationClusters = this.analyzeLocationClusters(allVendors);

    return {
      totalVendors,
      averageRating,
      ratingDistribution,
      popularityDistribution,
      locationClusters
    };
  }

  /**
   * Private helper method to sort vendors
   */
  private sortVendors(
    vendors: VendorLocation[], 
    sortBy: string, 
    userLat?: number, 
    userLng?: number
  ): void {
    vendors.sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.customerReviews.averageRating - a.customerReviews.averageRating;
        case 'popularity':
          return b.popularityScore - a.popularityScore;
        case 'price':
          // Would need to access food pricing - simplified here
          return 0;
        case 'distance':
        default:
          if (userLat && userLng) {
            const distA = this.calculateDistance(userLat, userLng, a.coordinates.lat, a.coordinates.lng);
            const distB = this.calculateDistance(userLat, userLng, b.coordinates.lat, b.coordinates.lng);
            return distA - distB;
          }
          return a.name.localeCompare(b.name);
      }
    });
  }

  /**
   * Calculate distance between two points using Haversine formula
   */
  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Analyze location clusters for vendor distribution
   */
  private analyzeLocationClusters(vendors: VendorLocation[]): Array<{
    area: string;
    vendorCount: number;
    averageRating: number;
  }> {
    // Simplified clustering based on landmark/address keywords
    const clusters: Record<string, { vendors: VendorLocation[]; ratings: number[] }> = {};
    
    vendors.forEach(vendor => {
      // Extract area from landmark or address
      const area = this.extractAreaFromAddress(vendor.landmark || vendor.address);
      if (!clusters[area]) {
        clusters[area] = { vendors: [], ratings: [] };
      }
      clusters[area].vendors.push(vendor);
      clusters[area].ratings.push(vendor.customerReviews.averageRating);
    });

    return Object.entries(clusters).map(([area, data]) => ({
      area,
      vendorCount: data.vendors.length,
      averageRating: data.ratings.reduce((sum, rating) => sum + rating, 0) / data.ratings.length
    }));
  }

  /**
   * Extract area name from address string
   */
  private extractAreaFromAddress(address: string): string {
    // Simplified area extraction - would be more sophisticated in production
    const commonAreas = ['Pune', 'Mumbai', 'Nashik', 'Aurangabad', 'Nagpur', 'Kolhapur'];
    const foundArea = commonAreas.find(area => 
      address.toLowerCase().includes(area.toLowerCase())
    );
    return foundArea || 'Other';
  }
}