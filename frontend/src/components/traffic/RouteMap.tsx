import React, { useMemo } from 'react';
import GoogleMap, { MapMarker } from '../common/GoogleMap';
import { Route, Location } from '../../types';
import './RouteMap.css';

interface RouteMapProps {
  origin: Location;
  destination: Location;
  routes: Route[];
  selectedRoute?: string;
  onRouteSelect?: (routeId: string) => void;
  className?: string;
}

const RouteMap: React.FC<RouteMapProps> = ({
  origin,
  destination,
  routes,
  selectedRoute,
  onRouteSelect,
  className = ''
}) => {
  // Create markers for origin, destination, and route waypoints
  const mapMarkers: MapMarker[] = useMemo(() => {
    const markers: MapMarker[] = [];

    // Origin marker
    markers.push({
      id: 'origin',
      position: { lat: origin.coordinates.lat, lng: origin.coordinates.lng },
      title: 'Origin',
      icon: createRouteMarkerIcon('🚩', '#28a745'),
      info: `<strong>Starting Point</strong><br/>${origin.name || origin.address}`
    });

    // Destination marker
    markers.push({
      id: 'destination',
      position: { lat: destination.coordinates.lat, lng: destination.coordinates.lng },
      title: 'Destination',
      icon: createRouteMarkerIcon('🏁', '#dc3545'),
      info: `<strong>Destination</strong><br/>${destination.name || destination.address}`
    });

    // Add waypoint markers for the selected route segments
    const activeRoute = routes.find(route => route.id === selectedRoute) || routes[0];
    if (activeRoute && activeRoute.segments) {
      activeRoute.segments.forEach((segment, index) => {
        // Add markers for segment endpoints if they're not origin/destination
        if (segment.end.name !== destination.name && segment.end.name !== origin.name) {
          markers.push({
            id: `waypoint-${index}`,
            position: { lat: segment.end.coordinates.lat, lng: segment.end.coordinates.lng },
            title: `Waypoint ${index + 1}`,
            icon: createRouteMarkerIcon((index + 1).toString(), '#007bff'),
            info: `<strong>Waypoint ${index + 1}</strong><br/>${segment.end.name || segment.end.address}`
          });
        }
      });
    }

    return markers;
  }, [origin, destination, routes, selectedRoute]);

  // Calculate map center
  const mapCenter = useMemo(() => {
    const lat = (origin.coordinates.lat + destination.coordinates.lat) / 2;
    const lng = (origin.coordinates.lng + destination.coordinates.lng) / 2;
    return { lat, lng };
  }, [origin, destination]);

  const createRouteMarkerIcon = (text: string, color: string): string => {
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="16" r="14" fill="${color}" stroke="white" stroke-width="2"/>
        <text x="16" y="20" text-anchor="middle" fill="white" font-size="12" font-weight="bold">${text}</text>
      </svg>
    `);
  };

  const handleMarkerClick = (markerId: string) => {
    // Handle marker clicks if needed
    console.log('Marker clicked:', markerId);
  };

  return (
    <div className={`route-map ${className}`}>
      <div className="route-map-header">
        <h3 className="route-map-title">Route Visualization</h3>
        <div className="route-legend">
          <div className="legend-item">
            <span className="legend-marker origin">🚩</span>
            <span>Origin</span>
          </div>
          <div className="legend-item">
            <span className="legend-marker destination">🏁</span>
            <span>Destination</span>
          </div>
          <div className="legend-item">
            <span className="legend-marker waypoint">📍</span>
            <span>Waypoints</span>
          </div>
        </div>
      </div>

      <div className="route-map-container">
        <GoogleMap
          center={mapCenter}
          zoom={10}
          markers={mapMarkers}
          onMarkerClick={handleMarkerClick}
          className="google-map-container"
          style={{ height: '400px', width: '100%' }}
        />
      </div>

      {routes.length > 0 && (
        <div className="route-options">
          <h4 className="route-options-title">Available Routes</h4>
          <div className="route-cards">
            {routes.map((route) => (
              <div
                key={route.id}
                className={`route-card ${selectedRoute === route.id ? 'selected' : ''}`}
                onClick={() => onRouteSelect && onRouteSelect(route.id)}
              >
                <div className="route-card-header">
                  <span className="route-type">{route.type}</span>
                  <span className="route-duration">{Math.round(route.totalTime / 60)} min</span>
                </div>
                <div className="route-card-details">
                  <div className="route-distance">📏 {route.totalDistance} km</div>
                  <div className="route-cost">💰 ₹{route.totalCost}</div>
                  <div className="route-safety">
                    🛡️ Safety: {route.safetyRating}/5
                  </div>
                </div>
                {route.segments.some(s => s.trafficLevel === 'heavy' || s.trafficLevel === 'severe') && (
                  <div className="route-traffic">
                    🚦 Traffic: {route.segments.find(s => s.trafficLevel === 'heavy' || s.trafficLevel === 'severe')?.trafficLevel || 'moderate'}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default RouteMap;