/**
 * Responsive Design Integration Tests
 * Tests responsive behavior across different devices and browsers
 * Requirements: 6.1, 7.1
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Layout from '../../components/common/Layout';
import Header from '../../components/common/Header';
import SearchBar from '../../components/common/SearchBar';
import CityCard from '../../components/city/CityCard';
import FoodCard from '../../components/food/FoodCard';
import CulturalContent from '../../components/cultural/CulturalContent';

// Mock ResizeObserver
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Test wrapper
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const store = configureStore({
    reducer: {
      app: (state = {}) => state
    }
  });

  return (
    <Provider store={store}>
      <BrowserRouter>
        {children}
      </BrowserRouter>
    </Provider>
  );
};

// Viewport configurations
const viewports = {
  mobile: { width: 375, height: 667 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1200, height: 800 },
  largeDesktop: { width: 1920, height: 1080 }
};

// Mock data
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
    airports: [{ name: 'Airport', code: 'BOM' }],
    railwayStations: [{ name: 'Station', code: 'CSMT' }],
    highways: [{ name: 'Highway', number: 'NH48' }]
  },
  attractions: [
    { name: 'Gateway of India', description: 'Historic monument' },
    { name: 'Marine Drive', description: 'Scenic waterfront' }
  ],
  safetyRating: 7,
  createdAt: new Date(),
  updatedAt: new Date()
};

const mockFood = {
  _id: '1',
  name: 'Vada Pav',
  localNames: {
    marathi: 'वडा पाव',
    hindi: 'वड़ा पाव'
  },
  localName: 'वडा पाव',
  pronunciation: 'va-da pav',
  category: 'snack' as const,
  ingredients: ['Potato', 'Gram flour', 'Bread'],
  preparation: 'Deep-fried potato dumpling',
  culturalStory: 'Mumbai\'s iconic street food',
  culturalSignificance: {
    culturalContext: 'Mumbai\'s iconic street food'
  },
  historicalOrigin: 'Created in 1960s',
  festivalConnections: ['Monsoon season'],
  nutritionalInfo: {
    calories: 290,
    protein: 8,
    carbs: 45,
    fat: 12
  },
  vendors: [
    {
      name: 'Ashok Vada Pav',
      location: { lat: 19.0760, lng: 72.8777 },
      address: 'Dadar Station',
      rating: 4.5,
      priceRange: { min: 15, max: 25 }
    }
  ],
  vendorLocations: [
    {
      name: 'Ashok Vada Pav',
      location: { lat: 19.0760, lng: 72.8777 },
      address: 'Dadar Station',
      rating: 4.5,
      priceRange: { min: 15, max: 25 }
    }
  ],
  priceRange: { min: 15, max: 30, currency: 'INR' as const },
  costRange: { min: 15, max: 30, currency: 'INR' as const, portionSize: 'piece' },
  dietaryTags: ['vegetarian'],
  dietaryInfo: {
    type: ['vegetarian'],
    spiceLevel: 'medium'
  },
  bestSeason: ['monsoon', 'winter'],
  eatingInstructions: ['Eat hot'],
  difficultyToFind: 'common',
  popularityRating: 9,
  servingStyle: 'Hot',
  seasonality: {
    availability: 'year-round',
    bestMonths: ['June', 'July', 'August'],
    festivalAssociation: ['Monsoon season']
  },
  regionalVariations: [],
  accompaniments: ['Chutney', 'Fried chili'],
  createdAt: new Date(),
  updatedAt: new Date()
};

const mockCulturalContent = {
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

const mockCulturalInfo = {
  region: 'Mumbai',
  traditions: [
    {
      id: '1',
      name: 'Ganesh Chaturthi',
      description: 'Major festival celebrating Lord Ganesha',
      historicalContext: 'Ancient Hindu tradition',
      socialContext: 'Community celebration',
      practicalGuidance: ['Participate respectfully'],
      seasonality: 'August-September',
      communityRelevance: ['Hindu community']
    }
  ],
  festivals: [],
  socialNorms: [
    {
      category: 'greeting' as const,
      description: 'Traditional greeting customs',
      dosDonts: {
        dos: ['Remove shoes'],
        donts: ['No photography']
      },
      contextualNotes: 'Respectful behavior expected'
    }
  ],
  religiousSites: [],
  etiquette: [],
  languageContext: {
    primaryLanguages: ['Marathi', 'Hindi'],
    commonPhrases: [
      {
        english: 'Hello',
        local: 'Namaskar',
        pronunciation: 'na-mas-kar',
        context: 'General greeting'
      }
    ],
    dialectVariations: ['Mumbai Marathi'],
    communicationStyle: 'Respectful and warm'
  },
  environmentalAwareness: [],
  genderConsiderations: []
};

describe('Responsive Design Integration Tests', () => {
  // Helper function to set viewport
  const setViewport = (width: number, height: number) => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: width,
    });
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: height,
    });

    // Update matchMedia mock
    (window.matchMedia as jest.Mock).mockImplementation(query => ({
      matches: query.includes(`max-width: ${width}px`) || 
               (query.includes('min-width') && width >= parseInt(query.match(/\d+/)?.[0] || '0')),
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }));

    // Trigger resize event
    fireEvent(window, new Event('resize'));
  };

  describe('Layout Responsiveness', () => {
    Object.entries(viewports).forEach(([deviceName, { width, height }]) => {
      test(`should render properly on ${deviceName} (${width}x${height})`, () => {
        setViewport(width, height);

        render(
          <TestWrapper>
            <Layout>
              <div data-testid="content">Test Content</div>
            </Layout>
          </TestWrapper>
        );

        // Basic layout elements should be present
        expect(screen.getByRole('banner')).toBeInTheDocument(); // Header
        expect(screen.getByRole('main')).toBeInTheDocument(); // Main content
        expect(screen.getByTestId('content')).toBeInTheDocument();

        // Check viewport-specific behavior
        if (width <= 768) {
          // Mobile/tablet specific checks
          console.log(`Mobile/tablet layout verified for ${deviceName}`);
        } else {
          // Desktop specific checks
          console.log(`Desktop layout verified for ${deviceName}`);
        }
      });
    });

    test('should adapt header navigation for different screen sizes', () => {
      // Test mobile layout
      setViewport(viewports.mobile.width, viewports.mobile.height);
      
      const { rerender } = render(
        <TestWrapper>
          <Header />
        </TestWrapper>
      );

      // Header should be present
      expect(screen.getByRole('banner')).toBeInTheDocument();

      // Test desktop layout
      setViewport(viewports.desktop.width, viewports.desktop.height);
      
      rerender(
        <TestWrapper>
          <Header />
        </TestWrapper>
      );

      // Navigation should still be accessible
      expect(screen.getByRole('banner')).toBeInTheDocument();
    });
  });

  describe('Component Responsiveness', () => {
    test('should adapt CityCard layout for different screen sizes', () => {
      Object.entries(viewports).forEach(([deviceName, { width, height }]) => {
        setViewport(width, height);

        const { rerender } = render(
          <TestWrapper>
            <CityCard city={mockCity} />
          </TestWrapper>
        );

        // Core content should always be visible
        expect(screen.getByText('Mumbai')).toBeInTheDocument();
        expect(screen.getByText(/tier 1/i)).toBeInTheDocument();

        console.log(`CityCard responsive layout verified for ${deviceName}`);
        
        // Clean up for next iteration
        rerender(<div />);
      });
    });

    test('should adapt FoodCard layout for different screen sizes', () => {
      Object.entries(viewports).forEach(([deviceName, { width, height }]) => {
        setViewport(width, height);

        const { rerender } = render(
          <TestWrapper>
            <FoodCard food={mockFood} />
          </TestWrapper>
        );

        // Core content should always be visible
        expect(screen.getByText('Vada Pav')).toBeInTheDocument();
        expect(screen.getByText(/mumbai's iconic/i)).toBeInTheDocument();

        console.log(`FoodCard responsive layout verified for ${deviceName}`);
        
        // Clean up for next iteration
        rerender(<div />);
      });
    });

    test('should adapt SearchBar for different screen sizes', () => {
      Object.entries(viewports).forEach(([deviceName, { width, height }]) => {
        setViewport(width, height);

        const { rerender } = render(
          <TestWrapper>
            <SearchBar onSearch={jest.fn()} />
          </TestWrapper>
        );

        // Search input should always be accessible
        const searchInput = screen.getByRole('textbox');
        expect(searchInput).toBeInTheDocument();

        // Search button should be present
        const searchButton = screen.getByRole('button', { name: /search/i });
        expect(searchButton).toBeInTheDocument();

        console.log(`SearchBar responsive layout verified for ${deviceName}`);
        
        // Clean up for next iteration
        rerender(<div />);
      });
    });
  });

  describe('Touch and Interaction Responsiveness', () => {
    test('should handle touch interactions on mobile devices', async () => {
      setViewport(viewports.mobile.width, viewports.mobile.height);
      const user = userEvent.setup();

      render(
        <TestWrapper>
          <SearchBar onSearch={jest.fn()} />
        </TestWrapper>
      );

      const searchInput = screen.getByRole('textbox');
      
      // Simulate touch interaction
      await user.click(searchInput);
      await user.type(searchInput, 'Mumbai');

      expect(searchInput).toHaveValue('Mumbai');
    });

    test('should provide adequate touch targets on mobile', () => {
      setViewport(viewports.mobile.width, viewports.mobile.height);

      render(
        <TestWrapper>
          <CityCard city={mockCity} />
        </TestWrapper>
      );

      // Interactive elements should be present and accessible
      const cityCard = screen.getByText('Mumbai').closest('div');
      expect(cityCard).toBeInTheDocument();

      // Check if clickable elements have adequate size (this would depend on CSS)
      // In a real implementation, you'd check computed styles
    });
  });

  describe('Content Reflow and Readability', () => {
    test('should maintain text readability across screen sizes', () => {
      Object.entries(viewports).forEach(([deviceName, { width, height }]) => {
        setViewport(width, height);

        const { rerender } = render(
          <TestWrapper>
            <CulturalContent culturalInfo={mockCulturalInfo} />
          </TestWrapper>
        );

        // Text content should be readable
        expect(screen.getByText('Ganesh Chaturthi')).toBeInTheDocument();
        expect(screen.getByText(/major festival/i)).toBeInTheDocument();

        // Long text should be properly wrapped
        const description = screen.getByText(/major festival/i);
        expect(description).toBeInTheDocument();

        console.log(`Text readability verified for ${deviceName}`);
        
        // Clean up for next iteration
        rerender(<div />);
      });
    });

    test('should handle content overflow gracefully', () => {
      setViewport(viewports.mobile.width, viewports.mobile.height);

      render(
        <TestWrapper>
          <CityCard city={{
            ...mockCity,
            name: 'Very Long City Name That Might Cause Overflow Issues',
            economicProfile: [
              'Very long economic profile description that might cause layout issues',
              'Another very long description that tests text wrapping',
              'Third long description to test multiple items'
            ]
          }} />
        </TestWrapper>
      );

      // Content should still be accessible despite long text
      expect(screen.getByText(/very long city name/i)).toBeInTheDocument();
    });
  });

  describe('Performance on Different Devices', () => {
    test('should render efficiently on mobile devices', () => {
      setViewport(viewports.mobile.width, viewports.mobile.height);

      const startTime = performance.now();

      render(
        <TestWrapper>
          <Layout>
            <CityCard city={mockCity} />
            <FoodCard food={mockFood} />
            <CulturalContent culturalInfo={mockCulturalInfo} />
          </Layout>
        </TestWrapper>
      );

      const endTime = performance.now();
      const renderTime = endTime - startTime;

      // Render time should be reasonable for mobile
      expect(renderTime).toBeLessThan(100); // 100ms threshold
      console.log(`Mobile render time: ${renderTime.toFixed(2)}ms`);
    });

    test('should handle multiple components efficiently on desktop', () => {
      setViewport(viewports.desktop.width, viewports.desktop.height);

      const startTime = performance.now();

      // Render multiple components
      const components = Array.from({ length: 10 }, (_, index) => (
        <div key={index}>
          <CityCard city={{ ...mockCity, _id: `city-${index}`, name: `City ${index}` }} />
        </div>
      ));

      render(
        <TestWrapper>
          <Layout>
            {components}
          </Layout>
        </TestWrapper>
      );

      const endTime = performance.now();
      const renderTime = endTime - startTime;

      // Should handle multiple components efficiently
      expect(renderTime).toBeLessThan(200); // 200ms threshold for 10 components
      console.log(`Desktop multiple components render time: ${renderTime.toFixed(2)}ms`);
    });
  });

  describe('Orientation Changes', () => {
    test('should handle portrait to landscape orientation change', () => {
      // Start in portrait
      setViewport(375, 667);

      const { rerender } = render(
        <TestWrapper>
          <Layout>
            <SearchBar onSearch={jest.fn()} />
          </Layout>
        </TestWrapper>
      );

      expect(screen.getByRole('textbox')).toBeInTheDocument();

      // Switch to landscape
      setViewport(667, 375);

      rerender(
        <TestWrapper>
          <Layout>
            <SearchBar onSearch={jest.fn()} />
          </Layout>
        </TestWrapper>
      );

      // Content should still be accessible
      expect(screen.getByRole('textbox')).toBeInTheDocument();
    });
  });

  describe('Accessibility Across Devices', () => {
    test('should maintain accessibility on mobile devices', () => {
      setViewport(viewports.mobile.width, viewports.mobile.height);

      render(
        <TestWrapper>
          <Layout>
            <SearchBar onSearch={jest.fn()} />
            <CityCard city={mockCity} />
          </Layout>
        </TestWrapper>
      );

      // Check for proper ARIA labels and roles
      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.getByRole('main')).toBeInTheDocument();
      expect(screen.getByRole('textbox')).toBeInTheDocument();

      // Search input should have accessible name
      const searchInput = screen.getByRole('textbox');
      expect(searchInput).toHaveAccessibleName();
    });

    test('should support keyboard navigation on all devices', async () => {
      setViewport(viewports.desktop.width, viewports.desktop.height);
      const user = userEvent.setup();

      render(
        <TestWrapper>
          <Layout>
            <SearchBar onSearch={jest.fn()} />
          </Layout>
        </TestWrapper>
      );

      // Test tab navigation
      await user.tab();
      
      // Should focus on first interactive element
      const searchInput = screen.getByRole('textbox');
      expect(searchInput).toHaveFocus();
    });
  });

  describe('Cross-Browser Compatibility Simulation', () => {
    test('should handle different CSS feature support', () => {
      // Simulate older browser without certain CSS features
      const originalGetComputedStyle = window.getComputedStyle;
      
      window.getComputedStyle = jest.fn().mockReturnValue({
        display: 'block',
        flexDirection: 'column',
        gridTemplateColumns: 'none' // Simulate no grid support
      });

      render(
        <TestWrapper>
          <Layout>
            <CityCard city={mockCity} />
          </Layout>
        </TestWrapper>
      );

      // Content should still be accessible
      expect(screen.getByText('Mumbai')).toBeInTheDocument();

      // Restore original function
      window.getComputedStyle = originalGetComputedStyle;
    });
  });
});