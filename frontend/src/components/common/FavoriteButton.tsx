import React, { useState, useEffect } from 'react';
import { favoritesService, FavoriteItem } from '../../services/favoritesService';
import './FavoriteButton.css';

interface FavoriteButtonProps {
  item: Omit<FavoriteItem, 'addedAt'>;
  className?: string;
  showLabel?: boolean;
  size?: 'small' | 'medium' | 'large';
  variant?: 'button' | 'icon';
}

const FavoriteButton: React.FC<FavoriteButtonProps> = ({
  item,
  className = '',
  showLabel = false,
  size = 'medium',
  variant = 'button'
}) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsFavorite(favoritesService.isFavorite(item.id, item.type));
  }, [item.id, item.type]);

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsLoading(true);
    
    try {
      if (isFavorite) {
        const success = favoritesService.removeFromFavorites(item.id, item.type);
        if (success) {
          setIsFavorite(false);
        }
      } else {
        const success = favoritesService.addToFavorites(item);
        if (success) {
          setIsFavorite(true);
        }
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getIcon = () => {
    if (isLoading) return '⏳';
    return isFavorite ? '❤️' : '🤍';
  };

  const getLabel = () => {
    if (isLoading) return 'Loading...';
    return isFavorite ? 'Remove from favorites' : 'Add to favorites';
  };

  if (variant === 'icon') {
    return (
      <button
        onClick={handleToggleFavorite}
        className={`favorite-icon ${size} ${isFavorite ? 'favorited' : ''} ${className}`}
        title={getLabel()}
        disabled={isLoading}
      >
        {getIcon()}
      </button>
    );
  }

  return (
    <button
      onClick={handleToggleFavorite}
      className={`favorite-button ${size} ${isFavorite ? 'favorited' : ''} ${className}`}
      disabled={isLoading}
    >
      <span className="favorite-icon">{getIcon()}</span>
      {showLabel && <span className="favorite-label">{getLabel()}</span>}
    </button>
  );
};

export default FavoriteButton;