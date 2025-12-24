import React, { useState, useEffect } from 'react';
import { favoritesService, FavoriteItem, UserItinerary } from '../../services/favoritesService';
import FavoriteButton from './FavoriteButton';
import './FavoritesPage.css';

const FavoritesPage: React.FC = () => {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [itineraries, setItineraries] = useState<UserItinerary[]>([]);
  const [activeTab, setActiveTab] = useState<'favorites' | 'itineraries'>('favorites');
  const [selectedType, setSelectedType] = useState<FavoriteItem['type'] | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateItinerary, setShowCreateItinerary] = useState(false);
  const [newItineraryName, setNewItineraryName] = useState('');
  const [newItineraryDescription, setNewItineraryDescription] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setFavorites(favoritesService.getFavorites());
    setItineraries(favoritesService.getItineraries());
  };

  const filteredFavorites = favorites.filter(fav => {
    const matchesType = selectedType === 'all' || fav.type === selectedType;
    const matchesSearch = searchQuery === '' || 
      fav.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fav.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesType && matchesSearch;
  });

  const handleCreateItinerary = () => {
    if (newItineraryName.trim()) {
      favoritesService.createItinerary(newItineraryName.trim(), newItineraryDescription.trim());
      setNewItineraryName('');
      setNewItineraryDescription('');
      setShowCreateItinerary(false);
      loadData();
    }
  };

  const handleDeleteItinerary = (id: string) => {
    if (confirm('Are you sure you want to delete this itinerary?')) {
      favoritesService.deleteItinerary(id);
      loadData();
    }
  };

  const getTypeIcon = (type: FavoriteItem['type']) => {
    const icons = {
      city: '🏛️',
      food: '🍽️',
      cultural: '🎭',
      attraction: '📍',
      route: '🗺️'
    };
    return icons[type] || '📌';
  };

  const getTypeLabel = (type: FavoriteItem['type']) => {
    const labels = {
      city: 'Cities',
      food: 'Street Food',
      cultural: 'Cultural Content',
      attraction: 'Attractions',
      route: 'Routes'
    };
    return labels[type] || type;
  };

  const stats = favoritesService.getFavoritesStats();

  return (
    <div className="favorites-page">
      <div className="favorites-header">
        <h1 className="page-title">My Favorites & Itineraries</h1>
        <div className="favorites-stats">
          <div className="stat-item">
            <span className="stat-number">{stats.total}</span>
            <span className="stat-label">Total Favorites</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{itineraries.length}</span>
            <span className="stat-label">Itineraries</span>
          </div>
        </div>
      </div>

      <div className="favorites-tabs">
        <button
          onClick={() => setActiveTab('favorites')}
          className={`tab-button ${activeTab === 'favorites' ? 'active' : ''}`}
        >
          ❤️ Favorites ({stats.total})
        </button>
        <button
          onClick={() => setActiveTab('itineraries')}
          className={`tab-button ${activeTab === 'itineraries' ? 'active' : ''}`}
        >
          📋 Itineraries ({itineraries.length})
        </button>
      </div>

      {activeTab === 'favorites' && (
        <div className="favorites-content">
          <div className="favorites-controls">
            <div className="search-filter-row">
              <input
                type="text"
                placeholder="Search favorites..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
              
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as FavoriteItem['type'] | 'all')}
                className="type-filter"
              >
                <option value="all">All Types</option>
                <option value="city">Cities</option>
                <option value="food">Street Food</option>
                <option value="cultural">Cultural Content</option>
                <option value="attraction">Attractions</option>
                <option value="route">Routes</option>
              </select>
            </div>

            <div className="type-stats">
              {Object.entries(stats.byType).map(([type, count]) => (
                <div key={type} className="type-stat">
                  <span className="type-icon">{getTypeIcon(type as FavoriteItem['type'])}</span>
                  <span className="type-count">{count}</span>
                  <span className="type-name">{getTypeLabel(type as FavoriteItem['type'])}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="favorites-grid">
            {filteredFavorites.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">💔</span>
                <h3>No favorites found</h3>
                <p>Start exploring and add items to your favorites!</p>
              </div>
            ) : (
              filteredFavorites.map((favorite) => (
                <div key={`${favorite.type}-${favorite.id}`} className="favorite-card">
                  <div className="favorite-card-header">
                    <div className="favorite-type">
                      <span className="type-icon">{getTypeIcon(favorite.type)}</span>
                      <span className="type-label">{getTypeLabel(favorite.type)}</span>
                    </div>
                    <FavoriteButton
                      item={favorite}
                      variant="icon"
                      size="small"
                    />
                  </div>
                  
                  <div className="favorite-card-content">
                    <h4 className="favorite-name">{favorite.name}</h4>
                    {favorite.description && (
                      <p className="favorite-description">{favorite.description}</p>
                    )}
                    
                    {favorite.tags && favorite.tags.length > 0 && (
                      <div className="favorite-tags">
                        {favorite.tags.map((tag, index) => (
                          <span key={index} className="tag">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="favorite-card-footer">
                    <span className="added-date">
                      Added {favorite.addedAt.toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'itineraries' && (
        <div className="itineraries-content">
          <div className="itineraries-header">
            <button
              onClick={() => setShowCreateItinerary(true)}
              className="create-itinerary-btn"
            >
              ➕ Create New Itinerary
            </button>
          </div>

          {showCreateItinerary && (
            <div className="create-itinerary-form">
              <h3>Create New Itinerary</h3>
              <input
                type="text"
                placeholder="Itinerary name..."
                value={newItineraryName}
                onChange={(e) => setNewItineraryName(e.target.value)}
                className="itinerary-name-input"
              />
              <textarea
                placeholder="Description (optional)..."
                value={newItineraryDescription}
                onChange={(e) => setNewItineraryDescription(e.target.value)}
                className="itinerary-description-input"
                rows={3}
              />
              <div className="form-actions">
                <button onClick={handleCreateItinerary} className="create-btn">
                  Create
                </button>
                <button 
                  onClick={() => setShowCreateItinerary(false)} 
                  className="cancel-btn"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="itineraries-grid">
            {itineraries.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">📋</span>
                <h3>No itineraries yet</h3>
                <p>Create your first itinerary to organize your favorites!</p>
              </div>
            ) : (
              itineraries.map((itinerary) => (
                <div key={itinerary.id} className="itinerary-card">
                  <div className="itinerary-card-header">
                    <h4 className="itinerary-name">{itinerary.name}</h4>
                    <button
                      onClick={() => handleDeleteItinerary(itinerary.id)}
                      className="delete-itinerary-btn"
                      title="Delete itinerary"
                    >
                      🗑️
                    </button>
                  </div>
                  
                  {itinerary.description && (
                    <p className="itinerary-description">{itinerary.description}</p>
                  )}
                  
                  <div className="itinerary-stats">
                    <span className="item-count">{itinerary.items.length} items</span>
                    <span className="created-date">
                      Created {itinerary.createdAt.toLocaleDateString()}
                    </span>
                  </div>
                  
                  <div className="itinerary-items-preview">
                    {itinerary.items.slice(0, 3).map((item, index) => (
                      <div key={index} className="preview-item">
                        <span className="preview-icon">{getTypeIcon(item.type)}</span>
                        <span className="preview-name">{item.name}</span>
                      </div>
                    ))}
                    {itinerary.items.length > 3 && (
                      <div className="preview-more">
                        +{itinerary.items.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;