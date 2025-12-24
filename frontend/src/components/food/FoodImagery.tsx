import React from 'react';
import { culturalSymbolsService } from '../../services/culturalSymbolsService';
import { StreetFood, DietaryType, SpiceLevel } from '../../types';
import './FoodImagery.css';

interface FoodImageryProps {
  food: StreetFood;
  showCulturalContext?: boolean;
  showDietaryInfo?: boolean;
  showSpiceLevel?: boolean;
  layout?: 'horizontal' | 'vertical' | 'compact';
  className?: string;
}

const FoodImagery: React.FC<FoodImageryProps> = ({
  food,
  showCulturalContext = true,
  showDietaryInfo = true,
  showSpiceLevel = true,
  layout = 'horizontal',
  className = ''
}) => {
  const getDietaryIcon = (type: DietaryType): string => {
    const icons = {
      'vegetarian': '🟢',
      'vegan': '🌱',
      'non-vegetarian': '🔴',
      'jain': '🟡',
      'gluten-free': '🌾'
    };
    return icons[type] || '🍽️';
  };

  const getSpiceLevelIcon = (level: SpiceLevel): string => {
    const icons = {
      'mild': '🌶️',
      'medium': '🌶️🌶️',
      'spicy': '🌶️🌶️🌶️',
      'very-spicy': '🌶️🌶️🌶️🔥'
    };
    return icons[level] || '🌶️';
  };

  const getSpiceLevelColor = (level: SpiceLevel): string => {
    const colors = {
      'mild': '#28a745',
      'medium': '#ffc107',
      'spicy': '#fd7e14',
      'very-spicy': '#dc3545'
    };
    return colors[level] || '#6c757d';
  };

  const getFoodCategoryIcon = (_foodName: string): string => {
    // Since we don't have the actual category, we'll use a generic food icon
    // In a real implementation, this would use the actual food category
    return '🍽️';
  };

  const getCulturalSymbols = () => {
    // Get symbols related to food and festivals
    const foodSymbols = culturalSymbolsService.getSymbolsByCategory('food');
    const festivalSymbols = culturalSymbolsService.getFestivalSymbols();
    
    // Find relevant symbols based on food's festival associations
    const relevantSymbols = [...foodSymbols, ...festivalSymbols].filter(symbol =>
      food.festivalAssociation.some(festival =>
        symbol.usage.some(usage => usage.toLowerCase().includes(festival.toLowerCase()))
      )
    );

    return relevantSymbols.slice(0, 3); // Limit to 3 symbols
  };

  const getSeasonalIndicator = () => {
    if (food.seasonality.availability === 'year-round') {
      return { icon: '🗓️', text: 'Available Year Round', color: '#28a745' };
    }
    if (food.seasonality.availability === 'seasonal') {
      return { icon: '📅', text: `Best: ${food.seasonality.bestMonths.join(', ')}`, color: '#ffc107' };
    }
    if (food.seasonality.availability === 'festival-only') {
      return { icon: '🎭', text: 'Festival Special', color: '#6f42c1' };
    }
    return { icon: '📅', text: 'Seasonal', color: '#6c757d' };
  };

  const culturalSymbols = getCulturalSymbols();
  const seasonalInfo = getSeasonalIndicator();

  return (
    <div className={`food-imagery ${layout} ${className}`}>
      {/* Main Food Visual */}
      <div className="food-visual">
        <div className="food-emoji">🍽️</div>
        <div className="food-category-badge">
          <span className="category-icon">{getFoodCategoryIcon(food.name)}</span>
          <span className="category-text">Street Food</span>
        </div>
      </div>

      {/* Food Information */}
      <div className="food-info">
        <div className="food-names">
          <h4 className="food-name">{food.name}</h4>
          <div className="local-names">
            <span className="marathi-name">मराठी: {food.localName}</span>
            <span className="pronunciation">🔊 {food.pronunciation}</span>
          </div>
        </div>

        {/* Dietary and Spice Information */}
        {(showDietaryInfo || showSpiceLevel) && (
          <div className="food-properties">
            {showDietaryInfo && (
              <div className="dietary-info">
                {food.dietaryInfo.type.map((type, index) => (
                  <span key={index} className={`dietary-badge ${type}`}>
                    {getDietaryIcon(type)} {type}
                  </span>
                ))}
              </div>
            )}

            {showSpiceLevel && (
              <div className="spice-level">
                <span 
                  className="spice-badge"
                  style={{ color: getSpiceLevelColor(food.dietaryInfo.spiceLevel) }}
                >
                  {getSpiceLevelIcon(food.dietaryInfo.spiceLevel)} {food.dietaryInfo.spiceLevel}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Cultural Context */}
        {showCulturalContext && (
          <div className="cultural-context">
            <div className="cultural-significance">
              <h5>Cultural Significance</h5>
              <p>{food.culturalSignificance.culturalContext}</p>
            </div>

            {culturalSymbols.length > 0 && (
              <div className="cultural-symbols">
                <span className="symbols-label">Related Symbols:</span>
                <div className="symbols-list">
                  {culturalSymbols.map((symbol, index) => (
                    <span
                      key={index}
                      className="cultural-symbol"
                      title={symbol.name}
                    >
                      {symbol.emoji}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {food.festivalAssociation.length > 0 && (
              <div className="festival-associations">
                <span className="festivals-label">🎭 Festivals:</span>
                <div className="festivals-list">
                  {food.festivalAssociation.map((festival, index) => (
                    <span key={index} className="festival-tag">{festival}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Seasonal Information */}
        <div className="seasonal-info">
          <span 
            className="seasonal-badge"
            style={{ color: seasonalInfo.color }}
          >
            {seasonalInfo.icon} {seasonalInfo.text}
          </span>
        </div>

        {/* Price and Popularity */}
        <div className="food-stats">
          <div className="price-info">
            <span className="price-label">💰 Price:</span>
            <span className="price-range">
              ₹{food.costRange.min} - ₹{food.costRange.max}
            </span>
          </div>
          <div className="popularity-info">
            <span className="popularity-label">🔥 Popularity:</span>
            <span className="popularity-rating">
              {food.popularityRating}/10
            </span>
          </div>
        </div>

        {/* Eating Instructions */}
        {food.eatingEtiquette.length > 0 && (
          <div className="eating-etiquette">
            <h5>🍴 How to Enjoy</h5>
            <ul className="etiquette-list">
              {food.eatingEtiquette.slice(0, 3).map((instruction, index) => (
                <li key={index}>{instruction}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default FoodImagery;