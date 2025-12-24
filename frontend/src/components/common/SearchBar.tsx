import React, { useState, useEffect, useRef } from 'react';
import './SearchBar.css';

export interface SearchSuggestion {
  id: string;
  text: string;
  category: 'city' | 'cultural' | 'food' | 'translation' | 'traffic';
  description?: string;
}

export interface SearchResult {
  id: string;
  title: string;
  category: 'city' | 'cultural' | 'food' | 'translation' | 'traffic';
  description: string;
  url: string;
  relevanceScore: number;
}

interface SearchBarProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  onSuggestionSelect?: (suggestion: SearchSuggestion) => void;
  suggestions?: SearchSuggestion[];
  isLoading?: boolean;
  className?: string;
  showCategories?: boolean;
  autoFocus?: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = "Search cities, culture, food, translations...",
  onSearch,
  onSuggestionSelect,
  suggestions = [],
  isLoading = false,
  className = '',
  showCategories = true,
  autoFocus = false
}) => {
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setSelectedIndex(-1);
    
    if (value.trim().length > 0) {
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.text);
    setShowSuggestions(false);
    if (onSuggestionSelect) {
      onSuggestionSelect(suggestion);
    } else {
      onSearch(suggestion.text);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSuggestionClick(suggestions[selectedIndex]);
        } else {
          handleSubmit(e);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'city': return '🏙️';
      case 'cultural': return '🎭';
      case 'food': return '🍛';
      case 'translation': return '🗣️';
      case 'traffic': return '🚗';
      default: return '🔍';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'city': return 'var(--city-color, #3498db)';
      case 'cultural': return 'var(--cultural-color, #e74c3c)';
      case 'food': return 'var(--food-color, #f39c12)';
      case 'translation': return 'var(--translation-color, #9b59b6)';
      case 'traffic': return 'var(--traffic-color, #27ae60)';
      default: return 'var(--default-color, #95a5a6)';
    }
  };

  return (
    <div className={`search-bar ${className}`}>
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-input-container">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => query.trim().length > 0 && setShowSuggestions(true)}
            onBlur={() => {
              // Delay hiding suggestions to allow click events
              setTimeout(() => setShowSuggestions(false), 200);
            }}
            placeholder={placeholder}
            className="search-input"
            disabled={isLoading}
            aria-label="Search cities, culture, food, and translations"
          />
          <button 
            type="submit" 
            className="search-button"
            disabled={isLoading || !query.trim()}
            aria-label="Search"
          >
            {isLoading ? (
              <span className="loading-spinner">⏳</span>
            ) : (
              <span className="search-icon">🔍</span>
            )}
          </button>
        </div>
      </form>

      {showSuggestions && suggestions.length > 0 && (
        <div ref={suggestionsRef} className="suggestions-container">
          <div className="suggestions-list">
            {suggestions.map((suggestion, index) => (
              <div
                key={suggestion.id}
                className={`suggestion-item ${
                  index === selectedIndex ? 'selected' : ''
                }`}
                onClick={() => handleSuggestionClick(suggestion)}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <div className="suggestion-content">
                  {showCategories && (
                    <span 
                      className="suggestion-category"
                      style={{ color: getCategoryColor(suggestion.category) }}
                    >
                      {getCategoryIcon(suggestion.category)}
                    </span>
                  )}
                  <div className="suggestion-text">
                    <span className="suggestion-title">{suggestion.text}</span>
                    {suggestion.description && (
                      <span className="suggestion-description">
                        {suggestion.description}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;