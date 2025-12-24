#!/usr/bin/env node

import { connectDatabase } from '../config/database';
import { FoodDataSeeder } from '../services/ComprehensiveFoodService/FoodDataSeeder';

async function seedComprehensiveFoodData() {
  try {
    console.log('🌱 Starting comprehensive food data seeding...');
    
    // Connect to database
    await connectDatabase();
    console.log('✅ Database connected');
    
    // Initialize seeder
    const seeder = new FoodDataSeeder();
    
    // Seed the data
    await seeder.seedMaharashtraFoodData();
    
    console.log('🎉 Comprehensive food data seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding comprehensive food data:', error);
    process.exit(1);
  }
}

// Run the seeding if this script is executed directly
if (require.main === module) {
  seedComprehensiveFoodData();
}

export { seedComprehensiveFoodData };