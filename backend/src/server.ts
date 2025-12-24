import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config/environment';
import { connectDatabase } from './config/database';
import { connectRedis } from './config/redis';
import { getDataSyncService, getSchedulerService } from './services/SynchronizationService';
import { FallbackService } from './services/FallbackService';
import { 
  cityRoutes, 
  culturalRoutes, 
  translationRoutes, 
  trafficRoutes, 
  foodRoutes,
  searchRoutes
} from './routes';
import comprehensiveFoodRoutes from './routes/comprehensiveFoodRoutes';
import { 
  errorHandler, 
  notFoundHandler, 
  sanitizeRequest
} from './middleware';

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: config.CORS_ORIGIN,
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX_REQUESTS,
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request sanitization
app.use(sanitizeRequest);

// Health check endpoint
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    environment: config.NODE_ENV,
  });
});

// API routes
app.use('/api/cities', cityRoutes);
app.use('/api/culture', culturalRoutes);
app.use('/api/translate', translationRoutes);
app.use('/api/routes', trafficRoutes);
app.use('/api/food', foodRoutes);
app.use('/api/comprehensive-food', comprehensiveFoodRoutes);
app.use('/api/search', searchRoutes);

// 404 handler for undefined routes
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    // Initialize fallback service
    const fallbackService = FallbackService.getInstance();
    await fallbackService.initialize();
    
    // Connect to databases
    await connectDatabase();
    
    // Try to connect to Redis, but continue without it if it fails
    try {
      await connectRedis();
    } catch (error) {
      console.warn('⚠️ Continuing without Redis cache');
    }
    
    // Initialize synchronization services
    const dataSyncService = getDataSyncService({
      enableRealTimeTraffic: config.NODE_ENV === 'production',
      enableSeasonalUpdates: true,
      enableFestivalSync: true,
      trafficUpdateInterval: 5 * 60 * 1000, // 5 minutes
      seasonalContentInterval: 24 * 60 * 60 * 1000, // 24 hours
      festivalCalendarInterval: 12 * 60 * 60 * 1000 // 12 hours
    });

    const schedulerService = getSchedulerService();
    
    // Start synchronization services
    await dataSyncService.startSynchronization();
    schedulerService.startAll();
    
    // Start HTTP server
    app.listen(config.PORT, () => {
      console.log(`🚀 Server running on port ${config.PORT}`);
      console.log(`📍 Environment: ${config.NODE_ENV}`);
      console.log(`🌐 CORS origin: ${config.CORS_ORIGIN}`);
      console.log(`🔄 Data synchronization: Active`);
      console.log(`📅 Scheduler: ${schedulerService.getSchedulerStats().activeTasks} active tasks`);
      console.log(`🛣️  API endpoints:`);
      console.log(`   - Cities: http://localhost:${config.PORT}/api/cities`);
      console.log(`   - Culture: http://localhost:${config.PORT}/api/culture`);
      console.log(`   - Translation: http://localhost:${config.PORT}/api/translate`);
      console.log(`   - Routes: http://localhost:${config.PORT}/api/routes`);
      console.log(`   - Food: http://localhost:${config.PORT}/api/food`);
      console.log(`   - Comprehensive Food: http://localhost:${config.PORT}/api/comprehensive-food`);
      console.log(`   - Search: http://localhost:${config.PORT}/api/search`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  
  // Stop synchronization services
  const dataSyncService = getDataSyncService();
  const schedulerService = getSchedulerService();
  
  await dataSyncService.stopSynchronization();
  schedulerService.stopAll();
  
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  
  // Stop synchronization services
  const dataSyncService = getDataSyncService();
  const schedulerService = getSchedulerService();
  
  await dataSyncService.stopSynchronization();
  schedulerService.stopAll();
  
  process.exit(0);
});

startServer();