# Technology Stack & Build System

## Frontend Stack

- **Framework**: React with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **State Management**: Redux for complex application state
- **UI Architecture**: Component-based with responsive design
- **PWA**: Progressive Web App capabilities for offline access
- **Styling**: Responsive design supporting desktop, tablet, and mobile

## Backend Stack

- **Runtime**: Node.js
- **Framework**: Express.js with RESTful API design
- **Architecture**: Microservices for different functional domains
- **Authentication**: Session management with security middleware
- **Rate Limiting**: API protection and abuse prevention

## Database & Storage

- **Primary Database**: MongoDB for flexible document storage
- **Caching**: Redis for session storage and frequently accessed data
- **Static Assets**: Content Delivery Network (CDN)
- **Translation Data**: Static JSON files for dictionaries

## External Integrations

- **Maps & Traffic**: Google Maps API for location and real-time traffic
- **Weather**: Weather API for climate information
- **Translation Services**: For language support enhancement

## Development Tools

- **Code Quality**: ESLint, Prettier, TypeScript strict mode
- **Testing**: Jest for unit tests, fast-check for property-based testing
- **Validation**: Zod for schema validation
- **Database ORM**: Mongoose for MongoDB schemas

## Common Commands

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build

# Testing
npm test             # Run unit tests
npm run test:watch   # Run tests in watch mode
npm run test:property # Run property-based tests

# Code Quality
npm run lint         # Run ESLint
npm run format       # Format code with Prettier
npm run type-check   # TypeScript type checking

# Database
npm run db:seed      # Seed database with initial data
npm run db:migrate   # Run database migrations
```

## Architecture Principles

- Modular microservices architecture
- Clear separation between frontend and backend
- RESTful API design with consistent endpoints
- Property-based testing for correctness verification
- Comprehensive error handling and graceful degradation
- Performance optimization through caching strategies