import express from 'express';
import cors from 'cors';
import { MockDataService } from './services/MockDataService';

const app = express();
const PORT = 3000;

// Middleware
app.use(cors({
  origin: ['http://localhost:3001', 'http://localhost:3002'],
  credentials: true,
}));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    message: 'Maharashtra Culture Guide API - Demo Mode'
  });
});

// Cities endpoints
app.get('/api/cities/search', async (req, res) => {
  try {
    const { q } = req.query;
    const cities = await MockDataService.getCities();
    
    let filteredCities = cities;
    if (q) {
      const query = (q as string).toLowerCase();
      filteredCities = cities.filter(city => 
        city.name.toLowerCase().includes(query)
      );
    }

    res.json({
      success: true,
      data: {
        cities: filteredCities,
        pagination: {
          total: filteredCities.length,
          limit: 20,
          offset: 0,
          hasMore: false
        }
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to search cities' });
  }
});

app.get('/api/cities/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const city = await MockDataService.getCityByName(name);
    
    if (!city) {
      return res.status(404).json({
        error: 'Not Found',
        message: `City '${name}' not found (demo data)`
      });
    }

    res.json({
      success: true,
      data: city
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get city details' });
  }
});

// Food endpoints
app.get('/api/food', async (req, res) => {
  try {
    const food = await MockDataService.getStreetFood();
    res.json({
      success: true,
      data: food
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get street food' });
  }
});

app.get('/api/food/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const food = await MockDataService.getStreetFoodById(id);
    
    if (!food) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Food item not found'
      });
    }

    res.json({
      success: true,
      data: food
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get food details' });
  }
});

// Translation endpoints
app.get('/api/translate', async (req, res) => {
  try {
    const { category } = req.query;
    let translations;
    
    if (category) {
      translations = await MockDataService.getTranslationsByCategory(category as string);
    } else {
      translations = await MockDataService.getTranslations();
    }

    res.json({
      success: true,
      data: translations
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get translations' });
  }
});

app.post('/api/translate', async (req, res) => {
  try {
    const { text, from, to } = req.body;
    
    // Simple mock translation
    const mockTranslation = {
      original: text,
      translated: `[${to.toUpperCase()}] ${text}`,
      from,
      to,
      pronunciation: `Pronunciation guide for: ${text}`,
      context: 'Mock translation for demonstration'
    };

    res.json({
      success: true,
      data: mockTranslation
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to translate' });
  }
});

// Cultural endpoints
app.get('/api/culture', async (req, res) => {
  try {
    const { type } = req.query;
    let content;
    
    if (type) {
      content = await MockDataService.getCulturalContentByType(type as string);
    } else {
      content = await MockDataService.getCulturalContent();
    }

    res.json({
      success: true,
      data: content
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get cultural content' });
  }
});

// Traffic/Routes endpoints
app.post('/api/routes/calculate', async (req, res) => {
  try {
    const { from, to } = req.body;
    
    // Mock route calculation
    const mockRoute = {
      from,
      to,
      distance: '165 km',
      duration: '2.5-3 hours',
      cost: {
        toll: '₹350',
        fuel: '₹250-300',
        total: '₹600-650'
      },
      safety: {
        rating: 9,
        description: 'Well-maintained expressway'
      },
      bestTimes: ['6-7:30 AM', '10-11 AM', '2-4 PM', '8 PM onwards'],
      alternatives: [
        {
          name: 'Scenic Route',
          duration: '3-4 hours',
          description: 'Beautiful mountain views'
        }
      ]
    };

    res.json({
      success: true,
      data: mockRoute
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to calculate route' });
  }
});

// Search endpoint
app.get('/api/search', async (req, res) => {
  try {
    const { q } = req.query;
    const results = await MockDataService.searchAll(q as string || '');

    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to search' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log('🚀 Maharashtra Culture Guide API Server');
  console.log(`📍 Running on: http://localhost:${PORT}`);
  console.log('🎯 Mode: Demo with Mock Data');
  console.log('📊 Endpoints available:');
  console.log('   - Health: GET /health');
  console.log('   - Cities: GET /api/cities/search, GET /api/cities/:name');
  console.log('   - Food: GET /api/food, GET /api/food/:id');
  console.log('   - Translate: GET /api/translate, POST /api/translate');
  console.log('   - Culture: GET /api/culture');
  console.log('   - Routes: POST /api/routes/calculate');
  console.log('   - Search: GET /api/search');
  console.log('');
  console.log('💡 To use full features with database:');
  console.log('   1. Set up MongoDB (see SETUP.md)');
  console.log('   2. Run: npm run dev (uses full server)');
});