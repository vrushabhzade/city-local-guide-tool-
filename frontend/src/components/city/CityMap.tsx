import React, { useMemo } from 'react';
import GoogleMap, { MapMarker } from '../common/GoogleMap';
import { City, Attraction } from '../../types';
import './CityMap.css';

interface CityMapProps {
  city: City;
  attractions?: Attraction[];
  onAttractionSelect?: (attractionId: string) => void;
  className?: string;
}

const CityMap: React.FC<CityMapProps> = ({
  city,
  attractions = [],
  onAttractionSelect,
  className = ''
}) => {
  // Create markers for city center and attractions
  const mapMarkers: MapMarker[] = useMemo(() => {
    const markers: MapMarker[] = [];

    // City center marker
    markers.push({
      id: 'city-center',
      position: { lat: city.coordinates.lat, lng: city.coordinates.lng },
      title: city.name,
      icon: createCityMarkerIcon('🏛️', '#007bff'),
      info: `
        <strong>${city.name}</strong><br/>
        Population: ${city.population.toLocaleString()}<br/>
        Tier: ${city.tier}<br/>
        Area: ${city.area} km²
      `
    });

    // Attraction markers
    attractions.forEach((attraction) => {
      if (attraction.coordinates) {
        markers.push({
          id: attraction.id,
          position: { lat: attraction.coordinates.lat, lng: attraction.coordinates.lng },
          title: attraction.name,
          icon: createAttractionMarkerIcon(attraction.category),
          info: `
            <strong>${attraction.name}</strong><br/>
            Type: ${attraction.category}<br/>
            ${attraction.description ? attraction.description.substring(0, 100) + '...' : ''}
          `
        });
      }
    });

    return markers;
  }, [city, attractions]);

  const createCityMarkerIcon = (emoji: string, color: string): string => {
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="18" cy="18" r="16" fill="${color}" stroke="white" stroke-width="2"/>
        <text x="18" y="23" text-anchor="middle" fill="white" font-size="16">${emoji}</text>
      </svg>
    `);
  };

  const createAttractionMarkerIcon = (category: string): string => {
    const iconMap: { [key: string]: { emoji: string; color: string } } = {
      'temple': { emoji: '🛕', color: '#ff6b35' },
      'fort': { emoji: '🏰', color: '#8b4513' },
      'museum': { emoji: '🏛️', color: '#6f42c1' },
      'park': { emoji: '🌳', color: '#28a745' },
      'beach': { emoji: '🏖️', color: '#17a2b8' },
      'market': { emoji: '🏪', color: '#fd7e14' },
      'monument': { emoji: '🗿', color: '#6c757d' },
      'waterfall': { emoji: '💧', color: '#20c997' },
      'cave': { emoji: '🕳️', color: '#495057' },
      'default': { emoji: '📍', color: '#007bff' }
    };

    const icon = iconMap[category.toLowerCase()] || iconMap.default;
    
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="14" cy="14" r="12" fill="${icon.color}" stroke="white" stroke-width="2"/>
        <text x="14" y="18" text-anchor="middle" fill="white" font-size="12">${icon.emoji}</text>
      </svg>
    `);
  };

  const handleMarkerClick = (markerId: string) => {
    if (markerId !== 'city-center' && onAttractionSelect) {
      onAttractionSelect(markerId);
    }
  };

  return (
    <div className={`city-map ${className}`}>
      <div className="city-map-header">
        <h3 className="city-map-title">{city.name} - Attractions Map</h3>
        <div className="city-info">
          <span className="city-tier">Tier {city.tier} City</span>
          <span className="city-population">{city.population.toLocaleString()} people</span>
        </div>
      </div>

      <div className="city-map-container">
        <GoogleMap
          center={{ lat: city.coordinates.lat, lng: city.coordinates.lng }}
          zoom={12}
          markers={mapMarkers}
          onMarkerClick={handleMarkerClick}
          className="google-map-container"
          style={{ height: '450px', width: '100%' }}
        />
      </div>

      {attractions.length > 0 && (
        <div className="attractions-legend">
          <h4 className="legend-title">Attraction Types</h4>
          <div className="legend-grid">
            <div className="legend-item">
              <span className="legend-icon">🛕</span>
              <span>Temples</span>
            </div>
            <div className="legend-item">
              <span className="legend-icon">🏰</span>
              <span>Forts</span>
            </div>
            <div className="legend-item">
              <span className="legend-icon">🏛️</span>
              <span>Museums</span>
            </div>
            <div className="legend-item">
              <span className="legend-icon">🌳</span>
              <span>Parks</span>
            </div>
            <div className="legend-item">
              <span className="legend-icon">🏖️</span>
              <span>Beaches</span>
            </div>
            <div className="legend-item">
              <span className="legend-icon">🏪</span>
              <span>Markets</span>
            </div>
            <div className="legend-item">
              <span className="legend-icon">🗿</span>
              <span>Monuments</span>
            </div>
            <div className="legend-item">
              <span className="legend-icon">💧</span>
              <span>Waterfalls</span>
            </div>
          </div>
        </div>
      )}

      <div className="city-stats">
        <div className="stat-card">
          <span className="stat-number">{attractions.length}</span>
          <span className="stat-label">Attractions</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{city.area}</span>
          <span className="stat-label">km² Area</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{city.elevation}</span>
          <span className="stat-label">m Elevation</span>
        </div>
      </div>
    </div>
  );
};

export default CityMap;