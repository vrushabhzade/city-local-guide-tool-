# Quick Deploy to Vercel

## 🚀 One-Command Deployment

```bash
# Install Vercel CLI and deploy
npm install -g vercel
npm run deploy
```

## 📋 Pre-Deployment Checklist

### 1. Environment Setup
Create these accounts and get API keys:
- [ ] **MongoDB Atlas** - Database hosting
- [ ] **Google Maps API** - Maps and location services  
- [ ] **OpenWeatherMap** (optional) - Weather data
- [ ] **Redis Cloud** (optional) - Caching

### 2. Required Environment Variables
Set these in your Vercel dashboard after deployment:

```env
# Frontend
VITE_API_BASE_URL=https://your-app.vercel.app/api
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_key
VITE_APP_NAME=Maharashtra City Local Guide

# Backend  
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/dbname
GOOGLE_MAPS_API_KEY=your_google_maps_key
JWT_SECRET=your_super_secret_key
CORS_ORIGIN=https://your-app.vercel.app
```

## 🎯 Deployment Steps

### Option 1: Automated Script
```bash
npm run deploy
```

### Option 2: Manual Vercel CLI
```bash
vercel login
vercel
# Follow prompts, then:
vercel --prod
```

### Option 3: GitHub Integration
1. Push to GitHub
2. Connect repository in Vercel dashboard
3. Set build command: `npm run vercel-build`
4. Set output directory: `frontend/dist`

## ✅ Post-Deployment

1. **Add Environment Variables** in Vercel dashboard
2. **Test API Health**: Visit `https://your-app.vercel.app/api/health`
3. **Seed Database** (if needed):
   ```bash
   curl -X POST https://your-app.vercel.app/api/seed
   ```

## 🔧 Troubleshooting

- **Build fails**: Check TypeScript errors with `npm run type-check`
- **API not working**: Verify environment variables are set
- **Database issues**: Check MongoDB Atlas connection string and IP whitelist

## 📚 Full Documentation

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.