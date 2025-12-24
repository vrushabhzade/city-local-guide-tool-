import React, { useState } from 'react';
import { JourneyPlan, Route } from '../../types';
import SafetyIndicator from './SafetyIndicator';
import './RouteResults.css';

interface RouteResultsProps {
  journeyPlan: JourneyPlan;
  onRouteSelect?: (route: Route) => void;
  className?: string;
}

const RouteResults: React.FC<RouteResultsProps> = ({ 
  journeyPlan, 
  onRouteSelect,
  className = '' 
}) => {
  const [selectedRoute, setSelectedRoute] = useState<number>(0);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const currentRoute = journeyPlan.routes[selectedRoute];

  const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatDistance = (km: number): string => {
    if (km < 1) {
      return `${Math.round(km * 1000)}m`;
    }
    return `${km.toFixed(1)}km`;
  };

  const formatCurrency = (amount: number): string => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  const getRouteTypeIcon = (type: string): string => {
    const icons: Record<string, string> = {
      fastest: '⚡',
      safest: '🛡️',
      scenic: '🌄',
      economical: '💰'
    };
    return icons[type] || '🗺️';
  };

  const getRouteTypeColor = (type: string): string => {
    const colors: Record<string, string> = {
      fastest: 'route-fastest',
      safest: 'route-safest',
      scenic: 'route-scenic',
      economical: 'route-economical'
    };
    return colors[type] || 'route-default';
  };

  const getTrafficLevelColor = (level: string): string => {
    const colors: Record<string, string> = {
      light: 'traffic-light',
      moderate: 'traffic-moderate',
      heavy: 'traffic-heavy',
      severe: 'traffic-severe'
    };
    return colors[level] || 'traffic-default';
  };

  const getWeatherImpactColor = (impact: string): string => {
    const colors: Record<string, string> = {
      none: 'weather-none',
      minimal: 'weather-minimal',
      moderate: 'weather-moderate',
      severe: 'weather-severe',
      dangerous: 'weather-dangerous'
    };
    return colors[impact] || 'weather-default';
  };

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const handleRouteSelect = (routeIndex: number) => {
    setSelectedRoute(routeIndex);
    if (onRouteSelect) {
      onRouteSelect(journeyPlan.routes[routeIndex]);
    }
  };

  return (
    <div className={`route-results ${className}`}>
      {/* Header */}
      <div className="results-header">
        <h2 className="results-title">Journey Plan</h2>
        <div className="journey-summary">
          <div className="journey-route">
            <span className="route-from">{journeyPlan.origin.name}</span>
            <span className="route-arrow">→</span>
            <span className="route-to">{journeyPlan.destination.name}</span>
          </div>
          <div className="journey-meta">
            <span className="transport-mode">
              {journeyPlan.transportMode.charAt(0).toUpperCase() + journeyPlan.transportMode.slice(1)}
            </span>
            <span className="best-time">Best departure: {journeyPlan.bestDepartureTime}</span>
          </div>
        </div>
      </div>

      {/* Route Options */}
      <div className="route-options">
        <h3 className="options-title">Route Options</h3>
        <div className="routes-grid">
          {journeyPlan.routes.map((route, index) => (
            <div 
              key={route.id} 
              className={`route-option-card ${selectedRoute === index ? 'selected' : ''} ${getRouteTypeColor(route.type)}`}
              onClick={() => handleRouteSelect(index)}
            >
              <div className="route-option-header">
                <div className="route-type">
                  <span className="route-type-icon">{getRouteTypeIcon(route.type)}</span>
                  <span className="route-type-label">{route.type.charAt(0).toUpperCase() + route.type.slice(1)}</span>
                </div>
                <SafetyIndicator rating={route.safetyRating} size="small" />
              </div>

              <div className="route-option-stats">
                <div className="stat-item">
                  <span className="stat-icon">⏱️</span>
                  <span className="stat-value">{formatDuration(route.totalTime)}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-icon">📏</span>
                  <span className="stat-value">{formatDistance(route.totalDistance)}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-icon">💰</span>
                  <span className="stat-value">{formatCurrency(route.totalCost)}</span>
                </div>
              </div>

              {route.warnings.length > 0 && (
                <div className="route-warnings">
                  <span className="warning-icon">⚠️</span>
                  <span className="warning-count">{route.warnings.length} warning{route.warnings.length !== 1 ? 's' : ''}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Selected Route Details */}
      <div className="route-details">
        <div className="details-header">
          <h3 className="details-title">
            {getRouteTypeIcon(currentRoute.type)} {currentRoute.type.charAt(0).toUpperCase() + currentRoute.type.slice(1)} Route Details
          </h3>
          <div className="route-scores">
            <div className="score-item">
              <span className="score-label">Safety</span>
              <span className="score-value">{currentRoute.safetyRating}/10</span>
            </div>
            <div className="score-item">
              <span className="score-label">Traffic</span>
              <span className="score-value">{currentRoute.trafficScore}/10</span>
            </div>
            {currentRoute.scenicScore && (
              <div className="score-item">
                <span className="score-label">Scenic</span>
                <span className="score-value">{currentRoute.scenicScore}/10</span>
              </div>
            )}
          </div>
        </div>

        {/* Route Segments */}
        <div className="route-segments">
          <button 
            className="section-toggle"
            onClick={() => toggleSection('segments')}
          >
            <span className="toggle-icon">🛣️</span>
            <span className="toggle-label">Route Segments ({currentRoute.segments.length})</span>
            <span className="toggle-arrow">{expandedSection === 'segments' ? '▼' : '▶'}</span>
          </button>
          
          {expandedSection === 'segments' && (
            <div className="segments-list">
              {currentRoute.segments.map((segment, index) => (
                <div key={index} className="segment-card">
                  <div className="segment-header">
                    <div className="segment-route">
                      <span className="segment-from">{segment.start.name}</span>
                      <span className="segment-arrow">→</span>
                      <span className="segment-to">{segment.end.name}</span>
                    </div>
                    <div className="segment-stats">
                      <span className="segment-distance">{formatDistance(segment.distance)}</span>
                      <span className="segment-time">{formatDuration(segment.estimatedTime)}</span>
                    </div>
                  </div>
                  
                  <div className="segment-conditions">
                    <div className={`condition-badge ${getTrafficLevelColor(segment.trafficLevel)}`}>
                      🚦 {segment.trafficLevel} traffic
                    </div>
                    <div className="condition-badge road-condition">
                      🛣️ {segment.roadCondition} road
                    </div>
                    <SafetyIndicator rating={segment.safetyRating} size="small" />
                  </div>
                  
                  {segment.description && (
                    <p className="segment-description">{segment.description}</p>
                  )}
                  
                  {(segment.tollCost || segment.fuelCost) && (
                    <div className="segment-costs">
                      {segment.tollCost && (
                        <span className="cost-item">Toll: {formatCurrency(segment.tollCost)}</span>
                      )}
                      {segment.fuelCost && (
                        <span className="cost-item">Fuel: {formatCurrency(segment.fuelCost)}</span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Traffic Conditions */}
        <div className="traffic-conditions">
          <button 
            className="section-toggle"
            onClick={() => toggleSection('traffic')}
          >
            <span className="toggle-icon">🚦</span>
            <span className="toggle-label">Traffic Conditions</span>
            <span className="toggle-arrow">{expandedSection === 'traffic' ? '▼' : '▶'}</span>
          </button>
          
          {expandedSection === 'traffic' && (
            <div className="traffic-details">
              <div className="traffic-overview">
                <div className={`traffic-level ${getTrafficLevelColor(journeyPlan.trafficConditions.currentLevel)}`}>
                  Current: {journeyPlan.trafficConditions.currentLevel} traffic
                </div>
                <div className="average-speed">
                  Average speed: {journeyPlan.trafficConditions.averageSpeed} km/h
                </div>
                <div className="last-updated">
                  Updated: {new Date(journeyPlan.trafficConditions.lastUpdated).toLocaleTimeString()}
                </div>
              </div>

              {journeyPlan.trafficConditions.peakHours.length > 0 && (
                <div className="peak-hours">
                  <h4 className="peak-title">Peak Hours</h4>
                  <div className="peak-list">
                    {journeyPlan.trafficConditions.peakHours.map((peak, index) => (
                      <div key={index} className="peak-item">
                        <span className="peak-time">{peak.start} - {peak.end}</span>
                        <span className={`peak-level ${getTrafficLevelColor(peak.level)}`}>
                          {peak.level}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {journeyPlan.trafficConditions.incidents.length > 0 && (
                <div className="traffic-incidents">
                  <h4 className="incidents-title">Current Incidents</h4>
                  <div className="incidents-list">
                    {journeyPlan.trafficConditions.incidents.map((incident, index) => (
                      <div key={index} className="incident-item">
                        <div className="incident-header">
                          <span className="incident-type">{incident.type}</span>
                          <span className="incident-severity">{incident.severity}</span>
                        </div>
                        <div className="incident-location">{incident.location.name}</div>
                        <div className="incident-description">{incident.description}</div>
                        {incident.estimatedClearance && (
                          <div className="incident-clearance">
                            Expected clearance: {incident.estimatedClearance}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Weather Impact */}
        <div className="weather-impact">
          <button 
            className="section-toggle"
            onClick={() => toggleSection('weather')}
          >
            <span className="toggle-icon">🌤️</span>
            <span className="toggle-label">Weather Impact</span>
            <span className="toggle-arrow">{expandedSection === 'weather' ? '▼' : '▶'}</span>
          </button>
          
          {expandedSection === 'weather' && (
            <div className="weather-details">
              <div className="weather-current">
                <div className="weather-condition">
                  <span className="condition-label">Condition:</span>
                  <span className="condition-value">{journeyPlan.weatherImpact.currentWeather.condition}</span>
                </div>
                <div className="weather-stats">
                  <div className="weather-stat">
                    <span className="stat-label">Temperature:</span>
                    <span className="stat-value">{journeyPlan.weatherImpact.currentWeather.temperature}°C</span>
                  </div>
                  <div className="weather-stat">
                    <span className="stat-label">Visibility:</span>
                    <span className="stat-value">{journeyPlan.weatherImpact.currentWeather.visibility}km</span>
                  </div>
                  <div className="weather-stat">
                    <span className="stat-label">Wind:</span>
                    <span className="stat-value">{journeyPlan.weatherImpact.currentWeather.windSpeed}km/h</span>
                  </div>
                </div>
              </div>

              <div className={`weather-impact-level ${getWeatherImpactColor(journeyPlan.weatherImpact.impact)}`}>
                Impact Level: {journeyPlan.weatherImpact.impact}
              </div>

              {journeyPlan.weatherImpact.recommendations.length > 0 && (
                <div className="weather-recommendations">
                  <h4 className="recommendations-title">Recommendations</h4>
                  <ul className="recommendations-list">
                    {journeyPlan.weatherImpact.recommendations.map((rec, index) => (
                      <li key={index} className="recommendation-item">{rec}</li>
                    ))}
                  </ul>
                </div>
              )}

              {journeyPlan.weatherImpact.warnings.length > 0 && (
                <div className="weather-warnings">
                  <h4 className="warnings-title">Warnings</h4>
                  <ul className="warnings-list">
                    {journeyPlan.weatherImpact.warnings.map((warning, index) => (
                      <li key={index} className="warning-item">{warning}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Cost Breakdown */}
        <div className="cost-breakdown">
          <button 
            className="section-toggle"
            onClick={() => toggleSection('costs')}
          >
            <span className="toggle-icon">💰</span>
            <span className="toggle-label">Cost Breakdown</span>
            <span className="toggle-arrow">{expandedSection === 'costs' ? '▼' : '▶'}</span>
          </button>
          
          {expandedSection === 'costs' && (
            <div className="cost-details">
              <div className="cost-items">
                <div className="cost-item">
                  <span className="cost-label">Fuel:</span>
                  <span className="cost-value">{formatCurrency(journeyPlan.estimatedCosts.fuel)}</span>
                </div>
                <div className="cost-item">
                  <span className="cost-label">Tolls:</span>
                  <span className="cost-value">{formatCurrency(journeyPlan.estimatedCosts.tolls)}</span>
                </div>
                {journeyPlan.estimatedCosts.parking && (
                  <div className="cost-item">
                    <span className="cost-label">Parking:</span>
                    <span className="cost-value">{formatCurrency(journeyPlan.estimatedCosts.parking)}</span>
                  </div>
                )}
                <div className="cost-item total">
                  <span className="cost-label">Total:</span>
                  <span className="cost-value">{formatCurrency(journeyPlan.estimatedCosts.total)}</span>
                </div>
              </div>

              <div className="cost-comparison">
                <h4 className="comparison-title">Transport Mode Comparison</h4>
                <div className="comparison-grid">
                  {Object.entries(journeyPlan.estimatedCosts.comparison).map(([mode, cost]) => (
                    <div key={mode} className="comparison-item">
                      <span className="comparison-mode">{mode}</span>
                      <span className="comparison-cost">{formatCurrency(cost)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="per-km-cost">
                Cost per km: {formatCurrency(journeyPlan.estimatedCosts.perKmCost)}
              </div>
            </div>
          )}
        </div>

        {/* Recommendations */}
        {journeyPlan.recommendations.length > 0 && (
          <div className="recommendations-section">
            <h3 className="recommendations-title">Travel Recommendations</h3>
            <div className="recommendations-grid">
              {journeyPlan.recommendations.map((rec, index) => (
                <div key={index} className={`recommendation-card priority-${rec.priority}`}>
                  <div className="recommendation-header">
                    <span className="recommendation-type">{rec.type}</span>
                    <span className="recommendation-priority">{rec.priority}</span>
                  </div>
                  <div className="recommendation-message">{rec.message}</div>
                  <div className="recommendation-reasoning">{rec.reasoning}</div>
                  {rec.actionRequired && (
                    <div className="action-required">Action Required</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Alternative Options */}
        {journeyPlan.alternativeOptions.length > 0 && (
          <div className="alternative-options">
            <h3 className="alternatives-title">Alternative Transport Options</h3>
            <div className="alternatives-grid">
              {journeyPlan.alternativeOptions.map((alt, index) => (
                <div key={index} className="alternative-card">
                  <h4 className="alternative-mode">{alt.mode}</h4>
                  <p className="alternative-description">{alt.description}</p>
                  <div className="alternative-pros-cons">
                    <div className="pros">
                      <h5 className="pros-title">Pros:</h5>
                      <ul className="pros-list">
                        {alt.pros.map((pro, idx) => (
                          <li key={idx}>{pro}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="cons">
                      <h5 className="cons-title">Cons:</h5>
                      <ul className="cons-list">
                        {alt.cons.map((con, idx) => (
                          <li key={idx}>{con}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RouteResults;