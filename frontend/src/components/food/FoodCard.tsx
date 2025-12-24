import React, { useState } from 'react';
import { StreetFood } from '../../types';
import './FoodCard.css';

interface FoodCardProps {
  food: StreetFood;
  onViewDetails?: (food: StreetFood) => void;
  className?: string;
}

const FoodCard: React.FC<FoodCardProps> = ({ food, onViewDetails, className = '' }) => {
  const [imageError, setImageError] = useState(false);

  const formatPrice = (priceRange: { min: number; max: number; currency: string }): string => {
    if (priceRange.min === priceRange.max) {
      return `₹${priceRange.min}`;
    }
    return `₹${priceRange.min} - ₹${priceRange.max}`;
  };

  const getDietaryIcon = (type: string): string => {
    const icons: Record<string, string> = {
      vegetarian: '🟢',
      vegan: '🌱',
      'non-vegetarian': '🔴',
      jain: '🟡',
      'gluten-free': '🌾'
    };
    return icons[type] || '🍽️';
  };

  const getSpiceLevelColor = (level: string): string => {
    const colors: Record<string, string> = {
      mild: 'spice-mild',
      medium: 'spice-medium',
      spicy: 'spice-spicy',
      'very-spicy': 'spice-very-spicy'
    };
    return colors[level] || 'spice-default';
  };

  const getSpiceLevelIcon = (level: string): string => {
    const icons: Record<string, string> = {
      mild: '🌶️',
      medium: '🌶️🌶️',
      spicy: '🌶️🌶️🌶️',
      'very-spicy': '🌶️🌶️🌶️🌶️'
    };
    return icons[level] || '🌶️';
  };

  const getPopularityColor = (rating: number): string => {
    if (rating >= 8) return 'popularity-high';
    if (rating >= 6) return 'popularity-medium';
    if (rating >= 4) return 'popularity-low';
    return 'popularity-very-low';
  };

  const getDifficultyColor = (difficulty: string): string => {
    const colors: Record<string, string> = {
      common: 'difficulty-common',
      moderate: 'difficulty-moderate',
      rare: 'difficulty-rare',
      'very-rare': 'difficulty-very-rare'
    };
    return colors[difficulty] || 'difficulty-default';
  };

  const handleViewDetails = () => {
    if (onViewDetails) {
      onViewDetails(food);
    }
  };

  return (
    <div className={`food-card ${className}`}>
      {/* Food Image Placeholder */}
      <div className="food-image">
        {!imageError ? (
          <img
            src={`/images/food/${food.name.toLowerCase().replace(/\s+/g, '-')}.jpg`}
            alt={food.name}
            onError={() => setImageError(true)}
            className="food-img"
          />
        ) : (
          <div className="food-placeholder">
            <span className="placeholder-icon">🍛</span>
            <span className="placeholder-text">{food.name}</span>
          </div>
        )}
        
        <div className="food-badges">
          <span className={`popularity-badge ${getPopularityColor(food.popularityRating)}`}>
            ⭐ {food.popularityRating}/10
          </span>
          <span className={`difficulty-badge ${getDifficultyColor(food.difficultyToFind)}`}>
            {food.difficultyToFind ? food.difficultyToFind.replace('-', ' ') : 'Unknown'}
          </span>
        </div>
      </div>

      {/* Food Content */}
      <div className="food-content">
        <div className="food-header">
          <h3 className="food-name">{food.name}</h3>
          <div className="food-local-names">
            <span className="local-name marathi">{food.localName}</span>
            <span className="pronunciation">({food.pronunciation})</span>
          </div>
        </div>

        <div className="food-meta">
          <div className="dietary-info">
            {food.dietaryInfo?.type?.map((type, index) => (
              <span key={index} className="dietary-badge">
                {getDietaryIcon(type)} {type.replace('-', ' ')}
              </span>
            )) || <span className="dietary-badge">Not specified</span>}
          </div>
          
          <div className={`spice-level ${getSpiceLevelColor(food.dietaryInfo?.spiceLevel || 'mild')}`}>
            {getSpiceLevelIcon(food.dietaryInfo?.spiceLevel || 'mild')} {(food.dietaryInfo?.spiceLevel || 'mild').replace('-', ' ')}
          </div>
        </div>

        <div className="food-description">
          <p className="cultural-context">{food.culturalSignificance?.culturalContext || (food as any).culturalStory}</p>
        </div>

        <div className="food-details">
          <div className="price-info">
            <span className="price-label">Price:</span>
            <span className="price-value">{formatPrice(food.costRange || (food as any).priceRange)}</span>
            <span className="portion-size">per {(food.costRange || (food as any).priceRange)?.portionSize || 'serving'}</span>
          </div>
          
          <div className="serving-style">
            <span className="serving-label">Served:</span>
            <span className="serving-value">{food.servingStyle || 'Hot'}</span>
          </div>
        </div>

        {/* Key Ingredients */}
        <div className="key-ingredients">
          <h4 className="ingredients-title">Key Ingredients</h4>
          <div className="ingredients-list">
            {(food.ingredients || []).slice(0, 4).map((ingredient, index) => (
              <span key={index} className="ingredient-tag">
                {typeof ingredient === 'string' ? ingredient : ingredient.name}
              </span>
            ))}
            {(food.ingredients || []).length > 4 && (
              <span className="ingredient-more">+{food.ingredients.length - 4} more</span>
            )}
          </div>
        </div>

        {/* Seasonality */}
        {food.seasonality?.availability !== 'year-round' && (
          <div className="seasonality-info">
            <span className="season-icon">📅</span>
            <span className="season-text">
              {food.seasonality?.availability === 'seasonal' 
                ? `Best in: ${food.seasonality?.bestMonths?.join(', ') || (food as any).bestSeason?.join(', ') || 'Not specified'}`
                : `Festival special: ${food.seasonality?.festivalAssociation?.join(', ') || (food as any).festivalConnections?.join(', ') || 'Not specified'}`
              }
            </span>
          </div>
        )}

        {/* Vendor Count */}
        <div className="vendor-info">
          <span className="vendor-icon">📍</span>
          <span className="vendor-count">
            {(food.vendorLocations || (food as any).vendors || []).length} vendor{(food.vendorLocations || (food as any).vendors || []).length !== 1 ? 's' : ''} available
          </span>
        </div>

        {/* Regional Variations */}
        {(food.regionalVariations || []).length > 0 && (
          <div className="regional-info">
            <span className="regional-icon">🗺️</span>
            <span className="regional-text">
              {food.regionalVariations.length} regional variation{food.regionalVariations.length !== 1 ? 's' : ''}
            </span>
          </div>
        )}

        {/* Accompaniments */}
        {(food.accompaniments || []).length > 0 && (
          <div className="accompaniments">
            <h4 className="accompaniments-title">Usually served with</h4>
            <div className="accompaniments-list">
              {food.accompaniments.slice(0, 3).map((accompaniment, index) => (
                <span key={index} className="accompaniment-tag">
                  {accompaniment}
                </span>
              ))}
              {food.accompaniments.length > 3 && (
                <span className="accompaniment-more">+{food.accompaniments.length - 3} more</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Food Footer */}
      <div className="food-footer">
        <button onClick={handleViewDetails} className="view-details-btn">
          <span className="btn-icon">👁️</span>
          View Details
        </button>
        
        <div className="quick-actions">
          <button className="action-btn favorite-btn" title="Add to favorites">
            ❤️
          </button>
          <button className="action-btn share-btn" title="Share this food">
            📤
          </button>
        </div>
      </div>
    </div>
  );
};

export default FoodCard;