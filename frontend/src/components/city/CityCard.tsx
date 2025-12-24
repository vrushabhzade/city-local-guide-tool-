import React from 'react';
import { Link } from 'react-router-dom';
import { CityInfo } from '../../types';
import './CityCard.css';

interface CityCardProps {
  city: CityInfo;
  className?: string;
}

const CityCard: React.FC<CityCardProps> = ({ city, className = '' }) => {
  const formatPopulation = (population: number): string => {
    if (population >= 10000000) {
      return `${(population / 10000000).toFixed(1)}Cr`;
    } else if (population >= 100000) {
      return `${(population / 100000).toFixed(1)}L`;
    } else if (population >= 1000) {
      return `${(population / 1000).toFixed(1)}K`;
    }
    return population.toString();
  };

  const getTierBadgeColor = (tier: number): string => {
    switch (tier) {
      case 1: return 'tier-1';
      case 2: return 'tier-2';
      case 3: return 'tier-3';
      default: return 'tier-default';
    }
  };

  const getSafetyColor = (rating: number): string => {
    if (rating >= 8) return 'safety-high';
    if (rating >= 6) return 'safety-medium';
    if (rating >= 4) return 'safety-low';
    return 'safety-very-low';
  };

  return (
    <div className={`city-card ${className}`}>
      <div className="city-card-header">
        <div className="city-title-section">
          <h3 className="city-name">{city.name}</h3>
          <div className="city-badges">
            <span className={`tier-badge ${getTierBadgeColor(city.tier)}`}>
              Tier {city.tier}
            </span>
            <span className={`safety-badge ${getSafetyColor(city.safetyRating)}`}>
              Safety: {city.safetyRating}/10
            </span>
          </div>
        </div>
      </div>

      <div className="city-card-content">
        <div className="city-stats">
          <div className="stat-item">
            <span className="stat-icon">👥</span>
            <div className="stat-info">
              <span className="stat-label">Population</span>
              <span className="stat-value">{formatPopulation(city.population)}</span>
            </div>
          </div>
          
          <div className="stat-item">
            <span className="stat-icon">📍</span>
            <div className="stat-info">
              <span className="stat-label">Area</span>
              <span className="stat-value">{city.area} km²</span>
            </div>
          </div>
          
          <div className="stat-item">
            <span className="stat-icon">⛰️</span>
            <div className="stat-info">
              <span className="stat-label">Elevation</span>
              <span className="stat-value">{city.elevation}m</span>
            </div>
          </div>
        </div>

        <div className="city-highlights">
          <div className="highlight-section">
            <h4 className="highlight-title">🌤️ Best Visit Time</h4>
            <p className="highlight-text">{city.climate.bestVisitTime}</p>
          </div>
          
          {city.attractions && city.attractions.length > 0 && (
            <div className="highlight-section">
              <h4 className="highlight-title">🏛️ Top Attractions</h4>
              <p className="highlight-text">
                {city.attractions.slice(0, 2).map(a => a.name).join(', ')}
                {city.attractions.length > 2 && ` +${city.attractions.length - 2} more`}
              </p>
            </div>
          )}
          
          {city.economicProfile && city.economicProfile.length > 0 && (
            <div className="highlight-section">
              <h4 className="highlight-title">💼 Economy</h4>
              <p className="highlight-text">
                {city.economicProfile.slice(0, 3).join(', ')}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="city-card-footer">
        <Link to={`/cities/${city.name.toLowerCase().replace(/\s+/g, '-')}`} className="view-details-btn">
          View Details
          <span className="btn-arrow">→</span>
        </Link>
      </div>
    </div>
  );
};

export default CityCard;