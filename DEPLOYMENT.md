# Deployment Guide - Vercel

This guide will help you deploy the Maharashtra City Local Guide application to Vercel.

## Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **GitHub Repository**: Push your code to GitHub
3. **Environment Variables**: Prepare your environment variables

## Required Environment Variables

### Frontend Environment Variables (Vercel Dashboard)
```
VITE_API_BASE_URL=https://your-app-name.vercel.app/api
VITE_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
VITE_APP_NAME=Maharashtra City Local Guide
VITE_APP_VERSION=1.0.0
```

### Backend Environment Variables (Vercel Dashboard)
```
NODE_ENV=production
MONGODB_URI=your-mongodb-atlas-connection-string
REDIS_URL=your-redis-cloud-url
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
GOOGLE_MAPS_API_KEY=your-google-maps-api-key
WEATHER_API_KEY=your-weather-api-key
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
CORS_ORIGIN=https://your-app-name.vercel.app
```

## Deployment Steps

### 1. Prepare External Services

#### MongoDB Atlas
1. Create a MongoDB Atlas account at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create a new cluster
3. Create a database user
4. Get your connection string
5. Replace `<password>` with your database user password
6. Add your connection string to `MONGODB_URI`

#### Redis Cloud (Optional but recommended)
1. Create a Redis Cloud account at [redis.com](https://redis.com)
2. Create a new database
3. Get your connection URL
4. Add it to `REDIS_URL`

#### Google Maps API
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable Maps JavaScript API and Places API
4. Create API credentials
5. Add your API key to `VITE_GOOGLE_MAPS_API_KEY` and `GOOGLE_MAPS_API_KEY`

#### Weather API (Optional)
1. Sign up at [OpenWeatherMap](https://openweathermap.org/api)
2. Get your API key
3. Add it to `WEATHER_API_KEY`

### 2. Deploy to Vercel

#### Option A: Vercel CLI (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy from project root
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? Select your account
# - Link to existing project? No
# - Project name? maharashtra-city-local-guide (or your preferred name)
# - Directory? ./ (current directory)
# - Override settings? No
```

#### Option B: GitHub Integration
1. Push your code to GitHub
2. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
3. Click "New Project"
4. Import your GitHub repository
5. Configure build settings:
   - **Framework Preset**: Other
   - **Build Command**: `npm run vercel-build`
   - **Output Directory**: `frontend/dist`
   - **Install Command**: `npm run install:all`

### 3. Configure Environment Variables

1. Go to your project dashboard on Vercel
2. Navigate to Settings → Environment Variables
3. Add all the environment variables listed above
4. Make sure to set the correct environment (Production, Preview, Development)

### 4. Configure Custom Domains (Optional)

1. Go to Settings → Domains
2. Add your custom domain
3. Configure DNS settings as instructed by Vercel

## Post-Deployment

### 1. Seed Database
After deployment, you may need to seed your database:

```bash
# If you have a seeding endpoint in your API
curl -X POST https://your-app-name.vercel.app/api/seed

# Or run locally against production database
MONGODB_URI=your-production-mongodb-uri npm run db:seed
```

### 2. Test Deployment
1. Visit your deployed application
2. Test all major features:
   - City information loading
   - Cultural content display
   - Translation functionality
   - Traffic estimation
   - Food database search

### 3. Monitor Performance
1. Check Vercel Analytics in your dashboard
2. Monitor function execution times
3. Watch for any errors in the Function Logs

## Troubleshooting

### Common Issues

#### Build Failures
- Check that all dependencies are properly installed
- Verify TypeScript compilation passes locally
- Ensure environment variables are set correctly

#### API Timeouts
- Vercel functions have a 10-second timeout on Hobby plan
- Consider upgrading to Pro plan for 60-second timeout
- Optimize database queries for better performance

#### CORS Issues
- Ensure `CORS_ORIGIN` is set to your Vercel domain
- Check that API routes are properly configured

#### Database Connection Issues
- Verify MongoDB Atlas connection string
- Check that your IP is whitelisted (or use 0.0.0.0/0 for all IPs)
- Ensure database user has proper permissions

### Performance Optimization

1. **Enable Edge Caching**: Add appropriate cache headers to API responses
2. **Optimize Images**: Use Vercel's image optimization
3. **Bundle Splitting**: Already configured in Vite config
4. **Database Indexing**: Add indexes to frequently queried fields

## Maintenance

### Regular Updates
1. Keep dependencies updated
2. Monitor Vercel function usage
3. Review and rotate API keys periodically
4. Backup database regularly

### Scaling Considerations
- Monitor function execution times
- Consider database connection pooling
- Implement proper caching strategies
- Use CDN for static assets

## Support

For deployment issues:
1. Check Vercel documentation
2. Review function logs in Vercel dashboard
3. Test API endpoints individually
4. Verify environment variables are correctly set