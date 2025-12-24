import React, { useState, useMemo } from 'react';
import { TranslationEntry, PhraseCategory as PhraseCategoryType, FormalityLevel } from '../../types';
import './PhraseCategory.css';

interface PhraseCategoryProps {
  phrases: TranslationEntry[];
  onPhraseSelect?: (phrase: TranslationEntry) => void;
  className?: string;
}

const PhraseCategory: React.FC<PhraseCategoryProps> = ({ 
  phrases, 
  onPhraseSelect,
  className = '' 
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PhraseCategoryType | 'all'>('all');
  const [selectedFormality, setSelectedFormality] = useState<FormalityLevel | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [expandedPhrase, setExpandedPhrase] = useState<string | null>(null);

  const categories: { value: PhraseCategoryType | 'all'; label: string; icon: string; description: string }[] = [
    { value: 'all', label: 'All Categories', icon: '📚', description: 'Browse all available phrases' },
    { value: 'greeting', label: 'Greetings', icon: '👋', description: 'Hello, goodbye, and social greetings' },
    { value: 'market', label: 'Market', icon: '🛒', description: 'Shopping, bargaining, and market interactions' },
    { value: 'food', label: 'Food', icon: '🍛', description: 'Ordering food, restaurant conversations' },
    { value: 'transport', label: 'Transport', icon: '🚗', description: 'Travel, directions, and transportation' },
    { value: 'social', label: 'Social', icon: '👥', description: 'Casual conversations and social interactions' },
    { value: 'emergency', label: 'Emergency', icon: '🚨', description: 'Urgent situations and help requests' },
    { value: 'directions', label: 'Directions', icon: '🗺️', description: 'Finding places and navigation' },
    { value: 'accommodation', label: 'Hotels', icon: '🏨', description: 'Hotel bookings and accommodation' },
    { value: 'shopping', label: 'Shopping', icon: '🛍️', description: 'Retail shopping and purchases' },
    { value: 'cultural', label: 'Cultural', icon: '🎭', description: 'Cultural events and traditions' }
  ];

  const formalityLevels: { value: FormalityLevel | 'all'; label: string; icon: string }[] = [
    { value: 'all', label: 'All Levels', icon: '📋' },
    { value: 'formal', label: 'Formal', icon: '🎩' },
    { value: 'casual', label: 'Casual', icon: '👋' },
    { value: 'friendly', label: 'Friendly', icon: '😊' }
  ];

  const filteredPhrases = useMemo(() => {
    return phrases.filter(phrase => {
      const categoryMatch = selectedCategory === 'all' || phrase.category === selectedCategory;
      const formalityMatch = selectedFormality === 'all' || phrase.formalityLevel === selectedFormality;
      const searchMatch = searchTerm === '' || 
        phrase.englishPhrase.toLowerCase().includes(searchTerm.toLowerCase()) ||
        phrase.marathiTranslation.toLowerCase().includes(searchTerm.toLowerCase()) ||
        phrase.hindiTranslation.toLowerCase().includes(searchTerm.toLowerCase());
      
      return categoryMatch && formalityMatch && searchMatch;
    });
  }, [phrases, selectedCategory, selectedFormality, searchTerm]);

  const groupedPhrases = useMemo(() => {
    if (selectedCategory !== 'all') {
      return { [selectedCategory]: filteredPhrases };
    }
    
    const grouped: Record<string, TranslationEntry[]> = {};
    filteredPhrases.forEach(phrase => {
      if (!grouped[phrase.category]) {
        grouped[phrase.category] = [];
      }
      grouped[phrase.category].push(phrase);
    });
    
    return grouped;
  }, [filteredPhrases, selectedCategory]);

  const toggleExpanded = (phraseId: string) => {
    setExpandedPhrase(expandedPhrase === phraseId ? null : phraseId);
  };

  const handlePhraseClick = (phrase: TranslationEntry) => {
    if (onPhraseSelect) {
      onPhraseSelect(phrase);
    }
  };

  const getCategoryInfo = (category: PhraseCategoryType) => {
    return categories.find(c => c.value === category);
  };

  const getFormalityColor = (formality: FormalityLevel): string => {
    const colors: Record<FormalityLevel, string> = {
      formal: 'formality-formal',
      casual: 'formality-casual',
      friendly: 'formality-friendly'
    };
    return colors[formality] || 'formality-default';
  };

  const getSensitivityColor = (sensitivity: string): string => {
    const colors: Record<string, string> = {
      low: 'sensitivity-low',
      medium: 'sensitivity-medium',
      high: 'sensitivity-high'
    };
    return colors[sensitivity] || 'sensitivity-default';
  };

  return (
    <div className={`phrase-category ${className}`}>
      {/* Header */}
      <div className="phrase-header">
        <h1 className="phrase-title">Phrase Browser</h1>
        <p className="phrase-subtitle">
          Explore common phrases organized by category and formality level
        </p>
      </div>

      {/* Controls */}
      <div className="phrase-controls">
        <div className="search-section">
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search phrases in any language..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button 
                className="clear-search"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="filters-section">
          <div className="filter-group">
            <label className="filter-label">Category</label>
            <select 
              className="filter-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as PhraseCategoryType | 'all')}
            >
              {categories.map(category => (
                <option key={category.value} value={category.value}>
                  {category.icon} {category.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label">Formality</label>
            <select 
              className="filter-select"
              value={selectedFormality}
              onChange={(e) => setSelectedFormality(e.target.value as FormalityLevel | 'all')}
            >
              {formalityLevels.map(level => (
                <option key={level.value} value={level.value}>
                  {level.icon} {level.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="results-summary">
          <span className="results-count">
            {filteredPhrases.length} phrase{filteredPhrases.length !== 1 ? 's' : ''} found
          </span>
        </div>
      </div>

      {/* Category Grid (when showing all categories) */}
      {selectedCategory === 'all' && searchTerm === '' && (
        <div className="category-grid">
          {categories.slice(1).map(category => {
            const categoryPhrases = phrases.filter(p => p.category === category.value);
            return (
              <div 
                key={category.value} 
                className="category-card"
                onClick={() => setSelectedCategory(category.value as PhraseCategoryType)}
              >
                <div className="category-icon">{category.icon}</div>
                <h3 className="category-name">{category.label}</h3>
                <p className="category-description">{category.description}</p>
                <div className="category-count">
                  {categoryPhrases.length} phrase{categoryPhrases.length !== 1 ? 's' : ''}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Phrases Content */}
      {(selectedCategory !== 'all' || searchTerm !== '') && (
        <div className="phrases-content">
          {Object.keys(groupedPhrases).length === 0 ? (
            <div className="no-phrases">
              <div className="no-phrases-icon">🔍</div>
              <h3>No phrases found</h3>
              <p>Try adjusting your search terms or filters to see more phrases.</p>
            </div>
          ) : (
            Object.entries(groupedPhrases).map(([category, categoryPhrases]) => (
              <div key={category} className="category-section">
                <div className="category-section-header">
                  <h2 className="category-section-title">
                    <span className="category-section-icon">
                      {getCategoryInfo(category as PhraseCategoryType)?.icon}
                    </span>
                    {getCategoryInfo(category as PhraseCategoryType)?.label}
                  </h2>
                  <span className="category-section-count">
                    {categoryPhrases.length} phrases
                  </span>
                </div>

                <div className="phrases-grid">
                  {categoryPhrases.map(phrase => (
                    <div 
                      key={phrase._id} 
                      className="phrase-card"
                      onClick={() => handlePhraseClick(phrase)}
                    >
                      <div className="phrase-card-header">
                        <div className="phrase-badges">
                          <span className={`formality-badge ${getFormalityColor(phrase.formalityLevel)}`}>
                            {formalityLevels.find(f => f.value === phrase.formalityLevel)?.icon} 
                            {phrase.formalityLevel}
                          </span>
                          <span className={`sensitivity-badge ${getSensitivityColor(phrase.culturalSensitivity)}`}>
                            {phrase.culturalSensitivity} sensitivity
                          </span>
                        </div>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpanded(phrase._id || '');
                          }}
                          className="expand-button"
                        >
                          {expandedPhrase === phrase._id ? '−' : '+'}
                        </button>
                      </div>

                      <div className="phrase-content">
                        <div className="phrase-english">
                          <span className="language-label">🇺🇸 English</span>
                          <span className="phrase-text">{phrase.englishPhrase}</span>
                        </div>

                        <div className="phrase-marathi">
                          <span className="language-label">🇮🇳 Marathi</span>
                          <span className="phrase-text">{phrase.marathiTranslation}</span>
                          <span className="pronunciation">({phrase.pronunciation.marathi})</span>
                        </div>

                        <div className="phrase-hindi">
                          <span className="language-label">🇮🇳 Hindi</span>
                          <span className="phrase-text">{phrase.hindiTranslation}</span>
                          <span className="pronunciation">({phrase.pronunciation.hindi})</span>
                        </div>

                        {expandedPhrase === phrase._id && (
                          <div className="phrase-details">
                            <div className="phrase-context">
                              <h4 className="detail-title">Context</h4>
                              <p className="detail-text">{phrase.context}</p>
                            </div>

                            {phrase.regionalVariations.length > 0 && (
                              <div className="phrase-variations">
                                <h4 className="detail-title">Regional Variations</h4>
                                <div className="variations-list">
                                  {phrase.regionalVariations.map((variation, index) => (
                                    <div key={index} className="variation-item">
                                      <span className="variation-region">{variation.region}:</span>
                                      <span className="variation-text">{variation.variation}</span>
                                      <span className="variation-pronunciation">({variation.pronunciation})</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {phrase.tags.length > 0 && (
                              <div className="phrase-tags">
                                <h4 className="detail-title">Tags</h4>
                                <div className="tags-list">
                                  {phrase.tags.map((tag, index) => (
                                    <span key={index} className="tag-item">{tag}</span>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="phrase-usage">
                              <h4 className="detail-title">Usage Frequency</h4>
                              <div className="usage-bar">
                                <div 
                                  className="usage-fill"
                                  style={{ width: `${(phrase.usageFrequency / 10) * 100}%` }}
                                ></div>
                              </div>
                              <span className="usage-text">
                                {phrase.usageFrequency}/10 - {
                                  phrase.usageFrequency >= 8 ? 'Very Common' :
                                  phrase.usageFrequency >= 6 ? 'Common' :
                                  phrase.usageFrequency >= 4 ? 'Moderate' :
                                  phrase.usageFrequency >= 2 ? 'Uncommon' : 'Rare'
                                }
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="phrase-footer">
                        <button className="use-phrase-btn">
                          Use This Phrase
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Quick Stats */}
      {filteredPhrases.length > 0 && (
        <div className="phrase-stats">
          <h3 className="stats-title">Quick Stats</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-number">{filteredPhrases.length}</span>
              <span className="stat-label">Total Phrases</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">
                {new Set(filteredPhrases.map(p => p.category)).size}
              </span>
              <span className="stat-label">Categories</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">
                {filteredPhrases.filter(p => p.culturalSensitivity === 'high').length}
              </span>
              <span className="stat-label">High Sensitivity</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">
                {filteredPhrases.filter(p => p.regionalVariations.length > 0).length}
              </span>
              <span className="stat-label">With Variations</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhraseCategory;