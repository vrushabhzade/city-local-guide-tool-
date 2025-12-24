import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './CityListPage.css';

interface City {
  _id: string;
  name: string;
  localName: string;
  subtitle: string;
  population: number;
  coordinates: { lat: number; lng: number };
  climate: {
    bestVisitTime: string;
    peakSeason?: string;
  };
  economicProfile: string[];
}

const CityListPage: React.FC = () => {
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const response = await fetch('/api/cities/search');
        const data = await response.json();
        
        if (data.success) {
          setCities(data.data.cities);
        } else {
          setError('Failed to load cities');
        }
      } catch (err) {
        setError('Error connecting to server');
      } finally {
        setLoading(false);
      }
    };

    fetchCities();
  }, []);

  if (loading) {
    return (
      <div className="city-list-page">
        <div className="loading">Loading cities...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="city-list-page">
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="city-list-page">
      <div className="city-list-header">
        <h1>Maharashtra Cities</h1>
        <p className="city-list-subtitle">
          Explore detailed information about {cities.length} cities across Maharashtra
        </p>
      </div>

      <div className="cities-grid">
        {cities.map((city) => (
          <div key={city._id} className="city-card">
            <div className="city-card-header">
              <h3 className="city-name">
                {city.name}
                <span className="city-local-name">{city.localName}</span>
              </h3>
              <p className="city-subtitle">{city.subtitle}</p>
            </div>

            <div className="city-card-info">
              <div className="city-stat">
                <span className="stat-label">Population:</span>
                <span className="stat-value">{city.population.toLocaleString()}</span>
              </div>
              
              <div className="city-stat">
                <span className="stat-label">Best Visit:</span>
                <span className="stat-value">{city.climate.bestVisitTime}</span>
              </div>

              <div className="city-economic">
                <span className="stat-label">Known for:</span>
                <div className="economic-tags">
                  {city.economicProfile.slice(0, 2).map((profile, index) => (
                    <span key={index} className="economic-tag">{profile}</span>
                  ))}
                  {city.economicProfile.length > 2 && (
                    <span className="economic-tag">+{city.economicProfile.length - 2} more</span>
                  )}
                </div>
              </div>
            </div>

            <div className="city-card-actions">
              <Link 
                to={`/cities/${city.name.toLowerCase()}`} 
                className="view-details-btn"
              >
                View Detailed Information →
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="city-list-footer">
        <p>
          Each city page includes comprehensive information about attractions, transport, 
          accommodation, safety, local food, festivals, and cultural insights.
        </p>
      </div>
    </div>
  );
};

export default CityListPage;