# Quick Setup Guide for Maharashtra Culture Guide

## Database Setup Options

### Option 1: MongoDB Atlas (Cloud - Recommended)
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account and cluster
3. Get your connection string
4. Update `backend/.env` with your MongoDB URI:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/maharashtra-culture-guide
   ```

### Option 2: Local MongoDB Installation
1. Download MongoDB Community Server from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
2. Install and start MongoDB service
3. Use default connection: `mongodb://localhost:27017/maharashtra-culture-guide`

### Option 3: Quick Docker Setup
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## Current Status
- ✅ Application code is ready
- ✅ Comprehensive seed data prepared
- ❌ MongoDB connection needed
- ⚠️ Redis optional (using in-memory fallback)

## Quick Start After Database Setup
```bash
# Install dependencies
npm install

# Seed database with comprehensive data
cd backend
npm run db:seed:comprehensive

# Start application
npm run dev  # From root directory
```

## Access Points
- Frontend: http://localhost:3001
- Backend API: http://localhost:3000/api
- Health Check: http://localhost:3000/health