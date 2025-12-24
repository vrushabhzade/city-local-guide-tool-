import React, { useEffect, useRef, useState } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';

interface MapProps {
  center: google.maps.LatLngLiteral;
  zoom: number;
  markers?: MapMarker[];
  onMarkerClick?: (markerId: string) => void;
  className?: string;
  style?: React.CSSProperties;
}

interface MapMarker {
  id: string;
  position: google.maps.LatLngLiteral;
  title: string;
  icon?: string;
  info?: string;
}

const MapComponent: React.FC<MapProps> = ({
  center,
  zoom,
  markers = [],
  onMarkerClick,
  className = '',
  style = { height: '400px', width: '100%' }
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [mapMarkers, setMapMarkers] = useState<google.maps.Marker[]>([]);

  useEffect(() => {
    if (mapRef.current && !map) {
      const newMap = new google.maps.Map(mapRef.current, {
        center,
        zoom,
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
        zoomControl: true,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'on' }]
          }
        ]
      });
      setMap(newMap);
    }
  }, [mapRef, map, center, zoom]);

  useEffect(() => {
    if (map) {
      // Clear existing markers
      mapMarkers.forEach(marker => marker.setMap(null));
      
      // Add new markers
      const newMarkers = markers.map(markerData => {
        const marker = new google.maps.Marker({
          position: markerData.position,
          map,
          title: markerData.title,
          icon: markerData.icon || {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#FF6B35"/>
                <circle cx="12" cy="9" r="2.5" fill="white"/>
              </svg>
            `),
            scaledSize: new google.maps.Size(32, 32),
            anchor: new google.maps.Point(16, 32)
          }
        });

        // Add click listener
        marker.addListener('click', () => {
          if (onMarkerClick) {
            onMarkerClick(markerData.id);
          }
        });

        // Add info window if info is provided
        if (markerData.info) {
          const infoWindow = new google.maps.InfoWindow({
            content: `
              <div style="padding: 8px; max-width: 200px;">
                <h4 style="margin: 0 0 8px 0; color: #333;">${markerData.title}</h4>
                <p style="margin: 0; color: #666; font-size: 14px;">${markerData.info}</p>
              </div>
            `
          });

          marker.addListener('click', () => {
            infoWindow.open(map, marker);
          });
        }

        return marker;
      });

      setMapMarkers(newMarkers);

      // Adjust map bounds to fit all markers
      if (markers.length > 1) {
        const bounds = new google.maps.LatLngBounds();
        markers.forEach(marker => bounds.extend(marker.position));
        map.fitBounds(bounds);
      } else if (markers.length === 1) {
        map.setCenter(markers[0].position);
        map.setZoom(15);
      }
    }
  }, [map, markers, onMarkerClick]);

  return <div ref={mapRef} className={className} style={style} />;
};

const GoogleMap: React.FC<MapProps> = (props) => {
  const render = (status: Status) => {
    switch (status) {
      case Status.LOADING:
        return (
          <div className="map-loading" style={props.style}>
            <div className="loading-content">
              <div className="loading-spinner">🗺️</div>
              <p>Loading map...</p>
            </div>
          </div>
        );
      case Status.FAILURE:
        return (
          <div className="map-error" style={props.style}>
            <div className="error-content">
              <span className="error-icon">⚠️</span>
              <p>Failed to load map</p>
              <small>Please check your internet connection</small>
            </div>
          </div>
        );
      case Status.SUCCESS:
        return <MapComponent {...props} />;
    }
  };

  // Use environment variable or fallback to demo key
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'demo-key';

  return (
    <Wrapper 
      apiKey={apiKey} 
      render={render}
      libraries={['places', 'geometry']}
    />
  );
};

export default GoogleMap;
export type { MapMarker };