import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './CulturalInsightsPage.css';

interface CulturalContent {
  _id: string;
  region: string;
  type: string;
  title: string;
  description: string;
  culturalContext: string;
  practicalGuidance: string[];
  localTraditions?: string[];
  communityValues?: string[];
  neighborhoods?: string[];
  spiritualAspects?: string[];
  culturalHarmony?: string[];
  warriorCulture?: string[];
  seasonality?: string;
  duration?: string;
  keyLocations?: string[];
  applicableLocations?: string[];
  tags: string[];
  culturalIdentity?: {
    theme: string;
    values: string[];
    attitude: string;
    workCulture?: string;
  };
}

const CulturalInsightsPage: React.FC = () => {
  const [culturalContent, setCulturalContent] = useState<CulturalContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');

  useEffect(() => {
    const fetchCulturalContent = async () => {
      try {
        console.log('Fetching cultural content from /api/culture');
        const response = await fetch('/api/culture');
        console.log('Response status:', response.status);
        const data = await response.json();
        console.log('Response data:', data);
        
        if (data.success) {
          setCulturalContent(data.data);
        } else {
          setError('Failed to load cultural content');
        }
      } catch (err) {
        console.error('Error fetching cultural content:', err);
        setError('Error connecting to server');
      } finally {
        setLoading(false);
      }
    };

    fetchCulturalContent();
  }, []);

  const filteredContent = culturalContent.filter(item => {
    const typeMatch = selectedType === 'all' || item.type === selectedType;
    const regionMatch = selectedRegion === 'all' || item.region === selectedRegion;
    return typeMatch && regionMatch;
  });

  const availableRegions = [...new Set(culturalContent.map(item => item.region))].sort();

  const contentTypes = [
    { value: 'all', label: 'All Cultural Insights' },
    { value: 'tradition', label: 'Local Traditions' },
    { value: 'festival', label: 'Festivals & Celebrations' },
    { value: 'etiquette', label: 'Etiquette & Manners' },
    { value: 'custom', label: 'Customs & Practices' }
  ];

  if (loading) {
    return (
      <div className="cultural-insights-page">
        <div className="loading">Loading cultural insights...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cultural-insights-page">
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="cultural-insights-page">
      <div className="cultural-header">
        <Link to="/" className="back-link">← Back to Home</Link>
        <h1>Maharashtra Cultural Insights</h1>
        <p className="cultural-subtitle">
          Deep dive into local traditions, values, and cultural practices across Maharashtra's diverse regions
        </p>
        <div className="content-stats">
          <span className="stat-item">📍 {availableRegions.length} Cities</span>
          <span className="stat-item">🎭 {culturalContent.length} Cultural Insights</span>
          <span className="stat-item">🎉 {culturalContent.filter(item => item.type === 'festival').length} Festivals</span>
          <span className="stat-item">🏛️ {culturalContent.filter(item => item.type === 'tradition').length} Traditions</span>
        </div>
      </div>

      <div className="cultural-filters">
        <div className="filter-section">
          <h3>Filter by Type</h3>
          <div className="filter-tabs">
            {contentTypes.map((type) => (
              <button
                key={type.value}
                className={`filter-tab ${selectedType === type.value ? 'active' : ''}`}
                onClick={() => setSelectedType(type.value)}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-section">
          <h3>Filter by Region</h3>
          <div className="filter-tabs">
            <button
              className={`filter-tab ${selectedRegion === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedRegion('all')}
            >
              All Regions
            </button>
            {availableRegions.map((region) => (
              <button
                key={region}
                className={`filter-tab ${selectedRegion === region ? 'active' : ''}`}
                onClick={() => setSelectedRegion(region)}
              >
                {region}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="cultural-content">
        {filteredContent.length === 0 ? (
          <div className="no-content">
            <p>No cultural content available for the selected filters.</p>
            <p>Try selecting "All Cultural Insights" or check back later.</p>
          </div>
        ) : (
          filteredContent.map((item) => (
          <div key={item._id} className={`cultural-card ${item.type}`}>
            <div className="cultural-card-header">
              <div className="cultural-type-badge">{item.type.replace('-', ' ')}</div>
              <h2>{item.title}</h2>
              <p className="cultural-description">{item.description}</p>
            </div>

            <div className="cultural-context">
              <h3>🌟 Cultural Context</h3>
              <p>{item.culturalContext}</p>
            </div>

            {item.culturalIdentity && (
              <div className="cultural-section">
                <h3>🎯 Cultural Identity</h3>
                <div className="cultural-identity">
                  <p><strong>Theme:</strong> {item.culturalIdentity.theme}</p>
                  {item.culturalIdentity.values && (
                    <p><strong>Values:</strong> {item.culturalIdentity.values.join(', ')}</p>
                  )}
                  {item.culturalIdentity.attitude && (
                    <p><strong>Attitude:</strong> {item.culturalIdentity.attitude}</p>
                  )}
                  {item.culturalIdentity.workCulture && (
                    <p><strong>Work Culture:</strong> {item.culturalIdentity.workCulture}</p>
                  )}
                </div>
              </div>
            )}

            {item.localTraditions && (
              <div className="cultural-section">
                <h3>🎭 Local Traditions</h3>
                <ul className="cultural-list">
                  {item.localTraditions.map((tradition, index) => (
                    <li key={index}>{tradition}</li>
                  ))}
                </ul>
              </div>
            )}

            {item.communityValues && (
              <div className="cultural-section">
                <h3>💝 Community Values</h3>
                <ul className="cultural-list">
                  {item.communityValues.map((value, index) => (
                    <li key={index}>{value}</li>
                  ))}
                </ul>
              </div>
            )}

            {item.neighborhoods && (
              <div className="cultural-section">
                <h3>🏘️ Neighborhood Character</h3>
                <ul className="cultural-list">
                  {item.neighborhoods.map((neighborhood, index) => (
                    <li key={index}>{neighborhood}</li>
                  ))}
                </ul>
              </div>
            )}

            {item.spiritualAspects && (
              <div className="cultural-section">
                <h3>🕉️ Spiritual Aspects</h3>
                <ul className="cultural-list">
                  {item.spiritualAspects.map((aspect, index) => (
                    <li key={index}>{aspect}</li>
                  ))}
                </ul>
              </div>
            )}

            {item.culturalHarmony && (
              <div className="cultural-section">
                <h3>🤝 Cultural Harmony</h3>
                <ul className="cultural-list">
                  {item.culturalHarmony.map((harmony, index) => (
                    <li key={index}>{harmony}</li>
                  ))}
                </ul>
              </div>
            )}

            {item.warriorCulture && (
              <div className="cultural-section">
                <h3>⚔️ Warrior Culture</h3>
                <ul className="cultural-list">
                  {item.warriorCulture.map((culture, index) => (
                    <li key={index}>{culture}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="cultural-section">
              <h3>📋 Practical Guidance</h3>
              <ul className="guidance-list">
                {item.practicalGuidance.map((guidance, index) => (
                  <li key={index} className={guidance.startsWith('Don\'t') ? 'dont-item' : 'do-item'}>
                    {guidance}
                  </li>
                ))}
              </ul>
            </div>

            {(item.seasonality || item.duration) && (
              <div className="cultural-timing">
                {item.seasonality && (
                  <div className="timing-item">
                    <strong>Season:</strong> {item.seasonality}
                  </div>
                )}
                {item.duration && (
                  <div className="timing-item">
                    <strong>Duration:</strong> {item.duration}
                  </div>
                )}
              </div>
            )}

            {(item.keyLocations || item.applicableLocations) && (
              <div className="cultural-locations">
                <h4>📍 Key Locations</h4>
                <div className="location-tags">
                  {(item.keyLocations || item.applicableLocations || []).map((location, index) => (
                    <span key={index} className="location-tag">{location}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="cultural-tags">
              {item.tags.map((tag, index) => (
                <span key={index} className="cultural-tag">{tag}</span>
              ))}
            </div>
          </div>
        )))}
      </div>

      <div className="cultural-footer">
        <div className="cultural-note">
          <h3>🙏 Cultural Sensitivity Note</h3>
          <p>
            These insights are meant to help visitors understand and respect local cultures. 
            Always approach cultural differences with curiosity, respect, and an open mind. 
            When in doubt, observe local behavior and ask politely for guidance.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CulturalInsightsPage;