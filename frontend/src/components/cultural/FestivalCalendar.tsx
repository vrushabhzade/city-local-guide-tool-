import React, { useState, useMemo } from 'react';
import { Festival } from '../../types';
import './FestivalCalendar.css';

interface FestivalCalendarProps {
  festivals: Festival[];
  className?: string;
}

const FestivalCalendar: React.FC<FestivalCalendarProps> = ({ festivals, className = '' }) => {
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [expandedFestival, setExpandedFestival] = useState<string | null>(null);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const festivalTypes = useMemo(() => {
    const types = new Set(festivals.map(f => f.dates.type));
    return ['all', ...Array.from(types)];
  }, [festivals]);

  const filteredFestivals = useMemo(() => {
    return festivals.filter(festival => {
      const monthMatch = selectedMonth === 'all' || 
        festival.dates.schedule.toLowerCase().includes(selectedMonth.toLowerCase());
      const typeMatch = selectedType === 'all' || festival.dates.type === selectedType;
      return monthMatch && typeMatch;
    });
  }, [festivals, selectedMonth, selectedType]);

  const toggleExpanded = (festivalId: string) => {
    setExpandedFestival(expandedFestival === festivalId ? null : festivalId);
  };

  const getTypeIcon = (type: string): string => {
    const icons: Record<string, string> = {
      fixed: '📅',
      lunar: '🌙',
      seasonal: '🌸'
    };
    return icons[type] || '🎉';
  };

  const getTypeColor = (type: string): string => {
    const colors: Record<string, string> = {
      fixed: 'type-fixed',
      lunar: 'type-lunar',
      seasonal: 'type-seasonal'
    };
    return colors[type] || 'type-default';
  };

  const getCurrentMonth = (): string => {
    return months[new Date().getMonth()];
  };

  const isUpcoming = (schedule: string): boolean => {
    const currentMonth = getCurrentMonth();
    const currentMonthIndex = months.indexOf(currentMonth);
    
    // Simple check if festival mentions current or upcoming months
    const mentionedMonths = months.filter(month => 
      schedule.toLowerCase().includes(month.toLowerCase())
    );
    
    return mentionedMonths.some(month => {
      const monthIndex = months.indexOf(month);
      return monthIndex >= currentMonthIndex;
    });
  };

  return (
    <div className={`festival-calendar ${className}`}>
      {/* Header */}
      <div className="calendar-header">
        <h1 className="calendar-title">Festival Calendar</h1>
        <p className="calendar-subtitle">
          Discover the vibrant festivals and celebrations throughout the year
        </p>
      </div>

      {/* Filters */}
      <div className="calendar-filters">
        <div className="filter-group">
          <label className="filter-label">Filter by Month</label>
          <select 
            className="filter-select"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            <option value="all">All Months</option>
            {months.map(month => (
              <option key={month} value={month}>{month}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label">Filter by Type</label>
          <select 
            className="filter-select"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            <option value="all">All Types</option>
            {festivalTypes.slice(1).map(type => (
              <option key={type} value={type}>
                {getTypeIcon(type)} {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-summary">
          <span className="results-count">
            {filteredFestivals.length} festival{filteredFestivals.length !== 1 ? 's' : ''} found
          </span>
        </div>
      </div>

      {/* Festival Grid */}
      <div className="festivals-grid">
        {filteredFestivals.length === 0 ? (
          <div className="no-festivals">
            <div className="no-festivals-icon">🔍</div>
            <h3>No festivals found</h3>
            <p>Try adjusting your filters to see more festivals.</p>
          </div>
        ) : (
          filteredFestivals.map(festival => (
            <div key={festival.id} className={`festival-card ${isUpcoming(festival.dates.schedule) ? 'upcoming' : ''}`}>
              {/* Festival Header */}
              <div className="festival-header">
                <div className="festival-title-section">
                  <h3 className="festival-name">{festival.name}</h3>
                  <p className="festival-local-name">{festival.localName}</p>
                </div>
                
                <div className="festival-badges">
                  <span className={`festival-type ${getTypeColor(festival.dates.type)}`}>
                    {getTypeIcon(festival.dates.type)} {festival.dates.type}
                  </span>
                  {isUpcoming(festival.dates.schedule) && (
                    <span className="upcoming-badge">Upcoming</span>
                  )}
                </div>
              </div>

              {/* Festival Dates */}
              <div className="festival-dates">
                <div className="date-info">
                  <span className="date-icon">📅</span>
                  <div className="date-details">
                    <span className="date-schedule">{festival.dates.schedule}</span>
                    <span className="date-duration">Duration: {festival.dates.duration}</span>
                  </div>
                </div>
              </div>

              {/* Festival Content */}
              <div className="festival-content">
                <div className="festival-significance">
                  <h4 className="significance-title">Significance</h4>
                  <p className={`significance-text ${expandedFestival === festival.id ? 'expanded' : ''}`}>
                    {festival.significance}
                  </p>
                  
                  {festival.significance.length > 150 && (
                    <button 
                      className="expand-btn"
                      onClick={() => toggleExpanded(festival.id)}
                    >
                      {expandedFestival === festival.id ? 'Show Less' : 'Read More'}
                    </button>
                  )}
                </div>

                {/* Celebrations */}
                {festival.celebrations.length > 0 && (
                  <div className="festival-celebrations">
                    <h4 className="celebrations-title">🎉 Celebrations</h4>
                    <ul className="celebrations-list">
                      {festival.celebrations.slice(0, 3).map((celebration, index) => (
                        <li key={index} className="celebration-item">{celebration}</li>
                      ))}
                      {festival.celebrations.length > 3 && (
                        <li className="celebration-more">
                          +{festival.celebrations.length - 3} more activities
                        </li>
                      )}
                    </ul>
                  </div>
                )}

                {/* Preparations */}
                {festival.preparations.length > 0 && (
                  <div className="festival-preparations">
                    <h4 className="preparations-title">📋 Preparations</h4>
                    <ul className="preparations-list">
                      {festival.preparations.slice(0, 2).map((preparation, index) => (
                        <li key={index} className="preparation-item">{preparation}</li>
                      ))}
                      {festival.preparations.length > 2 && (
                        <li className="preparation-more">
                          +{festival.preparations.length - 2} more preparations
                        </li>
                      )}
                    </ul>
                  </div>
                )}

                {/* Food Associations */}
                {festival.foodAssociations.length > 0 && (
                  <div className="festival-foods">
                    <h4 className="foods-title">🍛 Traditional Foods</h4>
                    <div className="foods-tags">
                      {festival.foodAssociations.slice(0, 4).map((food, index) => (
                        <span key={index} className="food-tag">{food}</span>
                      ))}
                      {festival.foodAssociations.length > 4 && (
                        <span className="food-more">+{festival.foodAssociations.length - 4} more</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Regional Variations */}
                {festival.regionalVariations.length > 0 && (
                  <div className="festival-variations">
                    <h4 className="variations-title">🗺️ Regional Variations</h4>
                    <div className="variations-tags">
                      {festival.regionalVariations.slice(0, 3).map((variation, index) => (
                        <span key={index} className="variation-tag">{variation}</span>
                      ))}
                      {festival.regionalVariations.length > 3 && (
                        <span className="variation-more">+{festival.regionalVariations.length - 3} more</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Participation Guidelines */}
                {festival.participationGuidelines.length > 0 && (
                  <div className="festival-guidelines">
                    <h4 className="guidelines-title">📝 Participation Guidelines</h4>
                    <ul className="guidelines-list">
                      {festival.participationGuidelines.slice(0, 2).map((guideline, index) => (
                        <li key={index} className="guideline-item">{guideline}</li>
                      ))}
                      {festival.participationGuidelines.length > 2 && (
                        <li className="guideline-more">
                          +{festival.participationGuidelines.length - 2} more guidelines
                        </li>
                      )}
                    </ul>
                  </div>
                )}

                {/* Photography Rules */}
                <div className="festival-photography">
                  <h4 className="photography-title">📸 Photography</h4>
                  <p className="photography-rules">{festival.photographyRules}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Calendar Summary */}
      {filteredFestivals.length > 0 && (
        <div className="calendar-summary">
          <div className="summary-stats">
            <div className="stat-item">
              <span className="stat-number">{filteredFestivals.length}</span>
              <span className="stat-label">Total Festivals</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">
                {filteredFestivals.filter(f => isUpcoming(f.dates.schedule)).length}
              </span>
              <span className="stat-label">Upcoming</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">
                {new Set(filteredFestivals.map(f => f.dates.type)).size}
              </span>
              <span className="stat-label">Types</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FestivalCalendar;