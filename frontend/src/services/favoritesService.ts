// Favorites and bookmarks service for local storage management

export interface FavoriteItem {
  id: string;
  type: 'city' | 'food' | 'cultural' | 'attraction' | 'route';
  name: string;
  description?: string;
  imageUrl?: string;
  data: any; // Store the full object data
  addedAt: Date;
  tags?: string[];
}

export interface UserItinerary {
  id: string;
  name: string;
  description?: string;
  items: FavoriteItem[];
  createdAt: Date;
  updatedAt: Date;
  isPublic: boolean;
}

class FavoritesService {
  private readonly FAVORITES_KEY = 'maharashtra-guide-favorites';
  private readonly ITINERARIES_KEY = 'maharashtra-guide-itineraries';

  // Favorites Management
  getFavorites(): FavoriteItem[] {
    try {
      const stored = localStorage.getItem(this.FAVORITES_KEY);
      if (!stored) return [];
      
      const favorites = JSON.parse(stored);
      return favorites.map((fav: any) => ({
        ...fav,
        addedAt: new Date(fav.addedAt)
      }));
    } catch (error) {
      console.error('Error loading favorites:', error);
      return [];
    }
  }

  addToFavorites(item: Omit<FavoriteItem, 'addedAt'>): boolean {
    try {
      const favorites = this.getFavorites();
      
      // Check if already exists
      if (favorites.some(fav => fav.id === item.id && fav.type === item.type)) {
        return false; // Already in favorites
      }

      const newFavorite: FavoriteItem = {
        ...item,
        addedAt: new Date()
      };

      favorites.push(newFavorite);
      localStorage.setItem(this.FAVORITES_KEY, JSON.stringify(favorites));
      return true;
    } catch (error) {
      console.error('Error adding to favorites:', error);
      return false;
    }
  }

  removeFromFavorites(id: string, type: FavoriteItem['type']): boolean {
    try {
      const favorites = this.getFavorites();
      const filtered = favorites.filter(fav => !(fav.id === id && fav.type === type));
      
      localStorage.setItem(this.FAVORITES_KEY, JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Error removing from favorites:', error);
      return false;
    }
  }

  isFavorite(id: string, type: FavoriteItem['type']): boolean {
    const favorites = this.getFavorites();
    return favorites.some(fav => fav.id === id && fav.type === type);
  }

  getFavoritesByType(type: FavoriteItem['type']): FavoriteItem[] {
    return this.getFavorites().filter(fav => fav.type === type);
  }

  searchFavorites(query: string): FavoriteItem[] {
    const favorites = this.getFavorites();
    const lowercaseQuery = query.toLowerCase();
    
    return favorites.filter(fav => 
      fav.name.toLowerCase().includes(lowercaseQuery) ||
      fav.description?.toLowerCase().includes(lowercaseQuery) ||
      fav.tags?.some(tag => tag.toLowerCase().includes(lowercaseQuery))
    );
  }

  // Itinerary Management
  getItineraries(): UserItinerary[] {
    try {
      const stored = localStorage.getItem(this.ITINERARIES_KEY);
      if (!stored) return [];
      
      const itineraries = JSON.parse(stored);
      return itineraries.map((itinerary: any) => ({
        ...itinerary,
        createdAt: new Date(itinerary.createdAt),
        updatedAt: new Date(itinerary.updatedAt),
        items: itinerary.items.map((item: any) => ({
          ...item,
          addedAt: new Date(item.addedAt)
        }))
      }));
    } catch (error) {
      console.error('Error loading itineraries:', error);
      return [];
    }
  }

  createItinerary(name: string, description?: string): UserItinerary {
    const newItinerary: UserItinerary = {
      id: `itinerary-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      description,
      items: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      isPublic: false
    };

    const itineraries = this.getItineraries();
    itineraries.push(newItinerary);
    localStorage.setItem(this.ITINERARIES_KEY, JSON.stringify(itineraries));
    
    return newItinerary;
  }

  updateItinerary(id: string, updates: Partial<Omit<UserItinerary, 'id' | 'createdAt'>>): boolean {
    try {
      const itineraries = this.getItineraries();
      const index = itineraries.findIndex(itinerary => itinerary.id === id);
      
      if (index === -1) return false;

      itineraries[index] = {
        ...itineraries[index],
        ...updates,
        updatedAt: new Date()
      };

      localStorage.setItem(this.ITINERARIES_KEY, JSON.stringify(itineraries));
      return true;
    } catch (error) {
      console.error('Error updating itinerary:', error);
      return false;
    }
  }

  deleteItinerary(id: string): boolean {
    try {
      const itineraries = this.getItineraries();
      const filtered = itineraries.filter(itinerary => itinerary.id !== id);
      
      localStorage.setItem(this.ITINERARIES_KEY, JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Error deleting itinerary:', error);
      return false;
    }
  }

  addToItinerary(itineraryId: string, item: Omit<FavoriteItem, 'addedAt'>): boolean {
    try {
      const itineraries = this.getItineraries();
      const itinerary = itineraries.find(it => it.id === itineraryId);
      
      if (!itinerary) return false;

      // Check if already exists in itinerary
      if (itinerary.items.some(existing => existing.id === item.id && existing.type === item.type)) {
        return false;
      }

      const newItem: FavoriteItem = {
        ...item,
        addedAt: new Date()
      };

      itinerary.items.push(newItem);
      itinerary.updatedAt = new Date();

      localStorage.setItem(this.ITINERARIES_KEY, JSON.stringify(itineraries));
      return true;
    } catch (error) {
      console.error('Error adding to itinerary:', error);
      return false;
    }
  }

  removeFromItinerary(itineraryId: string, itemId: string, itemType: FavoriteItem['type']): boolean {
    try {
      const itineraries = this.getItineraries();
      const itinerary = itineraries.find(it => it.id === itineraryId);
      
      if (!itinerary) return false;

      itinerary.items = itinerary.items.filter(item => 
        !(item.id === itemId && item.type === itemType)
      );
      itinerary.updatedAt = new Date();

      localStorage.setItem(this.ITINERARIES_KEY, JSON.stringify(itineraries));
      return true;
    } catch (error) {
      console.error('Error removing from itinerary:', error);
      return false;
    }
  }

  getItinerary(id: string): UserItinerary | null {
    const itineraries = this.getItineraries();
    return itineraries.find(itinerary => itinerary.id === id) || null;
  }

  // Export/Import functionality
  exportFavorites(): string {
    const favorites = this.getFavorites();
    return JSON.stringify(favorites, null, 2);
  }

  exportItineraries(): string {
    const itineraries = this.getItineraries();
    return JSON.stringify(itineraries, null, 2);
  }

  importFavorites(data: string): boolean {
    try {
      const favorites = JSON.parse(data);
      localStorage.setItem(this.FAVORITES_KEY, JSON.stringify(favorites));
      return true;
    } catch (error) {
      console.error('Error importing favorites:', error);
      return false;
    }
  }

  importItineraries(data: string): boolean {
    try {
      const itineraries = JSON.parse(data);
      localStorage.setItem(this.ITINERARIES_KEY, JSON.stringify(itineraries));
      return true;
    } catch (error) {
      console.error('Error importing itineraries:', error);
      return false;
    }
  }

  // Statistics
  getFavoritesStats() {
    const favorites = this.getFavorites();
    const stats = {
      total: favorites.length,
      byType: {} as Record<FavoriteItem['type'], number>,
      recentlyAdded: favorites
        .sort((a, b) => b.addedAt.getTime() - a.addedAt.getTime())
        .slice(0, 5)
    };

    favorites.forEach(fav => {
      stats.byType[fav.type] = (stats.byType[fav.type] || 0) + 1;
    });

    return stats;
  }
}

// Export singleton instance
export const favoritesService = new FavoritesService();
export default favoritesService;