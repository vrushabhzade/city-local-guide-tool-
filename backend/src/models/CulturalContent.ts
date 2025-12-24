import mongoose, { Schema, Document } from 'mongoose';
import { CulturalContent } from '../../../shared/src/types/Cultural';

// Mongoose document interface
export interface CulturalContentDocument extends Omit<CulturalContent, '_id'>, Document {}

// Sub-schemas
const DosDontsSchema = new Schema({
  dos: [{ type: String, required: true }],
  donts: [{ type: String, required: true }]
}, { _id: false });

// Main Cultural Content schema
const CulturalContentSchema = new Schema<CulturalContentDocument>({
  region: { 
    type: String, 
    required: true,
    trim: true,
    index: true 
  },
  type: { 
    type: String, 
    enum: ['tradition', 'festival', 'etiquette', 'religious'], 
    required: true,
    index: true 
  },
  title: { 
    type: String, 
    required: true,
    trim: true,
    index: true 
  },
  description: { 
    type: String, 
    required: true 
  },
  culturalContext: { 
    type: String, 
    required: true 
  },
  practicalGuidance: [{ 
    type: String, 
    required: true 
  }],
  dosDonts: { 
    type: DosDontsSchema, 
    required: true 
  },
  seasonality: { 
    type: String, 
    required: true 
  },
  communityRelevance: [{ 
    type: String, 
    required: true 
  }],
  tags: [{ 
    type: String, 
    required: true,
    index: true 
  }]
}, {
  timestamps: true,
  collection: 'cultural_content'
});

// Indexes for better search performance
CulturalContentSchema.index({ title: 'text', description: 'text', tags: 'text' });
CulturalContentSchema.index({ region: 1, type: 1 });
CulturalContentSchema.index({ type: 1, seasonality: 1 });

// Static methods
CulturalContentSchema.statics.findByRegion = function(region: string) {
  return this.find({ region: new RegExp(region, 'i') }).sort({ createdAt: -1 });
};

CulturalContentSchema.statics.findByType = function(type: string) {
  return this.find({ type }).sort({ title: 1 });
};

CulturalContentSchema.statics.findByTags = function(tags: string[]) {
  return this.find({ tags: { $in: tags } }).sort({ createdAt: -1 });
};

CulturalContentSchema.statics.searchContent = function(query: string) {
  return this.find({
    $text: { $search: query }
  }, {
    score: { $meta: 'textScore' }
  }).sort({ score: { $meta: 'textScore' } });
};

CulturalContentSchema.statics.findSeasonal = function(season: string) {
  return this.find({
    seasonality: new RegExp(season, 'i')
  }).sort({ title: 1 });
};

// Instance methods
CulturalContentSchema.methods.addTag = function(tag: string) {
  if (!this.tags.includes(tag)) {
    this.tags.push(tag);
  }
  return this.save();
};

CulturalContentSchema.methods.removeTag = function(tag: string) {
  this.tags = this.tags.filter((t: string) => t !== tag);
  return this.save();
};

// Pre-save middleware
CulturalContentSchema.pre('save', function(next) {
  // Ensure tags are unique and lowercase
  this.tags = [...new Set(this.tags.map((tag: string) => tag.toLowerCase().trim()))];
  next();
});

export const CulturalContentModel = mongoose.model<CulturalContentDocument>('CulturalContent', CulturalContentSchema);