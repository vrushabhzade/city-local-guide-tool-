import { z } from 'zod';

// Translation types and enums
export const LanguageSchema = z.enum(['marathi', 'hindi', 'english']);
export type Language = z.infer<typeof LanguageSchema>;

export const FormalityLevelSchema = z.enum(['formal', 'casual', 'friendly']);
export type FormalityLevel = z.infer<typeof FormalityLevelSchema>;

export const PhraseCategorySchema = z.enum([
  'greeting',
  'market',
  'food',
  'transport',
  'social',
  'emergency',
  'directions',
  'accommodation',
  'shopping',
  'cultural'
]);
export type PhraseCategory = z.infer<typeof PhraseCategorySchema>;

export const ToneVariationSchema = z.object({
  level: FormalityLevelSchema,
  text: z.string(),
  pronunciation: z.string(),
  usage: z.string(),
  culturalNote: z.string().optional()
});
export type ToneVariation = z.infer<typeof ToneVariationSchema>;

export const RegionalVariationSchema = z.object({
  region: z.string(),
  variation: z.string(),
  pronunciation: z.string(),
  usage: z.string()
});
export type RegionalVariation = z.infer<typeof RegionalVariationSchema>;

export const TranslationContextSchema = z.object({
  situation: z.string(),
  culturalSignificance: z.string().optional(),
  appropriatenessLevel: z.enum(['always', 'formal', 'informal', 'avoid']),
  genderConsiderations: z.string().optional(),
  ageConsiderations: z.string().optional()
});
export type TranslationContext = z.infer<typeof TranslationContextSchema>;

export const PronunciationGuideSchema = z.object({
  phonetic: z.string(),
  audioUrl: z.string().optional(),
  stressPattern: z.string(),
  commonMistakes: z.array(z.string()),
  tips: z.array(z.string())
});
export type PronunciationGuide = z.infer<typeof PronunciationGuideSchema>;

// Main Translation interface
export const TranslationSchema = z.object({
  originalText: z.string(),
  translatedText: z.string(),
  language: LanguageSchema,
  pronunciation: z.string(),
  context: TranslationContextSchema,
  toneVariations: z.array(ToneVariationSchema),
  category: PhraseCategorySchema,
  regionalVariations: z.array(RegionalVariationSchema),
  culturalNotes: z.array(z.string()),
  usageExamples: z.array(z.string())
});
export type Translation = z.infer<typeof TranslationSchema>;

// Database model for Translation Entry
export const TranslationEntrySchema = z.object({
  _id: z.string().optional(),
  englishPhrase: z.string(),
  marathiTranslation: z.string(),
  hindiTranslation: z.string(),
  pronunciation: z.object({
    marathi: z.string(),
    hindi: z.string()
  }),
  category: PhraseCategorySchema,
  context: z.string(),
  formalityLevel: FormalityLevelSchema,
  regionalVariations: z.array(RegionalVariationSchema),
  usageFrequency: z.number().min(0).max(10),
  culturalSensitivity: z.enum(['low', 'medium', 'high']),
  tags: z.array(z.string()),
  createdAt: z.date(),
  updatedAt: z.date()
});

export type TranslationEntry = z.infer<typeof TranslationEntrySchema>;

// Translation request/response types
export const TranslationRequestSchema = z.object({
  text: z.string().min(1),
  sourceLanguage: LanguageSchema,
  targetLanguage: LanguageSchema,
  category: PhraseCategorySchema.optional(),
  formalityLevel: FormalityLevelSchema.optional(),
  region: z.string().optional()
});
export type TranslationRequest = z.infer<typeof TranslationRequestSchema>;

export const TranslationResponseSchema = z.object({
  originalText: z.string(),
  translations: z.array(TranslationSchema),
  suggestions: z.array(z.string()),
  culturalTips: z.array(z.string()),
  pronunciationGuide: PronunciationGuideSchema
});
export type TranslationResponse = z.infer<typeof TranslationResponseSchema>;