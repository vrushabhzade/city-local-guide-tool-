import React from 'react';
import { SearchResult } from './SearchBar';
import './SearchResults.css';

interface SearchResultsProps {
  results: SearchResult[];
  query: string;
  isLoading?: boolean;
  onResultClick?: (result: SearchResult) => void;
  showCategories?: boolean;
  emptyMessage?: string;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  query,
  isLoading = false,
  onResultClick,
  showCategories = true,
  emptyMessage = "No results found. Try different keywords or check spelling."
}) => {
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

  const getCategoryName = (category: string) => {
    switch (category) {
      case 'city': return 'Cities';
      case 'cultural': return 'Culture';
      case 'food': return 'Food';
      case 'translation': return 'Translation';
      case 'traffic': return 'Traffic';
      default: return 'Other';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'city': return '#3498db';
      case 'cultural': return '#e74c3c';
      case 'food': return '#f39c12';
      case 'translation': return '#9b59b6';
      case 'traffic': return '#27ae60';
      default: return '#95a5a6';
    }
  };

  const groupedResults = showCategories 
    ? results.reduce((groups, result) => {
        const category = result.category;
        if (!groups[category]) {
          groups[category] = [];
        }
        groups[category].push(result);
        return groups;
      }, {} as Record<string, SearchResult[]>)
    : { all: results };

  const handleResultClick = (result: SearchResult) => {
    if (onResultClick) {
      onResultClick(result);
    } else {
      // Default behavior: navigate to URL
      window.location.href = result.url;
    }
  };

  const highlightText = (text: string, query: string) => {
    if (!query.trim()) return text;
    
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="highlight">{part}</mark>
      ) : (
        part
      )
    );
  };

  if (isLoading) {
    return (
      <div className="search-results loading">
        <div className="loading-container">
          <div className="loading-spinner">⏳</div>
          <p>Searching...</p>
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="search-results empty">
        <div className="empty-container">
          <div className="empty-icon">🔍</div>
          <h3>No Results Found</h3>
          <p>{emptyMessage}</p>
          {query && (
            <div className="search-suggestions">
              <p>Try searching for:</p>
              <ul>
                <li>City names (Mumbai, Pune, Nashik)</li>
                <li>Cultural topics (festivals, traditions)</li>
                <li>Food items (vada pav, bhel puri)</li>
                <li>Common phrases for translation</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="search-results">
      <div className="results-header">
        <h2>
          Search Results for "{query}" 
          <span className="results-count">({results.length} found)</span>
        </h2>
      </div>

      <div className="results-container">
        {Object.entries(groupedResults).map(([category, categoryResults]) => (
          <div key={category} className="category-section">
            {showCategories && category !== 'all' && (
              <div className="category-header">
                <span 
                  className="category-icon"
                  style={{ color: getCategoryColor(category) }}
                >
                  {getCategoryIcon(category)}
                </span>
                <h3 className="category-title">
                  {getCategoryName(category)}
                  <span className="category-count">({categoryResults.length})</span>
                </h3>
              </div>
            )}

            <div className="results-list">
              {categoryResults
                .sort((a, b) => b.relevanceScore - a.relevanceScore)
                .map((result) => (
                  <div
                    key={result.id}
                    className="result-item"
                    onClick={() => handleResultClick(result)}
                  >
                    <div className="result-content">
                      <div className="result-header">
                        {!showCategories && (
                          <span 
                            className="result-category-badge"
                            style={{ backgroundColor: getCategoryColor(result.category) }}
                          >
                            {getCategoryIcon(result.category)} {getCategoryName(result.category)}
                          </span>
                        )}
                        <h4 className="result-title">
                          {highlightText(result.title, query)}
                        </h4>
                        <div className="result-relevance">
                          <div 
                            className="relevance-bar"
                            style={{ 
                              width: `${result.relevanceScore * 10}%`,
                              backgroundColor: getCategoryColor(result.category)
                            }}
                          />
                        </div>
                      </div>
                      <p className="result-description">
                        {highlightText(result.description, query)}
                      </p>
                      <div className="result-meta">
                        <span className="result-url">{result.url}</span>
                        <span className="result-score">
                          Relevance: {Math.round(result.relevanceScore * 10)}/10
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchResults;