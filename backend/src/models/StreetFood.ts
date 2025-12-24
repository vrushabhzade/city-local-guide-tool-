import mongoose, { Schema, Document } from 'mongoose';
import { StreetFoodItem } from '../../../shared/src/types/Food';

// Mongoose document interface
export interface StreetFoodDocument extends Omit<StreetFoodItem, '_id'>, Document {}

// Sub-schemas
const LocalNamesSchema = new Schema({
  marathi: { type: String, required: true },
  hindi: { type: String, required: true }
}, { _id: false });

const IngredientSchema = new Schema({
  name: { type: String, required: true },
  localName: { type: String, required: true },
  quantity: { type: String },
  allergens: [{ type: String }],
  nutritionalValue: { type: String }
}, { _id: false });

const NutritionalInfoSchema = new Schema({
  calories: { type: Number },
  protein: { type: Number },
  carbs: { type: Number },
  fat: { type: Number },
  fiber: { type: Number },
  sodium: { type: Number },
  healthBenefits: [{ type: String }],
  allergens: [{ type: String }]
}, { _id: false });

const GeoPointSchema = new Schema({
  lat: { type: Number, required: true, min: -90, max: 90 },
  lng: { type: Number, required: true, min: -180, max: 180 }
}, { _id: false });

const OperatingHoursSchema = new Schema({
  open: { type: String, required: true },
  close: { type: String, required: true },
  days: [{ type: String, required: true }]
}, { _id: false });

const ContactInfoSchema = new Schema({
  phone: { type: String },
  whatsapp: { type: String }
}, { _id: false });

const CustomerReviewsSchema = new Schema({
  averageRating: { type: Number, min: 1, max: 5, required: true },
  totalReviews: { type: Number, min: 0, required: true },
  highlights: [{ type: String }]
}, { _id: false });

const VendorLocationSchema = new Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  address: { type: String, required: true },
  coordinates: { type: GeoPointSchema, required: true },
  landmark: { type: String, required: true },
  operatingHours: { type: OperatingHoursSchema, required: true },
  contactInfo: { type: ContactInfoSchema, required: true },
  vendorStory: { type: String, required: true },
  establishedYear: { type: Number },
  specialties: [{ type: String }],
  hygienRating: { type: Number, min: 1, max: 5, required: true },
  popularityScore: { type: Number, min: 1, max: 10, required: true },
  customerReviews: { type: CustomerReviewsSchema, required: true }
}, { _id: false });

const PriceRangeSchema = new Schema({
  min: { type: Number, required: true, min: 0 },
  max: { type: Number, required: true, min: 0 },
  currency: { type: String, enum: ['INR'], default: 'INR' },
  portionSize: { type: String, required: true },
  valueRating: { type: Number, min: 1, max: 5, required: true }
}, { _id: false });

// Main Street Food Item schema
const StreetFoodSchema = new Schema<StreetFoodDocument>({
  name: { 
    type: String, 
    required: true,
    trim: true,
    index: true 
  },
  localNames: { 
    type: LocalNamesSchema, 
    required: true 
  },
  category: { 
    type: String, 
    enum: ['breakfast', 'snack', 'lunch', 'dinner', 'dessert', 'beverage', 'festival', 'regional'], 
    required: true,
    index: true 
  },
  ingredients: [IngredientSchema],
  preparation: { 
    type: String, 
    required: true 
  },
  culturalStory: { 
    type: String, 
    required: true 
  },
  historicalOrigin: { 
    type: String, 
    required: true 
  },
  festivalConnections: [{ 
    type: String 
  }],
  nutritionalInfo: { 
    type: NutritionalInfoSchema, 
    required: true 
  },
  vendors: [VendorLocationSchema],
  priceRange: { 
    type: PriceRangeSchema, 
    required: true 
  },
  dietaryTags: [{ 
    type: String,
    index: true 
  }],
  bestSeason: [{ 
    type: String 
  }],
  eatingInstructions: [{ 
    type: String 
  }],
  spiceLevel: { 
    type: String, 
    enum: ['mild', 'medium', 'spicy', 'very-spicy'], 
    required: true,
    index: true 
  },
  mealTime: [{ 
    type: String, 
    enum: ['morning', 'afternoon', 'evening', 'night', 'anytime'],
    index: true 
  }],
  tags: [{ 
    type: String,
    index: true 
  }]
}, {
  timestamps: true,
  collection: 'street_food'
});

// Indexes for better search performance
StreetFoodSchema.index({ 
  name: 'text', 
  'localNames.marathi': 'text', 
  'localNames.hindi': 'text',
  culturalStory: 'text',
  tags: 'text'
});
StreetFoodSchema.index({ category: 1, spiceLevel: 1 });
StreetFoodSchema.index({ dietaryTags: 1 });
StreetFoodSchema.index({ mealTime: 1 });
StreetFoodSchema.index({ 'priceRange.min': 1, 'priceRange.max': 1 });
StreetFoodSchema.index({ 'vendors.coordinates': '2dsphere' });

// Static methods
StreetFoodSchema.statics.findByCategory = function(category: string) {
  return this.find({ category }).sort({ name: 1 });
};

StreetFoodSchema.statics.findBySpiceLevel = function(spiceLevel: string) {
  return this.find({ spiceLevel }).sort({ name: 1 });
};

StreetFoodSchema.statics.findByDietaryTags = function(tags: string[]) {
  return this.find({ dietaryTags: { $in: tags } }).sort({ name: 1 });
};

StreetFoodSchema.statics.findByMealTime = function(mealTime: string) {
  return this.find({ mealTime: mealTime }).sort({ name: 1 });
};

StreetFoodSchema.statics.findByPriceRange = function(minPrice: number, maxPrice: number) {
  return this.find({
    'priceRange.min': { $gte: minPrice },
    'priceRange.max': { $lte: maxPrice }
  }).sort({ 'priceRange.min': 1 });
};

StreetFoodSchema.statics.findBySeason = function(season: string) {
  return this.find({ bestSeason: season }).sort({ name: 1 });
};

StreetFoodSchema.statics.findByFestival = function(festival: string) {
  return this.find({ 
    festivalConnections: new RegExp(festival, 'i') 
  }).sort({ name: 1 });
};

StreetFoodSchema.statics.searchFood = function(query: string) {
  return this.find({
    $text: { $search: query }
  }, {
    score: { $meta: 'textScore' }
  }).sort({ score: { $meta: 'textScore' } });
};

StreetFoodSchema.statics.findNearby = function(lat: number, lng: number, maxDistance: number = 5) {
  return this.find({
    'vendors.coordinates': {
      $near: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: maxDistance * 1000 // Convert km to meters
      }
    }
  });
};

StreetFoodSchema.statics.findPopular = function(limit: number = 20) {
  return this.find().sort({ 'vendors.popularityScore': -1 }).limit(limit);
};

// Instance methods
StreetFoodSchema.methods.addVendor = function(vendor: any) {
  this.vendors.push(vendor);
  return this.save();
};

StreetFoodSchema.methods.removeVendor = function(vendorId: string) {
  this.vendors = this.vendors.filter((v: any) => v.id !== vendorId);
  return this.save();
};

StreetFoodSchema.methods.addTag = function(tag: string) {
  if (!this.tags.includes(tag)) {
    this.tags.push(tag);
  }
  return this.save();
};

StreetFoodSchema.methods.getAveragePrice = function(): number {
  return (this.priceRange.min + this.priceRange.max) / 2;
};

StreetFoodSchema.methods.isVegetarian = function(): boolean {
  return this.dietaryTags.includes('vegetarian') || this.dietaryTags.includes('vegan');
};

// Pre-save middleware
StreetFoodSchema.pre('save', function(next) {
  // Ensure tags and dietary tags are unique and lowercase
  this.tags = [...new Set(this.tags.map((tag: string) => tag.toLowerCase().trim()))];
  this.dietaryTags = [...new Set(this.dietaryTags.map((tag: string) => tag.toLowerCase().trim()))];
  
  // Validate price range
  if (this.priceRange.min > this.priceRange.max) {
    return next(new Error('Minimum price cannot be greater than maximum price'));
  }
  
  next();
});

export const StreetFoodModel = mongoose.model<StreetFoodDocument>('StreetFood', StreetFoodSchema);