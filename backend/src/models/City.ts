import mongoose, { Schema, Document, Model } from 'mongoose';
import { City } from '../../../shared/src/types/City';

// Instance methods interface
interface CityInstanceMethods {
  getDistanceFrom(lat: number, lng: number): number;
}

// Static methods interface
interface CityStaticMethods {
  findByTier(tier: 1 | 2 | 3): Promise<CityDocument[]>;
  findNearby(lat: number, lng: number, maxDistance?: number): Promise<CityDocument[]>;
  searchByName(query: string): Promise<CityDocument[]>;
}

// Mongoose document interface
export interface CityDocument extends Omit<City, '_id'>, Document, CityInstanceMethods {}

// Model interface
export interface CityModel extends Model<CityDocument>, CityStaticMethods {}

// Sub-schemas
const GeoPointSchema = new Schema({
  lat: { type: Number, required: true, min: -90, max: 90 },
  lng: { type: Number, required: true, min: -180, max: 180 }
}, { _id: false });

const DateRangeSchema = new Schema({
  start: { type: Date, required: true },
  end: { type: Date, required: true }
}, { _id: false });

const SeasonSchema = new Schema({
  name: { type: String, required: true },
  months: [{ type: String, required: true }],
  temperature: {
    min: { type: Number, required: true },
    max: { type: Number, required: true },
    unit: { type: String, enum: ['celsius'], default: 'celsius' }
  },
  rainfall: { type: Number, required: true },
  description: { type: String, required: true }
}, { _id: false });

const ClimateInfoSchema = new Schema({
  seasons: [SeasonSchema],
  bestVisitTime: { type: String, required: true },
  monsoonPeriod: DateRangeSchema
}, { _id: false });

const AirportSchema = new Schema({
  code: { type: String, required: true },
  name: { type: String, required: true },
  distance: { type: Number, required: true },
  connectivity: { type: String, required: true }
}, { _id: false });

const RailwayStationSchema = new Schema({
  code: { type: String, required: true },
  name: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['major', 'junction', 'terminal', 'halt'], 
    required: true 
  },
  connectivity: { type: String, required: true }
}, { _id: false });

const HighwaySchema = new Schema({
  number: { type: String, required: true },
  name: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['national', 'state', 'expressway'], 
    required: true 
  },
  condition: { type: String, required: true }
}, { _id: false });

const AccessibilitySchema = new Schema({
  airports: [AirportSchema],
  railwayStations: [RailwayStationSchema],
  highways: [HighwaySchema]
}, { _id: false });

// Main City schema
const CitySchema = new Schema<CityDocument>({
  name: { 
    type: String, 
    required: true, 
    unique: true,
    trim: true,
    index: true 
  },
  tier: { 
    type: Number, 
    enum: [1, 2, 3], 
    required: true,
    index: true 
  },
  population: { 
    type: Number, 
    required: true, 
    min: 0,
    index: true 
  },
  area: { 
    type: Number, 
    required: true, 
    min: 0 
  },
  elevation: { 
    type: Number, 
    required: true 
  },
  coordinates: { 
    type: GeoPointSchema, 
    required: true,
    index: '2dsphere' // For geospatial queries
  },
  climate: { 
    type: ClimateInfoSchema, 
    required: true 
  },
  economicProfile: [{ 
    type: String, 
    required: true 
  }],
  accessibility: { 
    type: AccessibilitySchema, 
    required: true 
  }
}, {
  timestamps: true, // Automatically adds createdAt and updatedAt
  collection: 'cities'
});

// Indexes for better search performance
CitySchema.index({ name: 'text' }); // Text search
CitySchema.index({ tier: 1, population: -1 }); // Compound index for filtering
CitySchema.index({ 'coordinates.lat': 1, 'coordinates.lng': 1 }); // Geospatial index

// Instance methods
CitySchema.methods.getDistanceFrom = function(lat: number, lng: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat - this.coordinates.lat) * Math.PI / 180;
  const dLng = (lng - this.coordinates.lng) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(this.coordinates.lat * Math.PI / 180) * Math.cos(lat * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Static methods
CitySchema.statics.findByTier = function(tier: 1 | 2 | 3) {
  return this.find({ tier }).sort({ population: -1 });
};

CitySchema.statics.findNearby = function(lat: number, lng: number, maxDistance: number = 100) {
  return this.find({
    coordinates: {
      $near: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: maxDistance * 1000 // Convert km to meters
      }
    }
  });
};

CitySchema.statics.searchByName = function(query: string) {
  return this.find({
    $text: { $search: query }
  }, {
    score: { $meta: 'textScore' }
  }).sort({ score: { $meta: 'textScore' } });
};

// Pre-save middleware for validation
CitySchema.pre('save', function(next) {
  // Ensure coordinates are valid
  if (this.coordinates.lat < -90 || this.coordinates.lat > 90) {
    return next(new Error('Invalid latitude'));
  }
  if (this.coordinates.lng < -180 || this.coordinates.lng > 180) {
    return next(new Error('Invalid longitude'));
  }
  next();
});

export const CityModel = mongoose.model<CityDocument, CityModel>('City', CitySchema);