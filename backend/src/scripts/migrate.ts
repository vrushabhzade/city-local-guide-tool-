#!/usr/bin/env tsx

import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase, createIndexes } from '../config/database';
import { CityModel } from '../models/City';
import { CulturalContentModel } from '../models/CulturalContent';
import { TranslationModel } from '../models/Translation';
import { StreetFoodModel } from '../models/StreetFood';

interface Migration {
  version: string;
  description: string;
  up: () => Promise<void>;
  down: () => Promise<void>;
}

const migrations: Migration[] = [
  {
    version: '1.0.0',
    description: 'Initial schema setup and indexes',
    up: async () => {
      console.log('Creating initial indexes...');
      await createIndexes();
      console.log('✅ Initial indexes created');
    },
    down: async () => {
      console.log('Dropping all indexes...');
      const collections = await mongoose.connection.db.listCollections().toArray();
      for (const collection of collections) {
        await mongoose.connection.db.collection(collection.name).dropIndexes();
      }
      console.log('✅ All indexes dropped');
    }
  },
  {
    version: '1.1.0',
    description: 'Add text search indexes for better search performance',
    up: async () => {
      console.log('Adding text search indexes...');
      
      // Ensure text indexes exist
      await CityModel.collection.createIndex({ name: 'text' });
      await CulturalContentModel.collection.createIndex({ 
        title: 'text', 
        description: 'text', 
        tags: 'text' 
      });
      await TranslationModel.collection.createIndex({ 
        englishPhrase: 'text', 
        marathiTranslation: 'text', 
        hindiTranslation: 'text' 
      });
      await StreetFoodModel.collection.createIndex({ 
        name: 'text', 
        'localNames.marathi': 'text', 
        'localNames.hindi': 'text' 
      });
      
      console.log('✅ Text search indexes added');
    },
    down: async () => {
      console.log('Removing text search indexes...');
      
      try {
        await CityModel.collection.dropIndex('name_text');
        await CulturalContentModel.collection.dropIndex('title_text_description_text_tags_text');
        await TranslationModel.collection.dropIndex('englishPhrase_text_marathiTranslation_text_hindiTranslation_text');
        await StreetFoodModel.collection.dropIndex('name_text_localNames.marathi_text_localNames.hindi_text');
      } catch (error) {
        console.log('Some indexes may not exist, continuing...');
      }
      
      console.log('✅ Text search indexes removed');
    }
  },
  {
    version: '1.2.0',
    description: 'Add geospatial indexes for location-based queries',
    up: async () => {
      console.log('Adding geospatial indexes...');
      
      await CityModel.collection.createIndex({ coordinates: '2dsphere' });
      await StreetFoodModel.collection.createIndex({ 'vendors.coordinates': '2dsphere' });
      
      console.log('✅ Geospatial indexes added');
    },
    down: async () => {
      console.log('Removing geospatial indexes...');
      
      try {
        await CityModel.collection.dropIndex('coordinates_2dsphere');
        await StreetFoodModel.collection.dropIndex('vendors.coordinates_2dsphere');
      } catch (error) {
        console.log('Some indexes may not exist, continuing...');
      }
      
      console.log('✅ Geospatial indexes removed');
    }
  }
];

// Migration tracking collection
const MigrationSchema = new mongoose.Schema({
  version: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  appliedAt: { type: Date, default: Date.now }
});

const MigrationModel = mongoose.model('Migration', MigrationSchema);

async function getAppliedMigrations(): Promise<string[]> {
  const applied = await MigrationModel.find({}).sort({ appliedAt: 1 });
  return applied.map(m => m.version);
}

async function markMigrationApplied(version: string, description: string): Promise<void> {
  await MigrationModel.create({ version, description });
}

async function markMigrationReverted(version: string): Promise<void> {
  await MigrationModel.deleteOne({ version });
}

async function runMigrations(targetVersion?: string) {
  try {
    console.log('🔄 Starting database migrations...');
    
    await connectDatabase();
    
    const appliedMigrations = await getAppliedMigrations();
    console.log(`📋 Applied migrations: ${appliedMigrations.join(', ') || 'none'}`);
    
    let migrationsToRun = migrations;
    
    if (targetVersion) {
      const targetIndex = migrations.findIndex(m => m.version === targetVersion);
      if (targetIndex === -1) {
        throw new Error(`Migration version ${targetVersion} not found`);
      }
      migrationsToRun = migrations.slice(0, targetIndex + 1);
    }
    
    for (const migration of migrationsToRun) {
      if (!appliedMigrations.includes(migration.version)) {
        console.log(`⬆️ Running migration ${migration.version}: ${migration.description}`);
        await migration.up();
        await markMigrationApplied(migration.version, migration.description);
        console.log(`✅ Migration ${migration.version} completed`);
      } else {
        console.log(`⏭️ Migration ${migration.version} already applied, skipping`);
      }
    }
    
    console.log('🎉 All migrations completed successfully!');
    
  } catch (error) {
    console.error('❌ Error running migrations:', error);
    process.exit(1);
  } finally {
    await disconnectDatabase();
  }
}

async function rollbackMigration(version: string) {
  try {
    console.log(`🔄 Rolling back migration ${version}...`);
    
    await connectDatabase();
    
    const migration = migrations.find(m => m.version === version);
    if (!migration) {
      throw new Error(`Migration version ${version} not found`);
    }
    
    const appliedMigrations = await getAppliedMigrations();
    if (!appliedMigrations.includes(version)) {
      console.log(`⏭️ Migration ${version} not applied, nothing to rollback`);
      return;
    }
    
    console.log(`⬇️ Rolling back migration ${version}: ${migration.description}`);
    await migration.down();
    await markMigrationReverted(version);
    console.log(`✅ Migration ${version} rolled back successfully`);
    
  } catch (error) {
    console.error('❌ Error rolling back migration:', error);
    process.exit(1);
  } finally {
    await disconnectDatabase();
  }
}

async function showMigrationStatus() {
  try {
    await connectDatabase();
    
    const appliedMigrations = await getAppliedMigrations();
    
    console.log('\n📊 Migration Status:');
    console.log('==================');
    
    for (const migration of migrations) {
      const isApplied = appliedMigrations.includes(migration.version);
      const status = isApplied ? '✅ Applied' : '⏳ Pending';
      console.log(`${status} - ${migration.version}: ${migration.description}`);
    }
    
    console.log('');
    
  } catch (error) {
    console.error('❌ Error checking migration status:', error);
    process.exit(1);
  } finally {
    await disconnectDatabase();
  }
}

// CLI interface
const command = process.argv[2];
const version = process.argv[3];

switch (command) {
  case 'up':
    runMigrations(version);
    break;
  case 'down':
    if (!version) {
      console.error('❌ Version required for rollback');
      process.exit(1);
    }
    rollbackMigration(version);
    break;
  case 'status':
    showMigrationStatus();
    break;
  default:
    console.log('Usage:');
    console.log('  npm run db:migrate up [version]     - Run migrations up to version (or all)');
    console.log('  npm run db:migrate down <version>   - Rollback specific migration');
    console.log('  npm run db:migrate status           - Show migration status');
    break;
}

export { runMigrations, rollbackMigration, showMigrationStatus };