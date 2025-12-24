# Maharashtra City Local Guide

A comprehensive web application serving as an intelligent local guide for Maharashtra cities, providing cultural insights, food recommendations, and travel assistance. The system bridges communication gaps between visitors and local communities by providing accurate, culturally sensitive, and hyper-local information.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)

### Installation & Setup

1. **Install Dependencies**
```bash
npm install
```

2. **Start the Application (Demo Mode)**
```bash
# Terminal 1 - Backend (port 3000)
cd backend && npm run dev:simple

# Terminal 2 - Frontend (port 3002)  
cd frontend && npm run dev
```

3. **Access the Application**
- **Main Application**: http://localhost:3002
- **API Endpoints**: http://localhost:3000/api
- **Health Check**: http://localhost:3000/health

## 🌐 Deploy to Vercel

### Quick Deploy
```bash
npm install -g vercel
npm run deploy
```

### Environment Variables Required
Set these in your Vercel dashboard:
```env
VITE_API_BASE_URL=https://your-app.vercel.app/api
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_key
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/dbname
JWT_SECRET=your_super_secret_key
CORS_ORIGIN=https://your-app.vercel.app
```

📚 **Full deployment guide**: [DEPLOYMENT.md](./DEPLOYMENT.md) | [QUICK_DEPLOY.md](./QUICK_DEPLOY.md)

## 🎯 Current Status: Demo Mode

The application is currently running in **demo mode** with mock data to showcase all features without requiring database setup.

### Demo Features Available:
- ✅ **City Information**: Mumbai, Pune with detailed climate and economic data
- ✅ **Street Food Guide**: Vada Pav, Misal Pav with cultural stories
- ✅ **Translation Service**: Basic English ↔ Marathi ↔ Hindi translations
- ✅ **Cultural Content**: Ganesh Chaturthi festival information
- ✅ **Route Planning**: Mock route calculations with cost estimates
- ✅ **Search Functionality**: Cross-feature search capabilities

### API Endpoints Working:
- `GET /api/cities/search` - Search cities
- `GET /api/cities/:name` - Get city details
- `GET /api/food` - Get street food items
- `GET /api/translate` - Get translations
- `POST /api/translate` - Translate text
- `GET /api/culture` - Get cultural content
- `POST /api/routes/calculate` - Calculate routes
- `GET /api/search` - Universal search

## 🎯 Core Features

### 1. City Information (http://localhost:3002/cities)
Comprehensive information for Maharashtra cities:

**Demo Cities**: Mumbai, Pune

**For Each City**:
- Best time to visit with seasonal weather patterns
- Major attractions with detailed descriptions  
- Transport options: flights, trains, buses, local transport
- Accommodation from budget (₹500) to luxury (₹15,000+)
- Safety information and emergency contacts
- Hidden gems and local recommendations
- Local food must-tries and where to find them
- Estimated stay duration for different interests
- Festival calendar with dates and significance
- Accessibility details for differently-abled travelers

### 2. Cultural Insights (http://localhost:3002/culture)
Deep cultural understanding with practical guidance:

- **Festival Calendar**: Ganesh Chaturthi, Diwali, Holi, Makar Sankranti, Gudi Padwa
- **Local Customs**: Traditional practices and social norms
- **Photography Etiquette**: Temple and cultural site guidelines
- **Bargaining Norms**: Market behavior and negotiation tips
- **Dress Codes**: Appropriate attire for different occasions
- **Greetings & Social Interaction**: Respectful communication
- **Dining Etiquette**: Table manners and food customs
- **Gender-Specific Considerations**: Cultural sensitivity guidelines
- **Environmental Sensitivity**: Responsible tourism practices

### 3. Street Food Guide (http://localhost:3002/food)
Authentic Maharashtra cuisine with cultural stories:

**Demo Foods**:
- **Vada Pav** - Potato fritter, working-class staple (₹15-30)
- **Misal Pav** - Spicy bean curry, Pune signature (₹40-80)  

**For Each Food**:
- Name in Marathi/Hindi with pronunciation
- Cultural significance and origin story
- Famous vendors and locations with ratings
- Cost breakdown and best eating times
- Eating etiquette and ordering phrases
- Dietary information and allergen alerts

### 4. Traffic & Safe Travel (http://localhost:3002/traffic)
Smart travel planning with route calculations:

**Features**:
- Route planning between cities
- Cost breakdown: tolls, fuel, fares
- Safety ratings for routes
- Best travel times
- Alternative route suggestions
- Weather impact considerations

### 5. Slang Translator (http://localhost:3002/translate)
Bidirectional translation with cultural context:

**Translation Features**:
- English ↔ Marathi ↔ Hindi
- Pronunciation guides with phonetic spelling
- Cultural context and appropriate usage
- Common phrases and expressions

## 🛠️ Technical Stack

- **Frontend**: React + TypeScript + Vite (port 3002)
- **Backend**: Node.js + Express (port 3000)
- **Demo Mode**: In-memory mock data
- **Styling**: Responsive CSS with mobile-first design

## 🔧 Full Database Setup (Optional)

For the complete experience with comprehensive data:

### Option 1: MongoDB Atlas (Cloud - Recommended)
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account and cluster
3. Get your connection string
4. Update `backend/.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/maharashtra-culture-guide
   ```
5. Run full server:
   ```bash
   cd backend
   npm run db:seed:comprehensive
   npm run dev  # Instead of dev:simple
   ```

### Option 2: Local MongoDB
1. Install MongoDB Community Server
2. Start MongoDB service
3. Run:
   ```bash
   cd backend
   npm run db:seed:comprehensive
   npm run dev
   ```

## 🎯 Production Ready

The Maharashtra Culture Guide successfully demonstrates all planned features in demo mode and is ready for full database integration when needed.

**System Status**: ✅ Fully Functional (Demo Mode)
- All 5 core services implemented
- Complete REST API with working endpoints
- Responsive React frontend
- Mock data for immediate testing
- Ready for database integration