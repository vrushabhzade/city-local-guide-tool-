import mongoose, { Schema, Document } from 'mongoose';
import { TranslationEntry } from '../../../shared/src/types/Translation';

// Mongoose document interface
export interface TranslationDocument extends Omit<TranslationEntry, '_id'>, Document {}

// Sub-schemas
const PronunciationSchema = new Schema({
  marathi: { type: String, required: true },
  hindi: { type: String, required: true }
}, { _id: false });

const RegionalVariationSchema = new Schema({
  region: { type: String, required: true },
  variation: { type: String, required: true },
  pronunciation: { type: String, required: true },
  usage: { type: String, required: true }
}, { _id: false });

// Main Translation Entry schema
const TranslationSchema = new Schema<TranslationDocument>({
  englishPhrase: { 
    type: String, 
    required: true,
    trim: true,
    index: true 
  },
  marathiTranslation: { 
    type: String, 
    required: true,
    trim: true,
    index: true 
  },
  hindiTranslation: { 
    type: String, 
    required: true,
    trim: true,
    index: true 
  },
  pronunciation: { 
    type: PronunciationSchema, 
    required: true 
  },
  category: { 
    type: String, 
    enum: [
      'greeting', 'market', 'food', 'transport', 'social', 
      'emergency', 'directions', 'accommodation', 'shopping', 'cultural'
    ], 
    required: true,
    index: true 
  },
  context: { 
    type: String, 
    required: true 
  },
  formalityLevel: { 
    type: String, 
    enum: ['formal', 'casual', 'friendly'], 
    required: true,
    index: true 
  },
  regionalVariations: [RegionalVariationSchema],
  usageFrequency: { 
    type: Number, 
    min: 0, 
    max: 10, 
    default: 5,
    index: true 
  },
  culturalSensitivity: { 
    type: String, 
    enum: ['low', 'medium', 'high'], 
    default: 'medium',
    index: true 
  },
  tags: [{ 
    type: String, 
    index: true 
  }]
}, {
  timestamps: true,
  collection: 'translations'
});

// Indexes for better search performance
TranslationSchema.index({ 
  englishPhrase: 'text', 
  marathiTranslation: 'text', 
  hindiTranslation: 'text',
  context: 'text',
  tags: 'text'
});
TranslationSchema.index({ category: 1, formalityLevel: 1 });
TranslationSchema.index({ usageFrequency: -1 });
TranslationSchema.index({ culturalSensitivity: 1, category: 1 });

// Static methods
TranslationSchema.statics.findByCategory = function(category: string) {
  return this.find({ category }).sort({ usageFrequency: -1 });
};

TranslationSchema.statics.findByFormality = function(formalityLevel: string) {
  return this.find({ formalityLevel }).sort({ usageFrequency: -1 });
};

TranslationSchema.statics.searchTranslations = function(query: string) {
  return this.find({
    $text: { $search: query }
  }, {
    score: { $meta: 'textScore' }
  }).sort({ score: { $meta: 'textScore' } });
};

TranslationSchema.statics.findByEnglish = function(englishPhrase: string) {
  return this.find({
    englishPhrase: new RegExp(englishPhrase, 'i')
  }).sort({ usageFrequency: -1 });
};

TranslationSchema.statics.findByMarathi = function(marathiText: string) {
  return this.find({
    marathiTranslation: new RegExp(marathiText, 'i')
  }).sort({ usageFrequency: -1 });
};

TranslationSchema.statics.findByHindi = function(hindiText: string) {
  return this.find({
    hindiTranslation: new RegExp(hindiText, 'i')
  }).sort({ usageFrequency: -1 });
};

TranslationSchema.statics.findPopular = function(limit: number = 20) {
  return this.find().sort({ usageFrequency: -1 }).limit(limit);
};

TranslationSchema.statics.findByCategoryAndFormality = function(category: string, formalityLevel: string) {
  return this.find({ category, formalityLevel }).sort({ usageFrequency: -1 });
};

TranslationSchema.statics.findHighSensitivity = function() {
  return this.find({ culturalSensitivity: 'high' }).sort({ category: 1 });
};

// Instance methods
TranslationSchema.methods.incrementUsage = function() {
  if (this.usageFrequency < 10) {
    this.usageFrequency += 0.1;
  }
  return this.save();
};

TranslationSchema.methods.addRegionalVariation = function(variation: any) {
  this.regionalVariations.push(variation);
  return this.save();
};

TranslationSchema.methods.addTag = function(tag: string) {
  if (!this.tags.includes(tag)) {
    this.tags.push(tag);
  }
  return this.save();
};

// Pre-save middleware
TranslationSchema.pre('save', function(next) {
  // Ensure tags are unique and lowercase
  this.tags = [...new Set(this.tags.map((tag: string) => tag.toLowerCase().trim()))];
  
  // Round usage frequency to 1 decimal place
  this.usageFrequency = Math.round(this.usageFrequency * 10) / 10;
  
  next();
});

export const TranslationModel = mongoose.model<TranslationDocument>('Translation', TranslationSchema);