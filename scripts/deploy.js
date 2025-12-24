#!/usr/bin/env node

import { execSync } from 'child_process';
import { readFileSync, existsSync } from 'fs';

console.log('🚀 Starting deployment process...\n');

// Check if we're in the right directory
if (!existsSync('package.json')) {
  console.error('❌ Error: package.json not found. Please run this script from the project root.');
  process.exit(1);
}

// Read package.json to verify project
const packageJson = JSON.parse(readFileSync('package.json', 'utf8'));
if (packageJson.name !== 'maharashtra-city-local-guide') {
  console.error('❌ Error: This doesn\'t appear to be the Maharashtra City Local Guide project.');
  process.exit(1);
}

try {
  // Install dependencies
  console.log('📦 Installing dependencies...');
  execSync('npm run install:all', { stdio: 'inherit' });

  // Run type checking
  console.log('🔍 Running type checks...');
  execSync('npm run type-check', { stdio: 'inherit' });

  // Run linting
  console.log('🧹 Running linter...');
  execSync('npm run lint', { stdio: 'inherit' });

  // Build the project
  console.log('🏗️  Building project...');
  execSync('npm run build', { stdio: 'inherit' });

  // Deploy to Vercel
  console.log('🌐 Deploying to Vercel...');
  execSync('vercel --prod', { stdio: 'inherit' });

  console.log('\n✅ Deployment completed successfully!');
  console.log('🎉 Your app should be live on Vercel now.');

} catch (error) {
  console.error('\n❌ Deployment failed:', error.message);
  process.exit(1);
}