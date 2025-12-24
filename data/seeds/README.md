# Database Seed Scripts

This directory contains scripts to populate the database with initial data:

- `seedCities.ts` - Populate city information
- `seedCultural.ts` - Load cultural content
- `seedTranslations.ts` - Import translation dictionaries
- `seedFood.ts` - Load street food database
- `seedAll.ts` - Run all seed scripts

## Usage

Run seed scripts from the backend directory:
```bash
npm run db:seed
```

Individual seeds can be run by importing and executing specific seed functions.