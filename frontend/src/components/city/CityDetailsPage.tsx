import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import './CityDetailsPage.css';

interface City {
  _id: string;
  name: string;
  localName: string;
  subtitle: string;
  tier: number;
  population: number;
  area: number;
  elevation: number;
  coordinates: { lat: number; lng: number };
  climate: {
    seasons: Array<{
      name: string;
      months: string[];
      temperature: { min: number; max: number; unit: string };
      rainfall: number;
      description: string;
    }>;
    bestVisitTime: string;
    avoid: string;
    peakSeason: string;
    sweetSpot: string;
  };
  attractions: string[];
  transport: {
    flights: string;
    trains: string;
    buses: string;
    local: string;
  };
  accommodation: {
    budget: string;
    midRange: string;
    luxury: string;
  };
  safety: {
    safeAreas: string;
    avoid?: string;
    womenTravelers: string;
    emergency: string;
  };
  hiddenGems: string[];
  localFood: string[];
  stayDuration: {
    quick: string;
    moderate: string;
    extended: string;
  };
  festivals: string[];
  accessibility: string;
  economicProfile: string[];
}

const CityDetailsPage: React.FC = () => {
  const { cityName } = useParams<{ cityName: string }>();
  const [city, setCity] = useState<City | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCity = async () => {
      if (!cityName) return;
      
      try {
        const response = await fetch(`/api/cities/${cityName}`);
        const data = await response.json();
        
        if (data.success) {
          setCity(data.data);
        } else {
          setError(data.message || 'City not found');
        }
      } catch (err) {
        setError('Error connecting to server');
      } finally {
        setLoading(false);
      }
    };

    fetchCity();
  }, [cityName]);

  if (loading) {
    return (
      <div className="city-details-page">
        <div className="loading">Loading city information...</div>
      </div>
    );
  }

  if (error || !city) {
    return (
      <div className="city-details-page">
        <div className="error">
          <h2>City Not Found</h2>
          <p>{error}</p>
          <Link to="/cities" className="back-link">← Back to Cities</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="city-details-page">
      <div className="city-header">
        <Link to="/cities" className="back-link">← Back to Cities</Link>
        <div className="city-title">
          <h1>
            {city.name} <span className="local-name">({city.localName})</span>
          </h1>
          <p className="city-subtitle">{city.subtitle}</p>
        </div>
      </div>

      <div className="city-overview">
        <div className="overview-stats">
          <div className="stat-item">
            <span className="stat-label">Population</span>
            <span className="stat-value">{city.population.toLocaleString()}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Area</span>
            <span className="stat-value">{city.area} km²</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Elevation</span>
            <span className="stat-value">{city.elevation}m</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Tier</span>
            <span className="stat-value">Tier {city.tier}</span>
          </div>
        </div>
      </div>

      <div className="city-content">
        {/* Climate Section */}
        <section className="content-section">
          <h2>🌤️ Climate & Best Time to Visit</h2>
          <div className="climate-info">
            <div className="visit-timing">
              <div className="timing-item best">
                <h4>Best Time</h4>
                <p>{city.climate.bestVisitTime}</p>
              </div>
              <div className="timing-item avoid">
                <h4>Avoid</h4>
                <p>{city.climate.avoid}</p>
              </div>
              <div className="timing-item peak">
                <h4>Peak Season</h4>
                <p>{city.climate.peakSeason}</p>
              </div>
              <div className="timing-item sweet">
                <h4>Sweet Spot</h4>
                <p>{city.climate.sweetSpot}</p>
              </div>
            </div>
            
            <div className="seasons">
              <h4>Seasonal Patterns</h4>
              {city.climate.seasons.map((season, index) => (
                <div key={index} className="season-item">
                  <h5>{season.name}</h5>
                  <p><strong>Months:</strong> {season.months.join(', ')}</p>
                  <p><strong>Temperature:</strong> {season.temperature.min}°C - {season.temperature.max}°C</p>
                  <p><strong>Rainfall:</strong> {season.rainfall}mm</p>
                  <p>{season.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Attractions Section */}
        <section className="content-section">
          <h2>🏛️ Major Attractions ({city.attractions.length}+)</h2>
          <div className="attractions-list">
            {city.attractions.map((attraction, index) => (
              <div key={index} className="attraction-item">
                <p>{attraction}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Transport Section */}
        <section className="content-section">
          <h2>🚗 Transportation</h2>
          <div className="transport-grid">
            <div className="transport-item">
              <h4>✈️ Flights</h4>
              <p>{city.transport.flights}</p>
            </div>
            <div className="transport-item">
              <h4>🚂 Trains</h4>
              <p>{city.transport.trains}</p>
            </div>
            <div className="transport-item">
              <h4>🚌 Buses</h4>
              <p>{city.transport.buses}</p>
            </div>
            <div className="transport-item">
              <h4>🚕 Local Transport</h4>
              <p>{city.transport.local}</p>
            </div>
          </div>
        </section>

        {/* Accommodation Section */}
        <section className="content-section">
          <h2>🏨 Accommodation</h2>
          <div className="accommodation-grid">
            <div className="accommodation-item budget">
              <h4>💰 Budget</h4>
              <p>{city.accommodation.budget}</p>
            </div>
            <div className="accommodation-item mid-range">
              <h4>🏨 Mid-Range</h4>
              <p>{city.accommodation.midRange}</p>
            </div>
            <div className="accommodation-item luxury">
              <h4>✨ Luxury</h4>
              <p>{city.accommodation.luxury}</p>
            </div>
          </div>
        </section>

        {/* Safety Section */}
        <section className="content-section">
          <h2>🛡️ Safety Information</h2>
          <div className="safety-info">
            <div className="safety-item">
              <h4>Safe Areas</h4>
              <p>{city.safety.safeAreas}</p>
            </div>
            {city.safety.avoid && (
              <div className="safety-item warning">
                <h4>Areas to Avoid</h4>
                <p>{city.safety.avoid}</p>
              </div>
            )}
            <div className="safety-item">
              <h4>Women Travelers</h4>
              <p>{city.safety.womenTravelers}</p>
            </div>
            <div className="safety-item">
              <h4>Emergency Contacts</h4>
              <p>{city.safety.emergency}</p>
            </div>
          </div>
        </section>

        {/* Hidden Gems Section */}
        <section className="content-section">
          <h2>💎 Hidden Gems & Local Recommendations</h2>
          <div className="gems-list">
            {city.hiddenGems.map((gem, index) => (
              <div key={index} className="gem-item">
                <p>{gem}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Local Food Section */}
        <section className="content-section">
          <h2>🍛 Local Food Must-Tries</h2>
          <div className="food-list">
            {city.localFood.map((food, index) => (
              <div key={index} className="food-item">
                <p>{food}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Stay Duration Section */}
        <section className="content-section">
          <h2>⏰ Recommended Stay Duration</h2>
          <div className="duration-grid">
            <div className="duration-item">
              <h4>Quick Visit</h4>
              <p>{city.stayDuration.quick}</p>
            </div>
            <div className="duration-item">
              <h4>Moderate Visit</h4>
              <p>{city.stayDuration.moderate}</p>
            </div>
            <div className="duration-item">
              <h4>Extended Stay</h4>
              <p>{city.stayDuration.extended}</p>
            </div>
          </div>
        </section>

        {/* Festivals Section */}
        <section className="content-section">
          <h2>🎉 Festivals & Events</h2>
          <div className="festivals-list">
            {city.festivals.map((festival, index) => (
              <div key={index} className="festival-item">
                <p>{festival}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Accessibility Section */}
        <section className="content-section">
          <h2>♿ Accessibility</h2>
          <div className="accessibility-info">
            <p>{city.accessibility}</p>
          </div>
        </section>

        {/* Economic Profile Section */}
        <section className="content-section">
          <h2>💼 Economic Profile</h2>
          <div className="economic-tags">
            {city.economicProfile.map((profile, index) => (
              <span key={index} className="economic-tag">{profile}</span>
            ))}
          </div>
        </section>
      </div>

      <div className="city-footer">
        <Link to="/cities" className="back-button">← Back to All Cities</Link>
      </div>
    </div>
  );
};

export default CityDetailsPage;