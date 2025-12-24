import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './FeaturesPage.css';

interface FeatureCardProps {
  title: string;
  description: string;
  features: string[];
  icon: string;
  path: string;
  color: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ 
  title, 
  description, 
  features, 
  icon, 
  path, 
  color 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className={`feature-card ${color}`}>
      <div className="feature-header">
        <div className="feature-icon">{icon}</div>
        <h3>{title}</h3>
      </div>
      <p className="feature-description">{description}</p>
      
      <button 
        className="expand-button"
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
      >
        {isExpanded ? 'Show Less' : 'Show Features'}
      </button>
      
      {isExpanded && (
        <div className="feature-details">
          <ul className="feature-list">
            {features.map((feature, index) => (
              <li key={index}>{feature}</li>
            ))}
          </ul>
          <Link to={path} className="feature-link">
            Explore {title} →
          </Link>
        </div>
      )}
    </div>
  );
};

const FeaturesPage: React.FC = () => {
  const features = [
    {
      title: 'City Information',
      description: 'Comprehensive guide to Maharashtra cities with detailed information for travelers',
      icon: '🏛️',
      color: 'blue',
      path: '/cities',
      features: [
        'Detailed climate patterns with seasonal guidance and best visit times',
        'Major attractions (10+ per city) with comprehensive descriptions',
        'Complete transport information: flights, trains, buses, local options with costs',
        'Accommodation ranges from budget (₹500) to luxury (₹15,000+) with specific areas',
        'Safety information, emergency contacts, and area-wise guidance',
        'Hidden gems and local recommendations from authentic sources',
        'Local food specialties with prices and where to find them',
        'Estimated stay duration for different types of travelers',
        'Festival calendar with dates, significance, and participation tips',
        'Accessibility details for differently-abled travelers',
        'Available Cities: Mumbai, Pune, Nashik, Aurangabad, Nagpur, Kolhapur, Alibaug, Satara, Lonavala, Matheran, Ratnagiri, Wardha, Baramati, Panchgani, Solapur'
      ]
    },
    {
      title: 'Cultural Insights',
      description: 'Deep dive into Maharashtra\'s rich cultural heritage and local customs',
      icon: '🎭',
      color: 'purple',
      path: '/culture',
      features: [
        'Ganesh Chaturthi - Complete 10-day celebration guide with timing and locations',
        'Gudi Padwa - Marathi New Year traditions and celebration spots',
        'Diwali - Festival of lights with community celebration details',
        'Temple Etiquette - Proper behavior and customs for Hindu temples',
        'Market Bargaining - Art of negotiating prices with local vendors',
        'Dining Customs - Traditional eating habits and table manners',
        'Photography etiquette at temples and cultural sites',
        'Dress codes for different occasions and sacred places',
        'Greetings and social interaction guidelines with cultural context',
        'Religious site protocols and respect guidelines for visitors'
      ]
    },
    {
      title: 'Street Food Guide',
      description: 'Authentic Maharashtra street food with cultural stories and vendor information',
      icon: '🍛',
      color: 'orange',
      path: '/food',
      features: [
        'Vada Pav - Mumbai\'s iconic potato fritter with cultural story and famous vendors',
        'Misal Pav - Pune\'s spicy signature with regional variants and spice levels',
        'Bhel Puri - Beach favorite with preparation details and best locations',
        'Modak - Ganesh Chaturthi special with traditional and modern variants',
        'Saoji Cuisine - Nagpur\'s extremely spicy specialty with challenge levels',
        'Kolhapuri Tambda Rassa - Royal red curry with historical significance',
        'Puran Poli - Festival sweet bread with cultural importance',
        'Pav Bhaji - Mumbai street food icon with famous vendor locations',
        'Cultural significance and origin stories for each dish',
        'Famous vendors with specific locations and specialties',
        'Eating etiquette, ordering phrases, and cultural context',
        'Nutritional information, spice levels, and dietary considerations',
        'Best times to eat, seasonal availability, and pricing details'
      ]
    },
    {
      title: 'Traffic & Safe Travel',
      description: 'Smart travel planning with real-time traffic and safety information',
      icon: '🚗',
      color: 'green',
      path: '/traffic',
      features: [
        'Peak hours by city (Mumbai: 7:30-10:30 AM, 5-8 PM)',
        'Route options: fastest, safest, scenic with alternatives',
        'Cost breakdown: tolls, fuel, fares for different vehicles',
        'Safety ratings (1-10 scale) for all major routes',
        'Weather and monsoon impact on travel',
        'Vehicle recommendations: car, auto, bus, train',
        'Emergency contacts along popular routes',
        'Example: Mumbai-Pune (165km) - 2.5-3hrs non-peak, ₹600-850 total cost',
        'Safety scenarios: night travel, solo female, monsoon, groups',
        'Real-time traffic updates and alternative suggestions'
      ]
    },
    {
      title: 'Slang Translator',
      description: 'Comprehensive Maharashtra slang guide with cultural context and regional variations',
      icon: '🗣️',
      color: 'teal',
      path: '/translate',
      features: [
        'Core Maharashtra Slang: Chalega, Jugaad, Pakka, Arre, Bas, Thik Hai, Bewakoof',
        'Market & Shopping: Kya Dam Hoga, Aakhri Dam, Kharedi Nahi with bargaining tips',
        'Food & Dining: Ye Kya Hota Hai, Maza Aa Gaya, spice level requests',
        'Transportation: Kitne Mein Jayega, Meter Chalao, Iska Sada Rasta Batao',
        'Social Interaction: Namaste variations, Haan/Nahi usage, cultural greetings',
        'Tone Variations: Formal, Casual, Friendly, Humorous for each phrase',
        'Regional Usage: Mumbai (fast-paced), Nashik (spiritual), Kolhapur (traditional)',
        'Cultural Context: When to use, when to avoid, cultural significance',
        'Pronunciation Guides: Phonetic spelling with audio pronunciation',
        'Usage Examples: Real-world scenarios with complete conversations',
        'Bargaining Follow-ups: Complete negotiation phrases for markets',
        'Cultural Notes: Etiquette, respect guidelines, and social awareness'
      ]
    }
  ];

  return (
    <div className="features-page">
      <div className="features-header">
        <h1>Maharashtra Culture Guide</h1>
        <p className="features-subtitle">
          Your comprehensive companion for exploring Maharashtra's cities, culture, food, and traditions
        </p>
        <div className="features-stats">
          <div className="stat">
            <span className="stat-number">15</span>
            <span className="stat-label">Cities Available</span>
          </div>
          <div className="stat">
            <span className="stat-number">150+</span>
            <span className="stat-label">Attractions Listed</span>
          </div>
          <div className="stat">
            <span className="stat-number">8</span>
            <span className="stat-label">Street Foods Detailed</span>
          </div>
          <div className="stat">
            <span className="stat-number">10+</span>
            <span className="stat-label">Translations Ready</span>
          </div>
        </div>
      </div>

      <div className="features-grid">
        {features.map((feature, index) => (
          <FeatureCard key={index} {...feature} />
        ))}
      </div>

      <div className="features-footer">
        <h2>Special Considerations</h2>
        <div className="considerations-grid">
          <div className="consideration-card">
            <h3>🌱 Responsible Tourism</h3>
            <ul>
              <li>Eco-friendly travel practices</li>
              <li>Sacred site respect and privacy</li>
              <li>Fair wages for service providers</li>
              <li>Support local artisans and businesses</li>
            </ul>
          </div>
          <div className="consideration-card">
            <h3>♿ Accessibility & Inclusivity</h3>
            <ul>
              <li>Disability-friendly information</li>
              <li>Dietary options (vegan, gluten-free, allergies)</li>
              <li>LGBTQ+ friendly spaces</li>
              <li>Various budget levels catered</li>
            </ul>
          </div>
          <div className="consideration-card">
            <h3>🌦️ Seasonal Awareness</h3>
            <ul>
              <li>Monsoon (Jun-Sep): Rain, delays, landslides</li>
              <li>Summer (Mar-May): Heat, water scarcity</li>
              <li>Winter (Oct-Feb): Ideal season, festivals</li>
              <li>Festival seasons: Crowds, advance booking needed</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeaturesPage;