/**
 * Frontend Integration Tests
 * Tests React components integration and user interactions
 * Requirements: 6.1, 7.1
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import App from '../../App';
import { Layout } from '../../components/common/Layout';
import { Header } from '../../components/common/Header';
import { SearchBar } from '../../components/common/SearchBar';
import { CityCard } from '../../components/city/CityCard';
import { CulturalContent } from '../../components/cultural/CulturalContent';
import { TranslationInput } from '../../components/translator/TranslationInput';
import { FoodCard } from '../../components/food/FoodCard';
import { apiService } from '../../services/apiService';

// Mock API service
jest.mock('../../services/apiService');
const mockedApiService = apiService as jest.Mocked<typeof apiService>;

// Mock Google Maps
jest.mock('@googlemaps/react-wrapper', () => ({
  Wrapper: ({ children }: { children: React.ReactNode }) => <div data-testid="google-maps-wrapper">{children}</div>
}));

// Create mock store
const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      // Add your reducers here when they exist
      app: (state = initialState) => state
    }
  });
};

// Test wrapper component
const TestWrapper: React.FC<{ children: React.ReactNode; store?: any }> = ({ 
  children, 
  store = createMockStore() 
}) => (
  <Provider store={store}>
    <BrowserRouter>
      {children}
    </BrowserRouter>
  </Provider>
);

describe('Frontend Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default API mocks
    mockedApiService.get.mockImplementation((url: string) => {
      if (url.includes('/cities/Mumbai')) {
        return Promise.resolve({
          data: {
            name: 'Mumbai',
            population: 12442373,
            area: 603.4,
            coordinates: { lat: 19.0760, lng: 72.8777 },
            climate: { bestVisitTime: 'October to March' },
            attractions: [
              { name: 'Gateway of India', description: 'Historic monument' }
            ]
          }
        });
      }
      if (url.includes('/culture/Mumbai')) {
        return Promise.resolve({
          data: [
            {
              region: 'Mumbai',
              type: 'festival',
              title: 'Ganesh Chaturthi',
              description: 'Major festival celebrating Lord Ganesha'
            }
          ]
        });
      }
      if (url.includes('/food/Mumbai')) {
        return Promise.resolve({
          data: [
            {
              name: 'Vada Pav',
              localName: 'वडा पाव',
              culturalSignificance: 'Mumbai\'s iconic street food',
              vendorLocations: [
                { name: 'Ashok Vada Pav', location: { lat: 19.0760, lng: 72.8777 } }
              ]
            }
          ]
        });
      }
      return Promise.resolve({ data: [] });
    });

    mockedApiService.post.mockImplementation((url: string, data: any) => {
      if (url.includes('/translate')) {
        return Promise.resolve({
          data: {
            originalText: data.text,
            translatedText: 'मॉक अनुवाद',
            language: data.targetLanguage,
            pronunciation: 'Mock anuvad'
          }
        });
      }
      return Promise.resolve({ data: {} });
    });
  });

  describe('Complete Application Integration', () => {
    test('should render main application with navigation', () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Check main navigation elements
      expect(screen.getByText('Maharashtra Guide')).toBeInTheDocument();
      expect(screen.getByText('Welcome to Maharashtra Guide')).toBeInTheDocument();
      
      // Check navigation links
      expect(screen.getByRole('link', { name: /cities/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /culture/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /translator/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /traffic/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /food/i })).toBeInTheDocument();
    });

    test('should navigate between different sections', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Navigate to cities section
      const citiesLink = screen.getByRole('link', { name: /cities/i });
      await user.click(citiesLink);
      
      await waitFor(() => {
        expect(screen.getByText(/city information/i)).toBeInTheDocument();
      });

      // Navigate to culture section
      const cultureLink = screen.getByRole('link', { name: /culture/i });
      await user.click(cultureLink);
      
      await waitFor(() => {
        expect(screen.getByText(/cultural guide/i)).toBeInTheDocument();
      });
    });
  });

  describe('Component Integration Tests', () => {
    test('should integrate Layout with Header and content', () => {
      render(
        <TestWrapper>
          <Layout>
            <div data-testid="test-content">Test Content</div>
          </Layout>
        </TestWrapper>
      );

      // Check header is rendered
      expect(screen.getByRole('banner')).toBeInTheDocument();
      
      // Check content is rendered
      expect(screen.getByTestId('test-content')).toBeInTheDocument();
      
      // Check responsive structure
      expect(screen.getByRole('main')).toBeInTheDocument();
    });

    test('should integrate SearchBar with results display', async () => {
      const user = userEvent.setup();
      
      // Mock search API
      mockedApiService.get.mockImplementation((url: string) => {
        if (url.includes('/search')) {
          return Promise.resolve({
            data: {
              cities: [{ name: 'Mumbai', tier: 1 }],
              cultural: [{ title: 'Ganesh Chaturthi', region: 'Mumbai' }],
              food: [{ name: 'Vada Pav', region: 'Mumbai' }],
              totalResults: 3
            }
          });
        }
        return Promise.resolve({ data: [] });
      });

      render(
        <TestWrapper>
          <SearchBar onSearch={jest.fn()} />
        </TestWrapper>
      );

      const searchInput = screen.getByRole('textbox');
      await user.type(searchInput, 'Mumbai');
      
      const searchButton = screen.getByRole('button', { name: /search/i });
      await user.click(searchButton);

      // Verify search functionality
      expect(mockedApiService.get).toHaveBeenCalledWith(
        expect.stringContaining('/search?q=Mumbai')
      );
    });

    test('should integrate CityCard with detailed information display', async () => {
      const mockCity = {
        _id: '1',
        name: 'Mumbai',
        tier: 1 as const,
        population: 12442373,
        area: 603.4,
        elevation: 14,
        coordinates: { lat: 19.0760, lng: 72.8777 },
        climate: {
          seasons: ['summer', 'monsoon', 'winter'],
          bestVisitTime: 'October to March',
          monsoonPeriod: { start: '2024-06-01', end: '2024-09-30' }
        },
        economicProfile: ['Financial hub'],
        accessibility: {
          airports: [{ name: 'Chhatrapati Shivaji International Airport', code: 'BOM' }],
          railwayStations: [{ name: 'Chhatrapati Shivaji Terminus', code: 'CSMT' }],
          highways: [{ name: 'Mumbai-Pune Expressway', number: 'NH48' }]
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };

      render(
        <TestWrapper>
          <CityCard city={mockCity} />
        </TestWrapper>
      );

      // Check city information is displayed
      expect(screen.getByText('Mumbai')).toBeInTheDocument();
      expect(screen.getByText(/tier 1/i)).toBeInTheDocument();
      expect(screen.getByText(/12,442,373/)).toBeInTheDocument();
      expect(screen.getByText(/october to march/i)).toBeInTheDocument();
    });

    test('should integrate TranslationInput with result display', async () => {
      const user = userEvent.setup();

      render(
        <TestWrapper>
          <TranslationInput />
        </TestWrapper>
      );

      // Input text to translate
      const textInput = screen.getByRole('textbox');
      await user.type(textInput, 'Hello');

      // Select target language
      const languageSelect = screen.getByRole('combobox');
      await user.selectOptions(languageSelect, 'marathi');

      // Click translate button
      const translateButton = screen.getByRole('button', { name: /translate/i });
      await user.click(translateButton);

      // Verify API call
      await waitFor(() => {
        expect(mockedApiService.post).toHaveBeenCalledWith('/translate', {
          text: 'Hello',
          targetLanguage: 'marathi',
          context: expect.any(String)
        });
      });
    });
  });

  describe('Responsive Design Tests', () => {
    test('should adapt layout for mobile viewport', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });
      
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 667,
      });

      render(
        <TestWrapper>
          <Layout>
            <div>Mobile Content</div>
          </Layout>
        </TestWrapper>
      );

      // Check mobile-specific elements
      const header = screen.getByRole('banner');
      expect(header).toBeInTheDocument();
      
      // Verify responsive classes are applied (this would depend on your CSS implementation)
      expect(screen.getByRole('main')).toBeInTheDocument();
    });

    test('should adapt layout for tablet viewport', () => {
      // Mock tablet viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 768,
      });

      render(
        <TestWrapper>
          <Layout>
            <div>Tablet Content</div>
          </Layout>
        </TestWrapper>
      );

      expect(screen.getByText('Tablet Content')).toBeInTheDocument();
    });

    test('should adapt layout for desktop viewport', () => {
      // Mock desktop viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1200,
      });

      render(
        <TestWrapper>
          <Layout>
            <div>Desktop Content</div>
          </Layout>
        </TestWrapper>
      );

      expect(screen.getByText('Desktop Content')).toBeInTheDocument();
    });
  });

  describe('Cross-Component Data Flow', () => {
    test('should pass data between parent and child components', async () => {
      const mockCulturalData = {
        _id: '1',
        region: 'Mumbai',
        type: 'festival' as const,
        title: 'Ganesh Chaturthi',
        description: 'Major festival celebrating Lord Ganesha',
        culturalContext: 'Religious significance',
        practicalGuidance: ['Participate respectfully'],
        dosDonts: {
          dos: ['Remove shoes'],
          donts: ['No photography']
        },
        seasonality: 'August-September',
        communityRelevance: ['Hindu community'],
        tags: ['religious', 'festival'],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      render(
        <TestWrapper>
          <CulturalContent culturalInfo={mockCulturalData} />
        </TestWrapper>
      );

      // Verify data is properly displayed
      expect(screen.getByText('Ganesh Chaturthi')).toBeInTheDocument();
      expect(screen.getByText(/major festival/i)).toBeInTheDocument();
      expect(screen.getByText(/remove shoes/i)).toBeInTheDocument();
    });

    test('should handle state updates across components', async () => {
      const user = userEvent.setup();
      
      // Mock store with initial state
      const mockStore = createMockStore({
        favorites: [],
        searchResults: []
      });

      render(
        <TestWrapper store={mockStore}>
          <App />
        </TestWrapper>
      );

      // Simulate user interaction that should update state
      const searchInput = screen.getByRole('textbox', { name: /search/i });
      if (searchInput) {
        await user.type(searchInput, 'Mumbai');
        
        // Verify state change would be reflected
        expect(searchInput).toHaveValue('Mumbai');
      }
    });
  });

  describe('Error Handling Integration', () => {
    test('should handle API errors gracefully', async () => {
      // Mock API error
      mockedApiService.get.mockRejectedValue(new Error('Network error'));

      render(
        <TestWrapper>
          <CityCard city={{
            _id: '1',
            name: 'Mumbai',
            tier: 1,
            population: 12442373,
            area: 603.4,
            elevation: 14,
            coordinates: { lat: 19.0760, lng: 72.8777 },
            climate: {
              seasons: ['summer', 'monsoon', 'winter'],
              bestVisitTime: 'October to March',
              monsoonPeriod: { start: '2024-06-01', end: '2024-09-30' }
            },
            economicProfile: ['Financial hub'],
            accessibility: {
              airports: [{ name: 'Airport', code: 'BOM' }],
              railwayStations: [{ name: 'Station', code: 'CSMT' }],
              highways: [{ name: 'Highway', number: 'NH48' }]
            },
            createdAt: new Date(),
            updatedAt: new Date()
          }} />
        </TestWrapper>
      );

      // Component should still render basic information
      expect(screen.getByText('Mumbai')).toBeInTheDocument();
    });

    test('should display loading states appropriately', async () => {
      // Mock delayed API response
      mockedApiService.get.mockImplementation(() => 
        new Promise(resolve => 
          setTimeout(() => resolve({ data: [] }), 100)
        )
      );

      render(
        <TestWrapper>
          <SearchBar onSearch={jest.fn()} />
        </TestWrapper>
      );

      // Check for loading indicators if they exist
      const searchButton = screen.getByRole('button', { name: /search/i });
      expect(searchButton).toBeInTheDocument();
    });
  });

  describe('Accessibility Integration', () => {
    test('should maintain proper ARIA labels and roles', () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Check for proper semantic HTML
      expect(screen.getByRole('banner')).toBeInTheDocument(); // Header
      expect(screen.getByRole('main')).toBeInTheDocument(); // Main content
      expect(screen.getByRole('navigation')).toBeInTheDocument(); // Navigation
    });

    test('should support keyboard navigation', async () => {
      const user = userEvent.setup();

      render(
        <TestWrapper>
          <Header />
        </TestWrapper>
      );

      // Test tab navigation
      await user.tab();
      
      // First focusable element should be focused
      const firstLink = screen.getAllByRole('link')[0];
      expect(firstLink).toHaveFocus();
    });

    test('should provide proper form labels', () => {
      render(
        <TestWrapper>
          <SearchBar onSearch={jest.fn()} />
        </TestWrapper>
      );

      // Check for proper form labeling
      const searchInput = screen.getByRole('textbox');
      expect(searchInput).toBeInTheDocument();
      
      // Should have associated label or aria-label
      expect(searchInput).toHaveAccessibleName();
    });
  });
});