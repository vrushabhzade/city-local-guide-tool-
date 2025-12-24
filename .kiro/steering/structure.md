# Project Structure & Organization

## Root Directory Structure

```
maharashtra-culture-guide/
├── .kiro/                    # Kiro configuration and specs
│   ├── specs/               # Project specifications
│   └── steering/            # Steering rules (this file)
├── frontend/                # React TypeScript application
├── backend/                 # Node.js Express API server
├── shared/                  # Shared types and utilities
├── data/                    # Static data files and seeds
└── docs/                    # Project documentation
```

## Frontend Structure (`/frontend`)

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── city/           # City information components
│   │   ├── cultural/       # Cultural guide components
│   │   ├── translator/     # Translation interface components
│   │   ├── traffic/        # Traffic planner components
│   │   ├── food/           # Street food guide components
│   │   └── common/         # Shared UI components
│   ├── services/           # API client services
│   ├── store/              # Redux store configuration
│   ├── types/              # TypeScript type definitions
│   ├── utils/              # Utility functions
│   └── assets/             # Static assets (images, icons)
├── public/                 # Public static files
└── tests/                  # Frontend test files
```

## Backend Structure (`/backend`)

```
backend/
├── src/
│   ├── controllers/        # API route controllers
│   │   ├── cityController.ts
│   │   ├── culturalController.ts
│   │   ├── translationController.ts
│   │   ├── trafficController.ts
│   │   └── foodController.ts
│   ├── services/           # Business logic services
│   │   ├── CityInfoService/
│   │   ├── CulturalGuideService/
│   │   ├── SlangTranslatorService/
│   │   ├── TrafficEstimatorService/
│   │   └── StreetFoodService/
│   ├── models/             # Database models (Mongoose schemas)
│   ├── middleware/         # Express middleware
│   ├── routes/             # API route definitions
│   ├── utils/              # Backend utilities
│   └── config/             # Configuration files
├── tests/                  # Backend test files
└── data/                   # Database seeds and migrations
```

## Shared Structure (`/shared`)

```
shared/
├── types/                  # Common TypeScript interfaces
│   ├── City.ts
│   ├── Cultural.ts
│   ├── Translation.ts
│   ├── Traffic.ts
│   └── Food.ts
├── constants/              # Shared constants
└── utils/                  # Cross-platform utilities
```

## Data Structure (`/data`)

```
data/
├── cities/                 # Maharashtra city data
├── cultural/               # Cultural content and traditions
├── translations/           # Translation dictionaries
├── food/                   # Street food database
└── seeds/                  # Database seed scripts
```

## Key Architectural Patterns

### Service Layer Organization
- Each major feature has its own service directory
- Services contain repositories, business logic, and external integrations
- Clear separation between data access and business logic

### Component Organization
- Feature-based component grouping
- Shared components in `/common` directory
- Each component directory includes related styles and tests

### API Structure
- RESTful endpoints grouped by feature domain
- Consistent naming: `/api/{feature}/{action}`
- Middleware for authentication, validation, and error handling

### Testing Organization
- Property-based tests alongside unit tests
- Test files mirror source structure
- Separate test utilities and fixtures

## File Naming Conventions

- **Components**: PascalCase (e.g., `CityCard.tsx`)
- **Services**: PascalCase with Service suffix (e.g., `CityInfoService.ts`)
- **Types**: PascalCase (e.g., `CityInfo.ts`)
- **Utilities**: camelCase (e.g., `formatDate.ts`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_ENDPOINTS.ts`)

## Import/Export Patterns

- Use barrel exports (`index.ts`) for clean imports
- Absolute imports from `src/` directory
- Group imports: external libraries, internal modules, relative imports
- Consistent export patterns across similar file types