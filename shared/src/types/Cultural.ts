import { z } from 'zod';

// Cultural content types and enums
export const CulturalContentTypeSchema = z.enum(['tradition', 'festival', 'etiquette', 'religious']);
export type CulturalContentType = z.infer<typeof CulturalContentTypeSchema>;

export const TraditionSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  historicalContext: z.string(),
  socialContext: z.string(),
  practicalGuidance: z.array(z.string()),
  seasonality: z.string().optional(),
  communityRelevance: z.array(z.string()),
  modernAdaptations: z.string().optional()
});
export type Tradition = z.infer<typeof TraditionSchema>;

export const FestivalSchema = z.object({
  id: z.string(),
  name: z.string(),
  localName: z.string(),
  dates: z.object({
    type: z.enum(['fixed', 'lunar', 'seasonal']),
    schedule: z.string(),
    duration: z.string()
  }),
  significance: z.string(),
  celebrations: z.array(z.string()),
  preparations: z.array(z.string()),
  foodAssociations: z.array(z.string()),
  regionalVariations: z.array(z.string()),
  participationGuidelines: z.array(z.string()),
  photographyRules: z.string()
});
export type Festival = z.infer<typeof FestivalSchema>;

export const SocialNormSchema = z.object({
  category: z.enum(['greeting', 'dining', 'dress', 'behavior', 'communication']),
  description: z.string(),
  dosDonts: z.object({
    dos: z.array(z.string()),
    donts: z.array(z.string())
  }),
  contextualNotes: z.string(),
  genderConsiderations: z.string().optional(),
  ageConsiderations: z.string().optional()
});
export type SocialNorm = z.infer<typeof SocialNormSchema>;

export const ReligiousSiteSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['temple', 'mosque', 'church', 'gurudwara', 'monastery', 'shrine']),
  significance: z.string(),
  etiquette: z.object({
    dressCode: z.array(z.string()),
    behaviorGuidelines: z.array(z.string()),
    photographyRules: z.string(),
    offeringProtocol: z.string().optional(),
    visitingHours: z.string(),
    specialConsiderations: z.array(z.string())
  }),
  accessibility: z.string(),
  culturalContext: z.string()
});
export type ReligiousSite = z.infer<typeof ReligiousSiteSchema>;

export const EtiquetteRuleSchema = z.object({
  context: z.enum(['dining', 'religious', 'social', 'business', 'family']),
  rule: z.string(),
  explanation: z.string(),
  importance: z.enum(['critical', 'important', 'recommended']),
  consequences: z.string().optional(),
  alternatives: z.array(z.string()).optional()
});
export type EtiquetteRule = z.infer<typeof EtiquetteRuleSchema>;

export const LanguageInfoSchema = z.object({
  primaryLanguages: z.array(z.string()),
  commonPhrases: z.array(z.object({
    english: z.string(),
    local: z.string(),
    pronunciation: z.string(),
    context: z.string()
  })),
  dialectVariations: z.array(z.string()),
  communicationStyle: z.string()
});
export type LanguageInfo = z.infer<typeof LanguageInfoSchema>;

// Main Cultural Info interface
export const CulturalInfoSchema = z.object({
  region: z.string(),
  traditions: z.array(TraditionSchema),
  festivals: z.array(FestivalSchema),
  socialNorms: z.array(SocialNormSchema),
  religiousSites: z.array(ReligiousSiteSchema),
  etiquette: z.array(EtiquetteRuleSchema),
  languageContext: LanguageInfoSchema,
  environmentalAwareness: z.array(z.string()),
  genderConsiderations: z.array(z.string())
});
export type CulturalInfo = z.infer<typeof CulturalInfoSchema>;

// Database model for Cultural Content
export const CulturalContentSchema = z.object({
  _id: z.string().optional(),
  region: z.string(),
  type: CulturalContentTypeSchema,
  title: z.string(),
  description: z.string(),
  culturalContext: z.string(),
  practicalGuidance: z.array(z.string()),
  dosDonts: z.object({
    dos: z.array(z.string()),
    donts: z.array(z.string())
  }),
  seasonality: z.string(),
  communityRelevance: z.array(z.string()),
  tags: z.array(z.string()),
  createdAt: z.date(),
  updatedAt: z.date()
});

export type CulturalContent = z.infer<typeof CulturalContentSchema>;