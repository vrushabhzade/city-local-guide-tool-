import React, { useState, useEffect } from 'react';
import { culturalSymbolsService, CulturalSymbol, RegionalTheme } from '../../services/culturalSymbolsService';
import './CulturalSymbols.css';

interface CulturalSymbolsProps {
  region?: string;
  category?: CulturalSymbol['category'];
  showSearch?: boolean;
  showCategories?: boolean;
  maxSymbols?: number;
  layout?: 'grid' | 'list' | 'compact';
  className?: string;
}

const CulturalSymbols: React.FC<CulturalSymbolsProps> = ({
  region,
  category,
  showSearch = true,
  showCategories = true,
  maxSymbols,
  layout = 'grid',
  className = ''
}) => {
  const [symbols, setSymbols] = useState<CulturalSymbol[]>([]);
  const [filteredSymbols, setFilteredSymbols] = useState<CulturalSymbol[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<CulturalSymbol['category'] | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [regionalTheme, setRegionalTheme] = useState<RegionalTheme | null>(null);

  useEffect(() => {
    loadSymbols();
  }, [region, category]);

  useEffect(() => {
    filterSymbols();
  }, [symbols, selectedCategory, searchQuery]);

  const loadSymbols = () => {
    let loadedSymbols: CulturalSymbol[];

    if (region) {
      loadedSymbols = culturalSymbolsService.getSymbolsByRegion(region);
      const theme = culturalSymbolsService.getRegionalTheme(region);
      setRegionalTheme(theme || null);
    } else if (category) {
      loadedSymbols = culturalSymbolsService.getSymbolsByCategory(category);
    } else {
      loadedSymbols = culturalSymbolsService.getAllSymbols();
    }

    if (maxSymbols) {
      loadedSymbols = loadedSymbols.slice(0, maxSymbols);
    }

    setSymbols(loadedSymbols);
  };

  const filterSymbols = () => {
    let filtered = [...symbols];

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(symbol => symbol.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = culturalSymbolsService.searchSymbols(searchQuery)
        .filter(symbol => symbols.some(s => s.id === symbol.id));
    }

    setFilteredSymbols(filtered);
  };

  const categories: { value: CulturalSymbol['category'] | 'all'; label: string; icon: string }[] = [
    { value: 'all', label: 'All', icon: '🎭' },
    { value: 'religious', label: 'Religious', icon: '🕉️' },
    { value: 'festival', label: 'Festivals', icon: '🎆' },
    { value: 'food', label: 'Food', icon: '🍽️' },
    { value: 'art', label: 'Art', icon: '🎨' },
    { value: 'nature', label: 'Nature', icon: '🌿' },
    { value: 'architecture', label: 'Architecture', icon: '🏛️' },
    { value: 'traditional', label: 'Traditional', icon: '🥁' }
  ];

  const getCategoryColor = (cat: CulturalSymbol['category']): string => {
    const colors = {
      religious: '#FF6B35',
      festival: '#FFD23F',
      food: '#28A745',
      art: '#6F42C1',
      nature: '#20C997',
      architecture: '#8B4513',
      traditional: '#DC3545'
    };
    return colors[cat] || '#6C757D';
  };

  const getSymbolStyle = (symbol: CulturalSymbol) => {
    if (regionalTheme) {
      return {
        borderColor: regionalTheme.primaryColor,
        '--accent-color': regionalTheme.accentColor
      } as React.CSSProperties;
    }
    return {
      borderColor: getCategoryColor(symbol.category),
      '--accent-color': getCategoryColor(symbol.category)
    } as React.CSSProperties;
  };

  return (
    <div className={`cultural-symbols ${layout} ${className}`}>
      {/* Header */}
      <div className="symbols-header">
        <h3 className="symbols-title">
          {region ? `Cultural Symbols of ${region}` : 'Cultural Symbols'}
        </h3>
        
        {regionalTheme && (
          <div className="regional-theme" style={{ background: regionalTheme.primaryColor }}>
            <span className="theme-description">{regionalTheme.description}</span>
          </div>
        )}
      </div>

      {/* Controls */}
      {(showSearch || showCategories) && (
        <div className="symbols-controls">
          {showSearch && (
            <div className="search-section">
              <input
                type="text"
                placeholder="Search symbols..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="symbols-search"
              />
            </div>
          )}

          {showCategories && (
            <div className="category-filters">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`category-btn ${selectedCategory === cat.value ? 'active' : ''}`}
                  style={{
                    backgroundColor: selectedCategory === cat.value ? 
                      (cat.value === 'all' ? '#007bff' : getCategoryColor(cat.value as CulturalSymbol['category'])) : 
                      'transparent'
                  }}
                >
                  <span className="category-icon">{cat.icon}</span>
                  <span className="category-label">{cat.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Symbols Display */}
      <div className="symbols-container">
        {filteredSymbols.length === 0 ? (
          <div className="empty-symbols">
            <span className="empty-icon">🔍</span>
            <h4>No symbols found</h4>
            <p>Try adjusting your search or category filter</p>
          </div>
        ) : (
          <div className={`symbols-${layout}`}>
            {filteredSymbols.map((symbol) => (
              <div
                key={symbol.id}
                className="symbol-card"
                style={getSymbolStyle(symbol)}
              >
                <div className="symbol-header">
                  <div className="symbol-emoji">{symbol.emoji}</div>
                  <div className="symbol-info">
                    <h4 className="symbol-name">{symbol.name}</h4>
                    <span 
                      className="symbol-category"
                      style={{ color: getCategoryColor(symbol.category) }}
                    >
                      {symbol.category}
                    </span>
                  </div>
                </div>

                <p className="symbol-description">{symbol.description}</p>

                <div className="symbol-significance">
                  <strong>Significance:</strong> {symbol.significance}
                </div>

                <div className="symbol-regions">
                  <strong>Regions:</strong>
                  <div className="regions-list">
                    {symbol.regions.map((reg, index) => (
                      <span key={index} className="region-tag">{reg}</span>
                    ))}
                  </div>
                </div>

                <div className="symbol-usage">
                  <strong>Used in:</strong>
                  <div className="usage-tags">
                    {symbol.usage.map((use, index) => (
                      <span key={index} className="usage-tag">{use}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Statistics */}
      <div className="symbols-stats">
        <div className="stat-item">
          <span className="stat-number">{filteredSymbols.length}</span>
          <span className="stat-label">Symbols Shown</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{symbols.length}</span>
          <span className="stat-label">Total Available</span>
        </div>
        {region && (
          <div className="stat-item">
            <span className="stat-number">{region}</span>
            <span className="stat-label">Region</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default CulturalSymbols;