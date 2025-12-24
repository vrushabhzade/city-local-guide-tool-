import { z } from 'zod';

// Base types and enums
export const CityTierSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export type CityTier = z.infer<typeof CityTierSchema>;

export const GeoPointSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180)
});
export type GeoPoint = z.infer<typeof GeoPointSchema>;

export const DateRangeSchema = z.object({
  start: z.string().datetime(),
  end: z.string().datetime()
});
export type DateRange = z.infer<typeof DateRangeSchema>;

export const SeasonSchema = z.object({
  name: z.string(),
  months: z.array(z.string()),
  temperature: z.object({
    min: z.number(),
    max: z.number(),
    unit: z.literal('celsius')
  }),
  rainfall: z.number(),
  description: z.string()
});
export type Season = z.infer<typeof SeasonSchema>;

export const ClimateInfoSchema = z.object({
  seasons: z.array(SeasonSchema),
  bestVisitTime: z.string(),
  monsoonPeriod: DateRangeSchema
});
export type ClimateInfo = z.infer<typeof ClimateInfoSchema>;

export const ContactSchema = z.object({
  type: z.enum(['police', 'hospital', 'fire', 'tourist_helpline']),
  name: z.string(),
  phone: z.string(),
  address: z.string().optional()
});
export type Contact = z.infer<typeof ContactSchema>;

export const AttractionSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  category: z.enum(['historical', 'religious', 'natural', 'cultural', 'modern']),
  coordinates: GeoPointSchema,
  estimatedDuration: z.string(),
  entryFee: z.object({
    amount: z.number(),
    currency: z.literal('INR')
  }).optional(),
  openingHours: z.string(),
  bestTimeToVisit: z.string(),
  accessibility: z.string()
});
export type Attraction = z.infer<typeof AttractionSchema>;

export const TransportOptionSchema = z.object({
  type: z.enum(['bus', 'train', 'auto', 'taxi', 'metro', 'flight']),
  availability: z.string(),
  costRange: z.object({
    min: z.number(),
    max: z.number(),
    currency: z.literal('INR')
  }),
  description: z.string()
});
export type TransportOption = z.infer<typeof TransportOptionSchema>;

export const AccommodationTypeSchema = z.object({
  type: z.enum(['hotel', 'guesthouse', 'hostel', 'resort', 'homestay']),
  priceRange: z.object({
    min: z.number(),
    max: z.number(),
    currency: z.literal('INR')
  }),
  amenities: z.array(z.string()),
  description: z.string()
});
export type AccommodationType = z.infer<typeof AccommodationTypeSchema>;

export const AirportSchema = z.object({
  code: z.string(),
  name: z.string(),
  distance: z.number(),
  connectivity: z.string()
});
export type Airport = z.infer<typeof AirportSchema>;

export const RailwayStationSchema = z.object({
  code: z.string(),
  name: z.string(),
  category: z.enum(['major', 'junction', 'terminal', 'halt']),
  connectivity: z.string()
});
export type RailwayStation = z.infer<typeof RailwayStationSchema>;

export const HighwaySchema = z.object({
  number: z.string(),
  name: z.string(),
  type: z.enum(['national', 'state', 'expressway']),
  condition: z.string()
});
export type Highway = z.infer<typeof HighwaySchema>;

export const AccessibilitySchema = z.object({
  airports: z.array(AirportSchema),
  railwayStations: z.array(RailwayStationSchema),
  highways: z.array(HighwaySchema)
});
export type Accessibility = z.infer<typeof AccessibilitySchema>;

// Main City interface
export const CityInfoSchema = z.object({
  id: z.string(),
  name: z.string(),
  tier: CityTierSchema,
  population: z.number().positive(),
  area: z.number().positive(),
  elevation: z.number(),
  coordinates: GeoPointSchema,
  climate: ClimateInfoSchema,
  attractions: z.array(AttractionSchema),
  transportation: z.array(TransportOptionSchema),
  accommodation: z.array(AccommodationTypeSchema),
  safetyRating: z.number().min(1).max(10),
  emergencyContacts: z.array(ContactSchema),
  economicProfile: z.array(z.string()),
  accessibility: AccessibilitySchema,
  historicalContext: z.string(),
  hiddenGems: z.array(z.string()),
  localRecommendations: z.array(z.string()),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export type CityInfo = z.infer<typeof CityInfoSchema>;

// Database model (for MongoDB)
export const CitySchema = z.object({
  _id: z.string().optional(),
  name: z.string(),
  tier: CityTierSchema,
  population: z.number().positive(),
  area: z.number().positive(),
  elevation: z.number(),
  coordinates: GeoPointSchema,
  climate: ClimateInfoSchema,
  economicProfile: z.array(z.string()),
  accessibility: AccessibilitySchema,
  createdAt: z.date(),
  updatedAt: z.date()
});

export type City = z.infer<typeof CitySchema>;