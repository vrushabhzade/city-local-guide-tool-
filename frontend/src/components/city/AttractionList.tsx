import React, { useState } from 'react';
import { Attraction } from '../../types';
import './AttractionList.css';

interface AttractionListProps {
  attractions: Attraction[];
  className?: string;
}

const AttractionList: React.FC<AttractionListProps> = ({ attractions, className = '' }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedAttraction, setExpandedAttraction] = useState<string | null>(null);

  const categories = ['all', ...Array.from(new Set(attractions.map(a => a.category)))];
  
  const filteredAttractions = selectedCategory === 'all' 
    ? attractions 
    : attractions.filter(a => a.category === selectedCategory);

  const getCategoryIcon = (category: string): string => {
    const icons: Record<string, string> = {
      historical: '🏛️',
      religious: '🕉️',
      natural: '🌿',
      cultural: '🎭',
      modern: '🏢',
      all: '🗺️'
    };
    return icons[category] || '📍';
  };

  const getCategoryColor = (category: string): string => {
    const colors: Record<string, string> = {
      historical: 'category-historical',
      religious: 'category-religious',
      natural: 'category-natural',
      cultural: 'category-cultural',
      modern: 'category-modern'
    };
    return colors[category] || 'category-default';
  };

  const formatDuration = (duration: string): string => {
    return duration.replace(/(\d+)/, '$1');
  };

  const formatEntryFee = (entryFee?: { amount: number; currency: string }): string => {
    if (!entryFee) return 'Free Entry';
    if (entryFee.amount === 0) return 'Free Entry';
    return `₹${entryFee.amount}`;
  };

  const toggleExpanded = (attractionId: string) => {
    setExpandedAttraction(expandedAttraction === attractionId ? null : attractionId);
  };

  return (
    <div className={`attraction-list ${className}`}>
      {/* Category Filter */}
      <div className="category-filter">
        <h3 className="filter-title">Filter by Category</h3>
        <div className="category-buttons">
          {categories.map(category => (
            <button
              key={category}
              className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              <span className="category-icon">{getCategoryIcon(category)}</span>
              <span className="category-label">
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </span>
              <span className="category-count">
                ({category === 'all' ? attractions.length : attractions.filter(a => a.category === category).length})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Attractions Grid */}
      <div className="attractions-grid">
        {filteredAttractions.length === 0 ? (
          <div className="no-attractions">
            <div className="no-attractions-icon">🔍</div>
            <h3>No attractions found</h3>
            <p>Try selecting a different category to see more attractions.</p>
          </div>
        ) : (
          filteredAttractions.map(attraction => (
            <div key={attraction.id} className="attraction-card">
              <div className="attraction-header">
                <div className="attraction-title-section">
                  <h4 className="attraction-name">{attraction.name}</h4>
                  <span className={`attraction-category ${getCategoryColor(attraction.category)}`}>
                    {getCategoryIcon(attraction.category)} {attraction.category}
                  </span>
                </div>
              </div>

              <div className="attraction-content">
                <p className={`attraction-description ${expandedAttraction === attraction.id ? 'expanded' : ''}`}>
                  {attraction.description}
                </p>
                
                {attraction.description.length > 150 && (
                  <button 
                    className="expand-btn"
                    onClick={() => toggleExpanded(attraction.id)}
                  >
                    {expandedAttraction === attraction.id ? 'Show Less' : 'Read More'}
                  </button>
                )}

                <div className="attraction-details">
                  <div className="detail-row">
                    <div className="detail-item">
                      <span className="detail-icon">⏱️</span>
                      <div className="detail-content">
                        <span className="detail-label">Duration</span>
                        <span className="detail-value">{formatDuration(attraction.estimatedDuration)}</span>
                      </div>
                    </div>

                    <div className="detail-item">
                      <span className="detail-icon">💰</span>
                      <div className="detail-content">
                        <span className="detail-label">Entry Fee</span>
                        <span className="detail-value">{formatEntryFee(attraction.entryFee)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="detail-row">
                    <div className="detail-item">
                      <span className="detail-icon">🕐</span>
                      <div className="detail-content">
                        <span className="detail-label">Hours</span>
                        <span className="detail-value">{attraction.openingHours}</span>
                      </div>
                    </div>

                    <div className="detail-item">
                      <span className="detail-icon">🌟</span>
                      <div className="detail-content">
                        <span className="detail-label">Best Time</span>
                        <span className="detail-value">{attraction.bestTimeToVisit}</span>
                      </div>
                    </div>
                  </div>

                  {attraction.accessibility && (
                    <div className="accessibility-info">
                      <span className="detail-icon">♿</span>
                      <div className="detail-content">
                        <span className="detail-label">Accessibility</span>
                        <span className="detail-value">{attraction.accessibility}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="attraction-footer">
                  <div className="coordinates">
                    <span className="coordinates-icon">📍</span>
                    <span className="coordinates-text">
                      {attraction.coordinates.lat.toFixed(4)}°N, {attraction.coordinates.lng.toFixed(4)}°E
                    </span>
                  </div>
                  
                  <button className="directions-btn">
                    <span className="btn-icon">🗺️</span>
                    Get Directions
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Summary */}
      {filteredAttractions.length > 0 && (
        <div className="attractions-summary">
          <p className="summary-text">
            Showing {filteredAttractions.length} of {attractions.length} attractions
            {selectedCategory !== 'all' && ` in ${selectedCategory} category`}
          </p>
        </div>
      )}
    </div>
  );
};

export default AttractionList;