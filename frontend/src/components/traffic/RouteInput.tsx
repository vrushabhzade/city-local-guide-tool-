import React, { useState } from 'react';
import { TransportMode, RouteType } from '../../types';
import './RouteInput.css';

interface RouteInputProps {
  onRouteRequest: (params: {
    origin: string;
    destination: string;
    transportMode: TransportMode;
    routeType: RouteType;
    departureTime?: string;
  }) => void;
  isLoading?: boolean;
  className?: string;
}

const RouteInput: React.FC<RouteInputProps> = ({ 
  onRouteRequest, 
  isLoading = false, 
  className = '' 
}) => {
  const [origin, setOrigin] = useState<string>('');
  const [destination, setDestination] = useState<string>('');
  const [transportMode, setTransportMode] = useState<TransportMode>('car');
  const [routeType, setRouteType] = useState<RouteType>('fastest');
  const [departureTime, setDepartureTime] = useState<string>('');
  const [useCurrentLocation, setUseCurrentLocation] = useState<boolean>(false);

  const transportModes: { value: TransportMode; label: string; icon: string; description: string }[] = [
    { value: 'car', label: 'Car', icon: '🚗', description: 'Private vehicle or taxi' },
    { value: 'bike', label: 'Bike', icon: '🏍️', description: 'Motorcycle or scooter' },
    { value: 'bus', label: 'Bus', icon: '🚌', description: 'Public bus transport' },
    { value: 'train', label: 'Train', icon: '🚆', description: 'Railway transport' },
    { value: 'auto', label: 'Auto', icon: '🛺', description: 'Auto-rickshaw' },
    { value: 'taxi', label: 'Taxi', icon: '🚕', description: 'Cab or taxi service' },
    { value: 'walk', label: 'Walk', icon: '🚶', description: 'Walking route' }
  ];

  const routeTypes: { value: RouteType; label: string; icon: string; description: string }[] = [
    { value: 'fastest', label: 'Fastest', icon: '⚡', description: 'Quickest route to destination' },
    { value: 'safest', label: 'Safest', icon: '🛡️', description: 'Route with best safety ratings' },
    { value: 'scenic', label: 'Scenic', icon: '🌄', description: 'Most beautiful and interesting route' },
    { value: 'economical', label: 'Economical', icon: '💰', description: 'Most cost-effective route' }
  ];

  const popularLocations = [
    'Mumbai Central',
    'Pune Station',
    'Nashik Road',
    'Aurangabad',
    'Nagpur Airport',
    'Kolhapur',
    'Solapur',
    'Sangli',
    'Satara',
    'Ahmednagar'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (origin.trim() && destination.trim()) {
      onRouteRequest({
        origin: origin.trim(),
        destination: destination.trim(),
        transportMode,
        routeType,
        departureTime: departureTime || undefined
      });
    }
  };

  const handleSwapLocations = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      setUseCurrentLocation(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setOrigin(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
          setUseCurrentLocation(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setUseCurrentLocation(false);
          alert('Unable to get your current location. Please enter manually.');
        }
      );
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  };

  const handleLocationSuggestion = (location: string, isOrigin: boolean) => {
    if (isOrigin) {
      setOrigin(location);
    } else {
      setDestination(location);
    }
  };

  const getCurrentDateTime = (): string => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  return (
    <div className={`route-input ${className}`}>
      <div className="input-header">
        <h2 className="input-title">Plan Your Journey</h2>
        <p className="input-subtitle">
          Get real-time traffic updates, safety assessments, and route recommendations
        </p>
      </div>

      <form onSubmit={handleSubmit} className="route-form">
        {/* Location Inputs */}
        <div className="location-section">
          <div className="location-inputs">
            <div className="location-input-group">
              <label className="location-label">
                <span className="location-icon">📍</span>
                From (Origin)
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="Enter starting location..."
                  className="location-input"
                  required
                />
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={useCurrentLocation}
                  className="current-location-btn"
                  title="Use current location"
                >
                  {useCurrentLocation ? '📍' : '🎯'}
                </button>
              </div>
              
              <div className="location-suggestions">
                <span className="suggestions-label">Popular:</span>
                <div className="suggestions-list">
                  {popularLocations.slice(0, 3).map((location, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleLocationSuggestion(location, true)}
                      className="suggestion-btn"
                    >
                      {location}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="swap-section">
              <button
                type="button"
                onClick={handleSwapLocations}
                className="swap-locations-btn"
                title="Swap origin and destination"
              >
                ⇅
              </button>
            </div>

            <div className="location-input-group">
              <label className="location-label">
                <span className="location-icon">🏁</span>
                To (Destination)
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Enter destination..."
                  className="location-input"
                  required
                />
              </div>
              
              <div className="location-suggestions">
                <span className="suggestions-label">Popular:</span>
                <div className="suggestions-list">
                  {popularLocations.slice(3, 6).map((location, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleLocationSuggestion(location, false)}
                      className="suggestion-btn"
                    >
                      {location}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Transport Mode Selection */}
        <div className="transport-section">
          <h3 className="section-title">Choose Transport Mode</h3>
          <div className="transport-grid">
            {transportModes.map(mode => (
              <label key={mode.value} className="transport-option">
                <input
                  type="radio"
                  name="transportMode"
                  value={mode.value}
                  checked={transportMode === mode.value}
                  onChange={(e) => setTransportMode(e.target.value as TransportMode)}
                  className="transport-radio"
                />
                <div className={`transport-card ${transportMode === mode.value ? 'selected' : ''}`}>
                  <div className="transport-icon">{mode.icon}</div>
                  <div className="transport-info">
                    <span className="transport-label">{mode.label}</span>
                    <span className="transport-description">{mode.description}</span>
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Route Type Selection */}
        <div className="route-type-section">
          <h3 className="section-title">Route Preference</h3>
          <div className="route-type-grid">
            {routeTypes.map(type => (
              <label key={type.value} className="route-type-option">
                <input
                  type="radio"
                  name="routeType"
                  value={type.value}
                  checked={routeType === type.value}
                  onChange={(e) => setRouteType(e.target.value as RouteType)}
                  className="route-type-radio"
                />
                <div className={`route-type-card ${routeType === type.value ? 'selected' : ''}`}>
                  <div className="route-type-icon">{type.icon}</div>
                  <div className="route-type-info">
                    <span className="route-type-label">{type.label}</span>
                    <span className="route-type-description">{type.description}</span>
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Departure Time */}
        <div className="time-section">
          <h3 className="section-title">Departure Time (Optional)</h3>
          <div className="time-options">
            <label className="time-option">
              <input
                type="radio"
                name="timeOption"
                value="now"
                checked={!departureTime}
                onChange={() => setDepartureTime('')}
                className="time-radio"
              />
              <span className="time-label">Leave Now</span>
            </label>
            
            <label className="time-option">
              <input
                type="radio"
                name="timeOption"
                value="custom"
                checked={!!departureTime}
                onChange={() => setDepartureTime(getCurrentDateTime())}
                className="time-radio"
              />
              <span className="time-label">Choose Time</span>
            </label>
          </div>
          
          {departureTime && (
            <div className="datetime-input-wrapper">
              <input
                type="datetime-local"
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                min={getCurrentDateTime()}
                className="datetime-input"
              />
            </div>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!origin.trim() || !destination.trim() || isLoading}
          className="plan-route-btn"
        >
          {isLoading ? (
            <>
              <span className="loading-spinner"></span>
              Planning Route...
            </>
          ) : (
            <>
              <span className="plan-icon">🗺️</span>
              Plan My Route
            </>
          )}
        </button>
      </form>

      {/* Quick Info */}
      <div className="quick-info">
        <div className="info-item">
          <span className="info-icon">🚦</span>
          <span className="info-text">Real-time traffic updates</span>
        </div>
        <div className="info-item">
          <span className="info-icon">🛡️</span>
          <span className="info-text">Safety assessments included</span>
        </div>
        <div className="info-item">
          <span className="info-icon">💰</span>
          <span className="info-text">Cost estimates provided</span>
        </div>
        <div className="info-item">
          <span className="info-icon">🌤️</span>
          <span className="info-text">Weather impact analysis</span>
        </div>
      </div>
    </div>
  );
};

export default RouteInput;