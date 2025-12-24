import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import SearchBar, { SearchSuggestion, SearchResult } from './SearchBar';
import SearchResults from './SearchResults';
import FilterPanel from './FilterPanel';
import { searchService, SearchFilters } from '../../services/searchService';
import './SearchPage.css';

interface SearchPageProps {
  initialQuery?: string;
  initialCategory?: 'all' | 'city' | 'cultural' | 'food' | 'translation' | 'traffic';
  showFilters?: boolean;
  placeholder?: string;
  title?: string;
  description?: string;
}

const SearchPage: React.FC<SearchPageProps> = ({
  initialQuery = '',
  initialCategory = 'all',
  showFilters = true,
  placeholder,
  title = "Search Maharashtra Guide",
  description = "Find information about cities, culture, food, translations, and travel guidance"
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [query, setQuery] = useState(initialQuery || searchParams.get('q') || '');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [filters, setFilters] = useState<SearchFilters>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [activeCategory, setActiveCategory] = useState<typeof initialCategory>(initialCategory);
  const [popularSearches, setPopularSearches] = useState<string[]>([]);

  // Load popular searches on mount
  useEffect(() => {
    const loadPopularSearches = async () => {
      try {
        const popular = await searchService.getPopularSearches();
        setPopularSearches(popular);
      } catch (error) {
        console.error('Error loading popular searches:', error);
      }
    };
    
    loadPopularSearches();
  }, []);

  // Load suggestions when query changes
  useEffect(() => {
    const loadSuggestions = async () => {
      if (query.trim().length < 2) {
        setSuggestions([]);
        return;
      }

      setIsLoadingSuggestions(true);
      try {
        const newSuggestions = await searchService.getSuggestions(query);
        setSuggestions(newSuggestions);
      } catch (error) {
        console.error('Error loading suggestions:', error);
        setSuggestions([]);
      } finally {
        setIsLoadingSuggestions(false);
      }
    };

    const debounceTimer = setTimeout(loadSuggestions, 300);
    return () => clearTimeout(debounceTimer);
  }, [query]);

  // Perform search when query or filters change
  const performSearch = useCallback(async (searchQuery: string, searchFilters: SearchFilters = {}) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      // Apply category filter if not 'all'
      const categoryFilters = activeCategory !== 'all' 
        ? { ...searchFilters, categories: [activeCategory] }
        : searchFilters;

      const searchResults = await searchService.search(searchQuery, categoryFilters);
      setResults(searchResults);

      // Update URL params
      const newParams = new URLSearchParams();
      newParams.set('q', searchQuery);
      if (activeCategory !== 'all') {
        newParams.set('category', activeCategory);
      }
      setSearchParams(newParams);
    } catch (error) {
      console.error('Error performing search:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [activeCategory, setSearchParams]);

  // Handle search submission
  const handleSearch = (searchQuery: string) => {
    setQuery(searchQuery);
    performSearch(searchQuery, filters);
  };

  // Handle suggestion selection
  const handleSuggestionSelect = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.text);
    setActiveCategory(suggestion.category);
    performSearch(suggestion.text, filters);
  };

  // Handle filter changes
  const handleFiltersChange = (newFilters: SearchFilters) => {
    setFilters(newFilters);
  };

  // Handle filter application
  const handleApplyFilters = () => {
    if (query.trim()) {
      performSearch(query, filters);
    }
    setShowFilterPanel(false);
  };

  // Handle filter clearing
  const handleClearFilters = () => {
    setFilters({});
    if (query.trim()) {
      performSearch(query, {});
    }
  };

  // Handle category change
  const handleCategoryChange = (category: typeof activeCategory) => {
    setActiveCategory(category);
    if (query.trim()) {
      const categoryFilters = category !== 'all' 
        ? { ...filters, categories: [category] }
        : filters;
      performSearch(query, categoryFilters);
    }
  };

  // Handle result click
  const handleResultClick = (result: SearchResult) => {
    // Navigate to the result URL
    navigate(result.url);
  };

  // Handle popular search click
  const handlePopularSearchClick = (popularQuery: string) => {
    setQuery(popularQuery);
    performSearch(popularQuery, filters);
  };

  const hasQuery = query.trim().length > 0;

  return (
    <div className="search-page">
      <div className="search-page-header">
        <div className="search-page-title">
          <h1>{title}</h1>
          <p>{description}</p>
        </div>

        <div className="search-controls">
          <SearchBar
            placeholder={placeholder}
            onSearch={handleSearch}
            onSuggestionSelect={handleSuggestionSelect}
            suggestions={suggestions}
            isLoading={isLoadingSuggestions}
            autoFocus={!hasQuery}
          />

          <div className="category-tabs">
            {[
              { value: 'all', label: 'All', icon: '🔍' },
              { value: 'city', label: 'Cities', icon: '🏙️' },
              { value: 'cultural', label: 'Culture', icon: '🎭' },
              { value: 'food', label: 'Food', icon: '🍛' },
              { value: 'translation', label: 'Translation', icon: '🗣️' },
              { value: 'traffic', label: 'Traffic', icon: '🚗' }
            ].map(category => (
              <button
                key={category.value}
                className={`category-tab ${activeCategory === category.value ? 'active' : ''}`}
                onClick={() => handleCategoryChange(category.value as typeof activeCategory)}
              >
                <span className="category-icon">{category.icon}</span>
                <span className="category-label">{category.label}</span>
              </button>
            ))}
          </div>

          {showFilters && (
            <div className="filter-controls">
              <button
                className={`filter-toggle-btn ${showFilterPanel ? 'active' : ''}`}
                onClick={() => setShowFilterPanel(!showFilterPanel)}
              >
                <span className="filter-icon">⚙️</span>
                Filters
                {Object.keys(filters).length > 0 && (
                  <span className="filter-count">{Object.keys(filters).length}</span>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="search-page-content">
        {showFilters && (
          <div className="search-sidebar">
            <FilterPanel
              filters={filters}
              onFiltersChange={handleFiltersChange}
              onApplyFilters={handleApplyFilters}
              onClearFilters={handleClearFilters}
              isVisible={showFilterPanel}
              onToggle={() => setShowFilterPanel(!showFilterPanel)}
              activeCategory={activeCategory}
            />
          </div>
        )}

        <div className="search-main">
          {!hasQuery && popularSearches.length > 0 && (
            <div className="popular-searches">
              <h3>Popular Searches</h3>
              <div className="popular-search-tags">
                {popularSearches.map(popularQuery => (
                  <button
                    key={popularQuery}
                    className="popular-search-tag"
                    onClick={() => handlePopularSearchClick(popularQuery)}
                  >
                    {popularQuery}
                  </button>
                ))}
              </div>
            </div>
          )}

          {hasQuery && (
            <SearchResults
              results={results}
              query={query}
              isLoading={isLoading}
              onResultClick={handleResultClick}
              showCategories={activeCategory === 'all'}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchPage;