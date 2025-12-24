import React from 'react';
import { CityInfo } from '../../types';
import AttractionList from './AttractionList';
import './CityDetails.css';

interface CityDetailsProps {
  city: CityInfo;
  className?: string;
}

const CityDetails: React.FC<CityDetailsProps> = ({ city, className = '' }) => {
  const formatPopulation = (population: number): string => {
    return population.toLocaleString('en-IN');
  };

  const formatCoordinates = (lat: number, lng: number): string => {
    return `${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`;
  };

  const getSafetyColor = (rating: number): string => {
    if (rating >= 8) return 'safety-high';
    if (rating >= 6) return 'safety-medium';
    if (rating >= 4) return 'safety-low';
    return 'safety-very-low';
  };

  const getSafetyText = (rating: number): string => {
    if (rating >= 8) return 'Very Safe';
    if (rating >= 6) return 'Safe';
    if (rating >= 4) return 'Moderate';
    return 'Caution Advised';
  };

  return (
    <div className={`city-details ${className}`}>
      {/* Header Section */}
      <div className="city-details-header">
        <div className="city-title-section">
          <h1 className="city-title">{city.name}</h1>
          <div className="city-meta">
            <span className={`tier-indicator tier-${city.tier}`}>
              Tier {city.tier} City
            </span>
            <span className={`safety-indicator ${getSafetyColor(city.safetyRating)}`}>
              {getSafetyText(city.safetyRating)} ({city.safetyRating}/10)
            </span>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="quick-stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h3 className="stat-title">Population</h3>
            <p className="stat-value">{formatPopulation(city.population)}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📍</div>
          <div className="stat-content">
            <h3 className="stat-title">Area</h3>
            <p className="stat-value">{city.area} km²</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⛰️</div>
          <div className="stat-content">
            <h3 className="stat-title">Elevation</h3>
            <p className="stat-value">{city.elevation} meters</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🌍</div>
          <div className="stat-content">
            <h3 className="stat-title">Coordinates</h3>
            <p className="stat-value">{formatCoordinates(city.coordinates.lat, city.coordinates.lng)}</p>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="details-content-grid">
        {/* Climate Information */}
        <div className="content-section">
          <h2 className="section-title">🌤️ Climate & Weather</h2>
          <div className="climate-info">
            <div className="climate-item">
              <h4>Best Time to Visit</h4>
              <p>{city.climate.bestVisitTime}</p>
            </div>
            
            <div className="seasons-grid">
              {city.climate.seasons.map((season, index) => (
                <div key={index} className="season-card">
                  <h4 className="season-name">{season.name}</h4>
                  <p className="season-months">{season.months.join(', ')}</p>
                  <div className="temperature-range">
                    <span className="temp-label">Temperature:</span>
                    <span className="temp-value">
                      {season.temperature.min}°C - {season.temperature.max}°C
                    </span>
                  </div>
                  <div className="rainfall">
                    <span className="rainfall-label">Rainfall:</span>
                    <span className="rainfall-value">{season.rainfall}mm</span>
                  </div>
                  <p className="season-description">{season.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Historical Context */}
        {city.historicalContext && (
          <div className="content-section">
            <h2 className="section-title">📚 Historical Context</h2>
            <div className="historical-content">
              <p>{city.historicalContext}</p>
            </div>
          </div>
        )}

        {/* Economic Profile */}
        {city.economicProfile.length > 0 && (
          <div className="content-section">
            <h2 className="section-title">💼 Economic Profile</h2>
            <div className="economic-tags">
              {city.economicProfile.map((sector, index) => (
                <span key={index} className="economic-tag">
                  {sector}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Transportation */}
        {city.transportation.length > 0 && (
          <div className="content-section">
            <h2 className="section-title">🚗 Transportation</h2>
            <div className="transport-grid">
              {city.transportation.map((transport, index) => (
                <div key={index} className="transport-card">
                  <div className="transport-header">
                    <h4 className="transport-type">{transport.type.toUpperCase()}</h4>
                    <span className="transport-cost">
                      ₹{transport.costRange.min} - ₹{transport.costRange.max}
                    </span>
                  </div>
                  <p className="transport-availability">{transport.availability}</p>
                  <p className="transport-description">{transport.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Accommodation */}
        {city.accommodation.length > 0 && (
          <div className="content-section">
            <h2 className="section-title">🏨 Accommodation</h2>
            <div className="accommodation-grid">
              {city.accommodation.map((acc, index) => (
                <div key={index} className="accommodation-card">
                  <div className="accommodation-header">
                    <h4 className="accommodation-type">{acc.type.toUpperCase()}</h4>
                    <span className="accommodation-price">
                      ₹{acc.priceRange.min} - ₹{acc.priceRange.max}
                    </span>
                  </div>
                  <div className="amenities-list">
                    {acc.amenities.slice(0, 3).map((amenity, idx) => (
                      <span key={idx} className="amenity-tag">{amenity}</span>
                    ))}
                    {acc.amenities.length > 3 && (
                      <span className="amenity-more">+{acc.amenities.length - 3} more</span>
                    )}
                  </div>
                  <p className="accommodation-description">{acc.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hidden Gems */}
        {city.hiddenGems && city.hiddenGems.length > 0 && (
          <div className="content-section">
            <h2 className="section-title">💎 Hidden Gems</h2>
            <div className="gems-list">
              {city.hiddenGems.map((gem, index) => (
                <div key={index} className="gem-item">
                  <span className="gem-icon">✨</span>
                  <p className="gem-text">{gem}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Local Recommendations */}
        {city.localRecommendations && city.localRecommendations.length > 0 && (
          <div className="content-section">
            <h2 className="section-title">🎯 Local Recommendations</h2>
            <div className="recommendations-list">
              {city.localRecommendations.map((rec, index) => (
                <div key={index} className="recommendation-item">
                  <span className="rec-icon">👍</span>
                  <p className="rec-text">{rec}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Emergency Contacts */}
        {city.emergencyContacts.length > 0 && (
          <div className="content-section">
            <h2 className="section-title">🚨 Emergency Contacts</h2>
            <div className="emergency-grid">
              {city.emergencyContacts.map((contact, index) => (
                <div key={index} className="emergency-card">
                  <div className="emergency-type">{contact.type.replace('_', ' ').toUpperCase()}</div>
                  <div className="emergency-name">{contact.name}</div>
                  <div className="emergency-phone">{contact.phone}</div>
                  {contact.address && (
                    <div className="emergency-address">{contact.address}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Attractions Section */}
      {city.attractions.length > 0 && (
        <div className="content-section attractions-section">
          <h2 className="section-title">🏛️ Attractions & Places to Visit</h2>
          <AttractionList attractions={city.attractions} />
        </div>
      )}
    </div>
  );
};

export default CityDetails;