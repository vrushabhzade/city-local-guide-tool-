import mongoose from 'mongoose';
import { config } from './environment';

// Connection options for better performance and reliability
const connectionOptions = {
  maxPoolSize: 10, // Maintain up to 10 socket connections
  serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
  socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
  bufferCommands: false, // Disable mongoose buffering
};

export const connectDatabase = async (): Promise<void> => {
  try {
    const mongoUri = config.MONGODB_URI || 'mongodb://localhost:27017/maharashtra-culture-guide';
    
    // Set up connection event listeners
    mongoose.connection.on('connected', () => {
      console.log('✅ Mongoose connected to MongoDB');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ Mongoose connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ Mongoose disconnected from MongoDB');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('✅ Mongoose connection closed through app termination');
      process.exit(0);
    });
    
    await mongoose.connect(mongoUri, connectionOptions);
    
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.warn('⚠️ MongoDB connection failed, using mock data fallback:', error instanceof Error ? error.message : 'Unknown error');
    console.log('📝 To use full database features, please set up MongoDB:');
    console.log('   1. Install MongoDB locally, or');
    console.log('   2. Use MongoDB Atlas (cloud), or');
    console.log('   3. See SETUP.md for detailed instructions');
    console.log('🔄 Application will continue with limited mock data...');
    
    // Don't exit, continue with mock data
    (global as any).useMockData = true;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ MongoDB disconnection error:', error);
  }
};

// Database health check
export const checkDatabaseHealth = async (): Promise<boolean> => {
  try {
    const state = mongoose.connection.readyState;
    return state === 1; // 1 = connected
  } catch (error) {
    console.error('❌ Database health check failed:', error);
    return false;
  }
};

// Create indexes for all models
export const createIndexes = async (): Promise<void> => {
  try {
    console.log('🔄 Creating database indexes...');
    
    // Import models to ensure schemas are registered
    await import('../models');
    
    // Create indexes for all registered models
    const models = mongoose.modelNames();
    for (const modelName of models) {
      const model = mongoose.model(modelName);
      await model.createIndexes();
      console.log(`✅ Created indexes for ${modelName}`);
    }
    
    console.log('✅ All database indexes created successfully');
  } catch (error) {
    console.error('❌ Error creating database indexes:', error);
    throw error;
  }
};