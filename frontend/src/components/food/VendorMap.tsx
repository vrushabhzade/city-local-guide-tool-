import React, { useState, useMemo } from 'react';
import { VendorLocation } from '../../types';
import GoogleMap, { MapMarker } from '../common/GoogleMap';
import './VendorMap.css';

interface VendorMapProps {
  vendors: VendorLocation[];
  selectedVendor?: string;
  onVendorSelect?: (vendorId: string) => void;
  className?: string;
}

const VendorMap: React.FC<VendorMapProps> = ({ 
  vendors, 
  selectedVendor,
  onVendorSelect,
  className = '' 
}) => {
  const [mapView, setMapView] = useState<'map' | 'list'>('map');

  // Convert vendors to map markers
  const mapMarkers: MapMarker[] = useMemo(() => {
    return vendors.map(vendor => ({
      id: vendor.id,
      position: {
        lat: vendor.coordinates.lat,
        lng: vendor.coordinates.lng
      },
      title: vendor.name,
      icon: getVendorMarkerIcon(vendor),
      info: `
        ${vendor.name}<br/>
        📍 ${vendor.landmark}<br/>
        🧼 Hygiene: ${vendor.hygienRating}/5<br/>
        ⭐ Rating: ${vendor.customerReviews.averageRating}/5<br/>
        🕐 ${vendor.operatingHours.open} - ${vendor.operatingHours.close}
      `
    }));
  }, [vendors]);

  // Calculate map center based on vendor locations
  const mapCenter = useMemo(() => {
    if (vendors.length === 0) {
      // Default to Mumbai coordinates
      return { lat: 19.0760, lng: 72.8777 };
    }
    
    const avgLat = vendors.reduce((sum, vendor) => sum + vendor.coordinates.lat, 0) / vendors.length;
    const avgLng = vendors.reduce((sum, vendor) => sum + vendor.coordinates.lng, 0) / vendors.length;
    
    return { lat: avgLat, lng: avgLng };
  }, [vendors]);

  const handleVendorClick = (vendorId: string) => {
    if (onVendorSelect) {
      onVendorSelect(vendorId);
    }
  };

  const getVendorMarkerIcon = (vendor: VendorLocation): string => {
    // Create SVG icon based on vendor properties
    const hygieneColor = vendor.hygienRating >= 4 ? '#28a745' : 
                        vendor.hygienRating >= 3 ? '#ffc107' : '#dc3545';
    
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="16" r="14" fill="${hygieneColor}" stroke="white" stroke-width="2"/>
        <text x="16" y="20" text-anchor="middle" fill="white" font-size="16" font-weight="bold">🍽️</text>
      </svg>
    `);
  };

  const getHygieneColor = (rating: number): string => {
    if (rating >= 4) return 'hygiene-excellent';
    if (rating >= 3) return 'hygiene-good';
    if (rating >= 2) return 'hygiene-fair';
    return 'hygiene-poor';
  };

  const getPopularityColor = (score: number): string => {
    if (score >= 8) return 'popularity-high';
    if (score >= 6) return 'popularity-medium';
    if (score >= 4) return 'popularity-low';
    return 'popularity-very-low';
  };

  return (
    <div className={`vendor-map ${className}`}>
      {/* Map Header */}
      <div className="map-header">
        <h3 className="map-title">Vendor Locations</h3>
        <div className="map-controls">
          <button
            onClick={() => setMapView('map')}
            className={`view-btn ${mapView === 'map' ? 'active' : ''}`}
          >
            🗺️ Map
          </button>
          <button
            onClick={() => setMapView('list')}
            className={`view-btn ${mapView === 'list' ? 'active' : ''}`}
          >
            📋 List
          </button>
        </div>
      </div>

      {/* Map Content */}
      <div className="map-content">
        {mapView === 'map' ? (
          <div className="map-container">
            <GoogleMap
              center={mapCenter}
              zoom={12}
              markers={mapMarkers}
              onMarkerClick={handleVendorClick}
              className="google-map-container"
              style={{ height: '500px', width: '100%' }}
            />
          </div>
        ) : (
          <div className="vendors-list-view">
            {vendors.map((vendor) => (
              <div
                key={vendor.id}
                className={`vendor-list-item ${selectedVendor === vendor.id ? 'selected' : ''}`}
                onClick={() => handleVendorClick(vendor.id)}
              >
                <div className="vendor-list-header">
                  <div className="vendor-basic-info">
                    <h4 className="vendor-list-name">{vendor.name}</h4>
                    <p className="vendor-list-address">{vendor.address}</p>
                    <p className="vendor-list-landmark">📍 {vendor.landmark}</p>
                  </div>
                  
                  <div className="vendor-list-ratings">
                    <div className={`hygiene-badge ${getHygieneColor(vendor.hygienRating)}`}>
                      🧼 {vendor.hygienRating}/5
                    </div>
                    <div className={`popularity-badge ${getPopularityColor(vendor.popularityScore)}`}>
                      🔥 {vendor.popularityScore}/10
                    </div>
                  </div>
                </div>

                <div className="vendor-list-details">
                  <div className="operating-info">
                    <span className="hours-info">
                      🕐 {vendor.operatingHours.open} - {vendor.operatingHours.close}
                    </span>
                    <span className="days-info">
                      ({vendor.operatingHours.days.join(', ')})
                    </span>
                  </div>

                  {vendor.contactInfo.phone && (
                    <div className="contact-info">
                      <span className="phone-info">📞 {vendor.contactInfo.phone}</span>
                    </div>
                  )}

                  <div className="reviews-info">
                    <span className="reviews-rating">
                      ⭐ {vendor.customerReviews.averageRating}/5
                    </span>
                    <span className="reviews-count">
                      ({vendor.customerReviews.totalReviews} reviews)
                    </span>
                  </div>

                  {vendor.specialties.length > 0 && (
                    <div className="specialties-info">
                      <span className="specialties-label">Specialties:</span>
                      <div className="specialties-tags">
                        {vendor.specialties.slice(0, 3).map((specialty, index) => (
                          <span key={index} className="specialty-tag">{specialty}</span>
                        ))}
                        {vendor.specialties.length > 3 && (
                          <span className="specialty-more">+{vendor.specialties.length - 3}</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="vendor-actions">
                  <button className="directions-btn">
                    🧭 Get Directions
                  </button>
                  {vendor.contactInfo.phone && (
                    <button className="call-btn">
                      📞 Call
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Map Legend */}
      <div className="map-legend">
        <h4 className="legend-title">Legend</h4>
        <div className="legend-items">
          <div className="legend-item">
            <span className="legend-marker">📍</span>
            <span className="legend-text">Vendor Location</span>
          </div>
          <div className="legend-item">
            <div className="hygiene-legend">
              <span className="legend-label">Hygiene Rating:</span>
              <div className="hygiene-scale">
                <span className="hygiene-excellent">Excellent (4-5)</span>
                <span className="hygiene-good">Good (3-4)</span>
                <span className="hygiene-fair">Fair (2-3)</span>
                <span className="hygiene-poor">Poor (1-2)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="map-summary">
        <div className="summary-stats">
          <div className="stat-item">
            <span className="stat-number">{vendors.length}</span>
            <span className="stat-label">Total Vendors</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">
              {vendors.filter(v => v.hygienRating >= 4).length}
            </span>
            <span className="stat-label">High Hygiene</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">
              {vendors.filter(v => v.customerReviews.averageRating >= 4).length}
            </span>
            <span className="stat-label">Top Rated</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorMap;