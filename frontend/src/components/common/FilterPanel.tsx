import React, { useState } from 'react';
import { SearchFilters } from '../../services/searchService';
import { CityTier } from '../../types';
import './FilterPanel.css';

interface FilterPanelProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  onApplyFilters: () => void;
  onClearFilters: () => void;
  isVisible: boolean;
  onToggle: () => void;
  activeCategory?: 'all' | 'city' | 'cultural' | 'food' | 'translation' | 'traffic';
}

const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onFiltersChange,
  onApplyFilters,
  onClearFilters,
  isVisible,
  onToggle,
  activeCategory = 'all'
}) => {
  const [localFilters, setLocalFilters] = useState<SearchFilters>(filters);

  const updateFilter = <K extends keyof SearchFilters>(
    key: K,
    value: SearchFilters[K]
  ) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const toggleArrayFilter = <T extends string | number>(
    key: keyof SearchFilters,
    value: T,
    currentArray: T[] = []
  ) => {
    const newArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value];
    
    updateFilter(key, newArray.length > 0 ? newArray as any : undefined);
  };

  const handleApply = () => {
    onApplyFilters();
  };

  const handleClear = () => {
    setLocalFilters({});
    onClearFilters();
  };

  const hasActiveFilters = Object.keys(localFilters).some(key => {
    const value = localFilters[key as keyof SearchFilters];
    return Array.isArray(value) ? value.length > 0 : value !== undefined;
  });

  return (
    <div className={`filter-panel ${isVisible ? 'visible' : 'hidden'}`}>
      <div className="filter-header">
        <h3>Filters</h3>
        <button 
          className="filter-toggle"
          onClick={onToggle}
          aria-label={isVisible ? 'Hide filters' : 'Show filters'}
        >
          {isVisible ? '✕' : '⚙️'}
        </button>
      </div>

      {isVisible && (
        <div className="filter-content">
          {/* Category Selection */}
          {activeCategory === 'all' && (
            <div className="filter-section">
              <h4>Categories</h4>
              <div className="filter-options">
                {[
                  { value: 'city', label: 'Cities', icon: '🏙️' },
                  { value: 'cultural', label: 'Culture', icon: '🎭' },
                  { value: 'food', label: 'Food', icon: '🍛' },
                  { value: 'translation', label: 'Translation', icon: '🗣️' },
                  { value: 'traffic', label: 'Traffic', icon: '🚗' }
                ].map(category => (
                  <label key={category.value} className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={localFilters.categories?.includes(category.value as any) || false}
                      onChange={() => toggleArrayFilter(
                        'categories',
                        category.value as any,
                        localFilters.categories
                      )}
                    />
                    <span className="checkbox-label">
                      <span className="category-icon">{category.icon}</span>
                      {category.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* City Filters */}
          {(activeCategory === 'all' || activeCategory === 'city') && (
            <div className="filter-section">
              <h4>City Tier</h4>
              <div className="filter-options">
                {[
                  { value: 1, label: 'Tier 1 (Major metros)', description: 'Mumbai, Pune' },
                  { value: 2, label: 'Tier 2 (Important cities)', description: 'Nashik, Aurangabad' },
                  { value: 3, label: 'Tier 3 (Smaller cities)', description: 'Kolhapur, Sangli' }
                ].map(tier => (
                  <label key={tier.value} className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={localFilters.cityTier?.includes(tier.value as CityTier) || false}
                      onChange={() => toggleArrayFilter(
                        'cityTier',
                        tier.value,
                        localFilters.cityTier
                      )}
                    />
                    <span className="checkbox-label">
                      <span className="tier-label">{tier.label}</span>
                      <span className="tier-description">{tier.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Cultural Filters */}
          {(activeCategory === 'all' || activeCategory === 'cultural') && (
            <div className="filter-section">
              <h4>Cultural Content Type</h4>
              <div className="filter-options">
                {[
                  { value: 'tradition', label: 'Traditions', icon: '🏛️' },
                  { value: 'festival', label: 'Festivals', icon: '🎉' },
                  { value: 'etiquette', label: 'Etiquette', icon: '🤝' },
                  { value: 'religious', label: 'Religious', icon: '🕉️' }
                ].map(type => (
                  <label key={type.value} className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={localFilters.culturalType?.includes(type.value as any) || false}
                      onChange={() => toggleArrayFilter(
                        'culturalType',
                        type.value as any,
                        localFilters.culturalType
                      )}
                    />
                    <span className="checkbox-label">
                      <span className="category-icon">{type.icon}</span>
                      {type.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Food Filters */}
          {(activeCategory === 'all' || activeCategory === 'food') && (
            <>
              <div className="filter-section">
                <h4>Food Category</h4>
                <div className="filter-options">
                  {[
                    { value: 'breakfast', label: 'Breakfast', icon: '🌅' },
                    { value: 'snack', label: 'Snacks', icon: '🥨' },
                    { value: 'lunch', label: 'Lunch', icon: '🍽️' },
                    { value: 'dinner', label: 'Dinner', icon: '🌙' },
                    { value: 'dessert', label: 'Desserts', icon: '🍰' },
                    { value: 'beverage', label: 'Beverages', icon: '🥤' },
                    { value: 'festival', label: 'Festival Foods', icon: '🎊' },
                    { value: 'regional', label: 'Regional Specialties', icon: '🗺️' }
                  ].map(category => (
                    <label key={category.value} className="filter-checkbox">
                      <input
                        type="checkbox"
                        checked={localFilters.foodCategory?.includes(category.value as any) || false}
                        onChange={() => toggleArrayFilter(
                          'foodCategory',
                          category.value as any,
                          localFilters.foodCategory
                        )}
                      />
                      <span className="checkbox-label">
                        <span className="category-icon">{category.icon}</span>
                        {category.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="filter-section">
                <h4>Dietary Preferences</h4>
                <div className="filter-options">
                  {[
                    { value: 'vegetarian', label: 'Vegetarian', icon: '🥬' },
                    { value: 'vegan', label: 'Vegan', icon: '🌱' },
                    { value: 'non-vegetarian', label: 'Non-Vegetarian', icon: '🍖' },
                    { value: 'jain', label: 'Jain', icon: '🕉️' },
                    { value: 'gluten-free', label: 'Gluten-Free', icon: '🌾' }
                  ].map(diet => (
                    <label key={diet.value} className="filter-checkbox">
                      <input
                        type="checkbox"
                        checked={localFilters.dietaryType?.includes(diet.value as any) || false}
                        onChange={() => toggleArrayFilter(
                          'dietaryType',
                          diet.value as any,
                          localFilters.dietaryType
                        )}
                      />
                      <span className="checkbox-label">
                        <span className="category-icon">{diet.icon}</span>
                        {diet.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="filter-section">
                <h4>Meal Time</h4>
                <div className="filter-options">
                  {[
                    { value: 'morning', label: 'Morning', icon: '🌅' },
                    { value: 'afternoon', label: 'Afternoon', icon: '☀️' },
                    { value: 'evening', label: 'Evening', icon: '🌆' },
                    { value: 'night', label: 'Night', icon: '🌙' },
                    { value: 'anytime', label: 'Anytime', icon: '⏰' }
                  ].map(time => (
                    <label key={time.value} className="filter-checkbox">
                      <input
                        type="checkbox"
                        checked={localFilters.mealTime?.includes(time.value as any) || false}
                        onChange={() => toggleArrayFilter(
                          'mealTime',
                          time.value as any,
                          localFilters.mealTime
                        )}
                      />
                      <span className="checkbox-label">
                        <span className="category-icon">{time.icon}</span>
                        {time.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="filter-section">
                <h4>Spice Level</h4>
                <div className="filter-options">
                  {[
                    { value: 'mild', label: 'Mild', icon: '🟢' },
                    { value: 'medium', label: 'Medium', icon: '🟡' },
                    { value: 'spicy', label: 'Spicy', icon: '🟠' },
                    { value: 'very-spicy', label: 'Very Spicy', icon: '🔴' }
                  ].map(spice => (
                    <label key={spice.value} className="filter-checkbox">
                      <input
                        type="checkbox"
                        checked={localFilters.spiceLevel?.includes(spice.value as any) || false}
                        onChange={() => toggleArrayFilter(
                          'spiceLevel',
                          spice.value as any,
                          localFilters.spiceLevel
                        )}
                      />
                      <span className="checkbox-label">
                        <span className="category-icon">{spice.icon}</span>
                        {spice.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="filter-section">
                <h4>Price Range (₹)</h4>
                <div className="price-range">
                  <div className="price-inputs">
                    <input
                      type="number"
                      placeholder="Min"
                      value={localFilters.priceRange?.min || ''}
                      onChange={(e) => updateFilter('priceRange', {
                        min: parseInt(e.target.value) || 0,
                        max: localFilters.priceRange?.max || 1000
                      })}
                      className="price-input"
                    />
                    <span className="price-separator">to</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={localFilters.priceRange?.max || ''}
                      onChange={(e) => updateFilter('priceRange', {
                        min: localFilters.priceRange?.min || 0,
                        max: parseInt(e.target.value) || 1000
                      })}
                      className="price-input"
                    />
                  </div>
                  <div className="price-presets">
                    {[
                      { label: 'Budget (₹10-50)', min: 10, max: 50 },
                      { label: 'Moderate (₹50-150)', min: 50, max: 150 },
                      { label: 'Premium (₹150+)', min: 150, max: 1000 }
                    ].map(preset => (
                      <button
                        key={preset.label}
                        className="price-preset"
                        onClick={() => updateFilter('priceRange', {
                          min: preset.min,
                          max: preset.max
                        })}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Location Filter */}
          <div className="filter-section">
            <h4>Location</h4>
            <input
              type="text"
              placeholder="Enter city or area..."
              value={localFilters.location || ''}
              onChange={(e) => updateFilter('location', e.target.value || undefined)}
              className="location-input"
            />
          </div>

          {/* Action Buttons */}
          <div className="filter-actions">
            <button 
              className="apply-filters"
              onClick={handleApply}
              disabled={!hasActiveFilters}
            >
              Apply Filters
            </button>
            <button 
              className="clear-filters"
              onClick={handleClear}
              disabled={!hasActiveFilters}
            >
              Clear All
            </button>
          </div>

          {hasActiveFilters && (
            <div className="active-filters-count">
              {Object.keys(localFilters).length} filter(s) active
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FilterPanel;