import React, { useState } from 'react';
import { StreetFood } from '../../types';
import VendorMap from './VendorMap';
import './FoodDetails.css';

interface FoodDetailsProps {
  food: StreetFood;
  onClose?: () => void;
  className?: string;
}

const FoodDetails: React.FC<FoodDetailsProps> = ({ food, onClose, className = '' }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'ingredients' | 'vendors' | 'culture'>('overview');
  const [expandedVendor, setExpandedVendor] = useState<string | null>(null);

  const formatPrice = (priceRange: { min: number; max: number; currency: string }): string => {
    if (priceRange.min === priceRange.max) {
      return `₹${priceRange.min}`;
    }
    return `₹${priceRange.min} - ₹${priceRange.max}`;
  };

  const getDietaryIcon = (type: string): string => {
    const icons: Record<string, string> = {
      vegetarian: '🟢',
      vegan: '🌱',
      'non-vegetarian': '🔴',
      jain: '🟡',
      'gluten-free': '🌾'
    };
    return icons[type] || '🍽️';
  };

  const getSpiceLevelColor = (level: string): string => {
    const colors: Record<string, string> = {
      mild: 'spice-mild',
      medium: 'spice-medium',
      spicy: 'spice-spicy',
      'very-spicy': 'spice-very-spicy'
    };
    return colors[level] || 'spice-default';
  };

  const getSpiceLevelIcon = (level: string): string => {
    const icons: Record<string, string> = {
      mild: '🌶️',
      medium: '🌶️🌶️',
      spicy: '🌶️🌶️🌶️',
      'very-spicy': '🌶️🌶️🌶️🌶️'
    };
    return icons[level] || '🌶️';
  };

  const toggleVendorExpanded = (vendorId: string) => {
    setExpandedVendor(expandedVendor === vendorId ? null : vendorId);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📋' },
    { id: 'ingredients', label: 'Ingredients', icon: '🥘' },
    { id: 'vendors', label: 'Vendors', icon: '📍' },
    { id: 'culture', label: 'Culture', icon: '🎭' }
  ] as const;

  return (
    <div className={`food-details ${className}`}>
      {/* Header */}
      <div className="details-header">
        <div className="header-content">
          <div className="food-title-section">
            <h1 className="food-title">{food.name}</h1>
            <div className="food-local-info">
              <span className="local-name">{food.localName}</span>
              <span className="pronunciation">({food.pronunciation})</span>
            </div>
          </div>
          
          <div className="header-actions">
            <button className="action-btn favorite-btn">
              <span className="btn-icon">❤️</span>
              <span className="btn-label">Favorite</span>
            </button>
            <button className="action-btn share-btn">
              <span className="btn-icon">📤</span>
              <span className="btn-label">Share</span>
            </button>
            {onClose && (
              <button onClick={onClose} className="close-btn">
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="food-meta-info">
          <div className="meta-badges">
            {food.dietaryInfo.type.map((type, index) => (
              <span key={index} className="dietary-badge">
                {getDietaryIcon(type)} {type.replace('-', ' ')}
              </span>
            ))}
            <span className={`spice-badge ${getSpiceLevelColor(food.dietaryInfo.spiceLevel)}`}>
              {getSpiceLevelIcon(food.dietaryInfo.spiceLevel)} {food.dietaryInfo.spiceLevel.replace('-', ' ')}
            </span>
          </div>
          
          <div className="popularity-info">
            <span className="popularity-label">Popularity:</span>
            <span className="popularity-rating">⭐ {food.popularityRating}/10</span>
            <span className="difficulty-info">({food.difficultyToFind.replace('-', ' ')} to find)</span>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="tab-navigation">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="overview-content">
            <div className="overview-grid">
              {/* Basic Information */}
              <div className="info-section">
                <h3 className="section-title">Basic Information</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="info-label">Price Range:</span>
                    <span className="info-value">{formatPrice(food.costRange)} per {food.costRange.portionSize}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Value Rating:</span>
                    <span className="info-value">⭐ {food.costRange.valueRating}/5</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Serving Style:</span>
                    <span className="info-value">{food.servingStyle}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Availability:</span>
                    <span className="info-value">{food.seasonality.availability}</span>
                  </div>
                </div>
              </div>

              {/* Nutritional Information */}
              <div className="info-section">
                <h3 className="section-title">Nutritional Information</h3>
                <div className="nutrition-grid">
                  {food.nutritionalInfo.calories && (
                    <div className="nutrition-item">
                      <span className="nutrition-label">Calories:</span>
                      <span className="nutrition-value">{food.nutritionalInfo.calories}</span>
                    </div>
                  )}
                  {food.nutritionalInfo.protein && (
                    <div className="nutrition-item">
                      <span className="nutrition-label">Protein:</span>
                      <span className="nutrition-value">{food.nutritionalInfo.protein}g</span>
                    </div>
                  )}
                  {food.nutritionalInfo.carbs && (
                    <div className="nutrition-item">
                      <span className="nutrition-label">Carbs:</span>
                      <span className="nutrition-value">{food.nutritionalInfo.carbs}g</span>
                    </div>
                  )}
                  {food.nutritionalInfo.fat && (
                    <div className="nutrition-item">
                      <span className="nutrition-label">Fat:</span>
                      <span className="nutrition-value">{food.nutritionalInfo.fat}g</span>
                    </div>
                  )}
                </div>
                
                {food.nutritionalInfo.healthBenefits.length > 0 && (
                  <div className="health-benefits">
                    <h4 className="benefits-title">Health Benefits</h4>
                    <ul className="benefits-list">
                      {food.nutritionalInfo.healthBenefits.map((benefit, index) => (
                        <li key={index} className="benefit-item">{benefit}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Eating Etiquette */}
              <div className="info-section">
                <h3 className="section-title">Eating Etiquette</h3>
                <ul className="etiquette-list">
                  {food.eatingEtiquette.map((rule, index) => (
                    <li key={index} className="etiquette-item">
                      <span className="etiquette-icon">🍽️</span>
                      <span className="etiquette-text">{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Accompaniments */}
              {food.accompaniments.length > 0 && (
                <div className="info-section">
                  <h3 className="section-title">Usually Served With</h3>
                  <div className="accompaniments-grid">
                    {food.accompaniments.map((accompaniment, index) => (
                      <span key={index} className="accompaniment-tag">
                        {accompaniment}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Regional Variations */}
              {food.regionalVariations.length > 0 && (
                <div className="info-section full-width">
                  <h3 className="section-title">Regional Variations</h3>
                  <div className="variations-grid">
                    {food.regionalVariations.map((variation, index) => (
                      <div key={index} className="variation-card">
                        <h4 className="variation-region">{variation.region}</h4>
                        <p className="variation-name">{variation.variation}</p>
                        <p className="variation-differences">{variation.differences}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Ingredients Tab */}
        {activeTab === 'ingredients' && (
          <div className="ingredients-content">
            <div className="ingredients-header">
              <h3 className="ingredients-title">Ingredients & Preparation</h3>
              <p className="preparation-method">{food.preparation}</p>
            </div>

            <div className="ingredients-grid">
              {food.ingredients.map((ingredient, index) => (
                <div key={index} className="ingredient-card">
                  <div className="ingredient-header">
                    <h4 className="ingredient-name">{ingredient.name}</h4>
                    <span className="ingredient-local-name">{ingredient.localName}</span>
                  </div>
                  
                  {ingredient.quantity && (
                    <div className="ingredient-quantity">
                      <span className="quantity-label">Quantity:</span>
                      <span className="quantity-value">{ingredient.quantity}</span>
                    </div>
                  )}
                  
                  {ingredient.nutritionalValue && (
                    <div className="ingredient-nutrition">
                      <span className="nutrition-label">Nutrition:</span>
                      <span className="nutrition-value">{ingredient.nutritionalValue}</span>
                    </div>
                  )}
                  
                  {ingredient.allergens.length > 0 && (
                    <div className="ingredient-allergens">
                      <span className="allergens-label">Allergens:</span>
                      <div className="allergens-list">
                        {ingredient.allergens.map((allergen, idx) => (
                          <span key={idx} className="allergen-tag">{allergen}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Dietary Information */}
            <div className="dietary-section">
              <h3 className="dietary-title">Dietary Information</h3>
              <div className="dietary-grid">
                <div className="dietary-types">
                  <h4 className="dietary-subtitle">Suitable For</h4>
                  <div className="dietary-tags">
                    {food.dietaryInfo.type.map((type, index) => (
                      <span key={index} className="dietary-tag">
                        {getDietaryIcon(type)} {type.replace('-', ' ')}
                      </span>
                    ))}
                  </div>
                </div>

                {food.dietaryInfo.allergens.length > 0 && (
                  <div className="allergens-section">
                    <h4 className="dietary-subtitle">Contains Allergens</h4>
                    <div className="allergens-tags">
                      {food.dietaryInfo.allergens.map((allergen, index) => (
                        <span key={index} className="allergen-tag">{allergen}</span>
                      ))}
                    </div>
                  </div>
                )}

                {food.dietaryInfo.alternatives.length > 0 && (
                  <div className="alternatives-section">
                    <h4 className="dietary-subtitle">Alternatives</h4>
                    <div className="alternatives-list">
                      {food.dietaryInfo.alternatives.map((alt, index) => (
                        <div key={index} className="alternative-item">
                          <span className="alternative-restriction">{alt.restriction}:</span>
                          <span className="alternative-option">{alt.alternative}</span>
                          <p className="alternative-description">{alt.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Vendors Tab */}
        {activeTab === 'vendors' && (
          <div className="vendors-content">
            <div className="vendors-header">
              <h3 className="vendors-title">Where to Find It</h3>
              <p className="vendors-subtitle">
                {food.vendorLocations.length} vendor{food.vendorLocations.length !== 1 ? 's' : ''} serving {food.name}
              </p>
            </div>

            <div className="vendors-layout">
              <div className="vendors-list">
                {food.vendorLocations.map((vendor) => (
                  <div key={vendor.id} className="vendor-card">
                    <div className="vendor-header">
                      <div className="vendor-info">
                        <h4 className="vendor-name">{vendor.name}</h4>
                        <p className="vendor-address">{vendor.address}</p>
                        <p className="vendor-landmark">📍 {vendor.landmark}</p>
                      </div>
                      
                      <div className="vendor-ratings">
                        <div className="hygiene-rating">
                          <span className="rating-label">Hygiene:</span>
                          <span className="rating-value">⭐ {vendor.hygienRating}/5</span>
                        </div>
                        <div className="popularity-rating">
                          <span className="rating-label">Popularity:</span>
                          <span className="rating-value">🔥 {vendor.popularityScore}/10</span>
                        </div>
                      </div>
                    </div>

                    <div className="vendor-details">
                      <div className="operating-hours">
                        <span className="hours-label">Hours:</span>
                        <span className="hours-value">
                          {vendor.operatingHours.open} - {vendor.operatingHours.close}
                        </span>
                        <span className="days-value">({vendor.operatingHours.days.join(', ')})</span>
                      </div>

                      {vendor.contactInfo.phone && (
                        <div className="contact-info">
                          <span className="contact-label">Phone:</span>
                          <span className="contact-value">{vendor.contactInfo.phone}</span>
                        </div>
                      )}

                      {vendor.specialties.length > 0 && (
                        <div className="vendor-specialties">
                          <span className="specialties-label">Specialties:</span>
                          <div className="specialties-tags">
                            {vendor.specialties.map((specialty, index) => (
                              <span key={index} className="specialty-tag">{specialty}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      <button
                        onClick={() => toggleVendorExpanded(vendor.id)}
                        className="vendor-expand-btn"
                      >
                        {expandedVendor === vendor.id ? 'Show Less' : 'Show More'}
                      </button>

                      {expandedVendor === vendor.id && (
                        <div className="vendor-expanded">
                          <div className="vendor-story">
                            <h5 className="story-title">Vendor Story</h5>
                            <p className="story-text">{vendor.vendorStory}</p>
                            {vendor.establishedYear && (
                              <p className="established-year">Established: {vendor.establishedYear}</p>
                            )}
                          </div>

                          <div className="customer-reviews">
                            <h5 className="reviews-title">Customer Reviews</h5>
                            <div className="reviews-summary">
                              <span className="reviews-rating">⭐ {vendor.customerReviews.averageRating}/5</span>
                              <span className="reviews-count">({vendor.customerReviews.totalReviews} reviews)</span>
                            </div>
                            {vendor.customerReviews.highlights.length > 0 && (
                              <div className="reviews-highlights">
                                <span className="highlights-label">Highlights:</span>
                                <ul className="highlights-list">
                                  {vendor.customerReviews.highlights.map((highlight, index) => (
                                    <li key={index} className="highlight-item">{highlight}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="vendors-map">
                <VendorMap vendors={food.vendorLocations} />
              </div>
            </div>
          </div>
        )}

        {/* Culture Tab */}
        {activeTab === 'culture' && (
          <div className="culture-content">
            <div className="culture-sections">
              {/* Cultural Significance */}
              <div className="culture-section">
                <h3 className="culture-title">Cultural Significance</h3>
                <div className="culture-grid">
                  <div className="culture-item">
                    <h4 className="culture-subtitle">Historical Origin</h4>
                    <p className="culture-text">{food.culturalSignificance.historicalOrigin}</p>
                  </div>
                  
                  <div className="culture-item">
                    <h4 className="culture-subtitle">Cultural Context</h4>
                    <p className="culture-text">{food.culturalSignificance.culturalContext}</p>
                  </div>
                  
                  <div className="culture-item">
                    <h4 className="culture-subtitle">Social Significance</h4>
                    <p className="culture-text">{food.culturalSignificance.socialSignificance}</p>
                  </div>
                  
                  <div className="culture-item">
                    <h4 className="culture-subtitle">Community Connection</h4>
                    <p className="culture-text">{food.culturalSignificance.communityConnection}</p>
                  </div>
                </div>

                {food.culturalSignificance.ritualImportance && (
                  <div className="ritual-importance">
                    <h4 className="culture-subtitle">Ritual Importance</h4>
                    <p className="culture-text">{food.culturalSignificance.ritualImportance}</p>
                  </div>
                )}

                {food.culturalSignificance.modernAdaptations && (
                  <div className="modern-adaptations">
                    <h4 className="culture-subtitle">Modern Adaptations</h4>
                    <p className="culture-text">{food.culturalSignificance.modernAdaptations}</p>
                  </div>
                )}
              </div>

              {/* Festival Associations */}
              {food.seasonality.festivalAssociation.length > 0 && (
                <div className="culture-section">
                  <h3 className="culture-title">Festival Associations</h3>
                  <div className="festivals-grid">
                    {food.seasonality.festivalAssociation.map((festival, index) => (
                      <div key={index} className="festival-card">
                        <span className="festival-icon">🎉</span>
                        <span className="festival-name">{festival}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Seasonality */}
              <div className="culture-section">
                <h3 className="culture-title">Seasonality & Availability</h3>
                <div className="seasonality-info">
                  <div className="availability-info">
                    <span className="availability-label">Availability:</span>
                    <span className="availability-value">{food.seasonality.availability}</span>
                  </div>
                  
                  {food.seasonality.bestMonths.length > 0 && (
                    <div className="best-months">
                      <span className="months-label">Best Months:</span>
                      <div className="months-list">
                        {food.seasonality.bestMonths.map((month, index) => (
                          <span key={index} className="month-tag">{month}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {food.seasonality.seasonalVariations && (
                    <div className="seasonal-variations">
                      <span className="variations-label">Seasonal Variations:</span>
                      <p className="variations-text">{food.seasonality.seasonalVariations}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FoodDetails;