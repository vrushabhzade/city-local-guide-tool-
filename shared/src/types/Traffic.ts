import { z } from 'zod';
import { GeoPointSchema } from './City';

// Traffic and journey planning types
export const TransportModeSchema = z.enum(['car', 'bike', 'bus', 'train', 'walk', 'auto', 'taxi']);
export type TransportMode = z.infer<typeof TransportModeSchema>;

export const RouteTypeSchema = z.enum(['fastest', 'safest', 'scenic', 'economical']);
export type RouteType = z.infer<typeof RouteTypeSchema>;

export const TrafficLevelSchema = z.enum(['light', 'moderate', 'heavy', 'severe']);
export type TrafficLevel = z.infer<typeof TrafficLevelSchema>;

export const RoadConditionSchema = z.enum(['excellent', 'good', 'fair', 'poor', 'dangerous']);
export type RoadCondition = z.infer<typeof RoadConditionSchema>;

export const WeatherImpactSchema = z.enum(['none', 'minimal', 'moderate', 'severe', 'dangerous']);
export type WeatherImpact = z.infer<typeof WeatherImpactSchema>;

export const LocationSchema = z.object({
  name: z.string(),
  coordinates: GeoPointSchema,
  address: z.string().optional(),
  landmark: z.string().optional()
});
export type Location = z.infer<typeof LocationSchema>;

export const RouteSegmentSchema = z.object({
  start: LocationSchema,
  end: LocationSchema,
  distance: z.number(),
  estimatedTime: z.number(),
  roadCondition: RoadConditionSchema,
  trafficLevel: TrafficLevelSchema,
  safetyRating: z.number().min(1).max(10),
  tollCost: z.number().optional(),
  fuelCost: z.number().optional(),
  description: z.string()
});
export type RouteSegment = z.infer<typeof RouteSegmentSchema>;

export const RouteSchema = z.object({
  id: z.string(),
  type: RouteTypeSchema,
  segments: z.array(RouteSegmentSchema),
  totalDistance: z.number(),
  totalTime: z.number(),
  totalCost: z.number(),
  safetyRating: z.number().min(1).max(10),
  trafficScore: z.number().min(1).max(10),
  scenicScore: z.number().min(1).max(10).optional(),
  alternativeRoutes: z.array(z.string()),
  warnings: z.array(z.string()),
  recommendations: z.array(z.string())
});
export type Route = z.infer<typeof RouteSchema>;

export const TrafficInfoSchema = z.object({
  currentLevel: TrafficLevelSchema,
  peakHours: z.array(z.object({
    start: z.string(),
    end: z.string(),
    level: TrafficLevelSchema
  })),
  averageSpeed: z.number(),
  incidents: z.array(z.object({
    type: z.enum(['accident', 'construction', 'weather', 'event']),
    location: LocationSchema,
    severity: z.enum(['minor', 'moderate', 'major']),
    description: z.string(),
    estimatedClearance: z.string().optional()
  })),
  lastUpdated: z.string().datetime()
});
export type TrafficInfo = z.infer<typeof TrafficInfoSchema>;

export const SafetyRatingSchema = z.object({
  overall: z.number().min(1).max(10),
  factors: z.object({
    roadCondition: z.number().min(1).max(10),
    trafficDiscipline: z.number().min(1).max(10),
    visibility: z.number().min(1).max(10),
    emergencyServices: z.number().min(1).max(10),
    crimeRate: z.number().min(1).max(10),
    accidentHistory: z.number().min(1).max(10)
  }),
  riskFactors: z.array(z.string()),
  safetyTips: z.array(z.string()),
  emergencyContacts: z.array(z.object({
    service: z.string(),
    number: z.string(),
    coverage: z.string()
  }))
});
export type SafetyRating = z.infer<typeof SafetyRatingSchema>;

export const WeatherImpactAssessmentSchema = z.object({
  currentWeather: z.object({
    condition: z.string(),
    temperature: z.number(),
    humidity: z.number(),
    visibility: z.number(),
    windSpeed: z.number()
  }),
  impact: WeatherImpactSchema,
  recommendations: z.array(z.string()),
  warnings: z.array(z.string()),
  alternativeTimings: z.array(z.string())
});
export type WeatherImpactAssessment = z.infer<typeof WeatherImpactAssessmentSchema>;

export const CostBreakdownSchema = z.object({
  fuel: z.number(),
  tolls: z.number(),
  parking: z.number().optional(),
  publicTransport: z.number().optional(),
  total: z.number(),
  currency: z.literal('INR'),
  perKmCost: z.number(),
  comparison: z.object({
    car: z.number(),
    bike: z.number(),
    bus: z.number(),
    train: z.number().optional()
  })
});
export type CostBreakdown = z.infer<typeof CostBreakdownSchema>;

export const TravelRecommendationSchema = z.object({
  type: z.enum(['timing', 'route', 'transport', 'safety', 'weather']),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
  message: z.string(),
  reasoning: z.string(),
  actionRequired: z.boolean()
});
export type TravelRecommendation = z.infer<typeof TravelRecommendationSchema>;

// Main Journey Plan interface
export const JourneyPlanSchema = z.object({
  origin: LocationSchema,
  destination: LocationSchema,
  transportMode: TransportModeSchema,
  routes: z.array(RouteSchema),
  trafficConditions: TrafficInfoSchema,
  safetyAssessment: SafetyRatingSchema,
  weatherImpact: WeatherImpactAssessmentSchema,
  estimatedCosts: CostBreakdownSchema,
  recommendations: z.array(TravelRecommendationSchema),
  bestDepartureTime: z.string(),
  alternativeOptions: z.array(z.object({
    mode: TransportModeSchema,
    description: z.string(),
    pros: z.array(z.string()),
    cons: z.array(z.string())
  })),
  createdAt: z.string().datetime(),
  validUntil: z.string().datetime()
});

export type JourneyPlan = z.infer<typeof JourneyPlanSchema>;