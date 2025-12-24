import { Request, Response, NextFunction } from 'express';
import { ValidationError } from './errorHandler';

// Input sanitization utilities
export const sanitizeInput = (input: string): string => {
  if (typeof input !== 'string') return '';
  
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/['"]/g, '') // Remove quotes to prevent injection
    .substring(0, 1000); // Limit length
};

export const sanitizeQuery = (query: any): any => {
  const sanitized: any = {};
  
  for (const [key, value] of Object.entries(query)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeInput(value);
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map(v => typeof v === 'string' ? sanitizeInput(v) : v);
    } else {
      sanitized[key] = value;
    }
  }
  
  return sanitized;
};

// Validation middleware factories
export const validateRequired = (fields: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const missing: string[] = [];
    
    fields.forEach(field => {
      const value = req.body[field] || req.params[field] || req.query[field];
      if (!value || (typeof value === 'string' && value.trim() === '')) {
        missing.push(field);
      }
    });
    
    if (missing.length > 0) {
      throw new ValidationError(`Missing required fields: ${missing.join(', ')}`);
    }
    
    next();
  };
};

export const validateCityName = (req: Request, res: Response, next: NextFunction): void => {
  const cityName = req.params.name || req.body.name || req.query.name;
  
  if (!cityName) {
    throw new ValidationError('City name is required');
  }
  
  const sanitized = sanitizeInput(cityName as string);
  if (sanitized.length < 2) {
    throw new ValidationError('City name must be at least 2 characters long');
  }
  
  if (!/^[a-zA-Z\s\-']+$/.test(sanitized)) {
    throw new ValidationError('City name contains invalid characters');
  }
  
  // Update the request with sanitized value
  if (req.params.name) req.params.name = sanitized;
  if (req.body.name) req.body.name = sanitized;
  if (req.query.name) req.query.name = sanitized;
  
  next();
};

export const validateCoordinates = (req: Request, res: Response, next: NextFunction): void => {
  const { lat, lng } = req.query;
  
  if (!lat || !lng) {
    throw new ValidationError('Latitude and longitude are required');
  }
  
  const latitude = parseFloat(lat as string);
  const longitude = parseFloat(lng as string);
  
  if (isNaN(latitude) || isNaN(longitude)) {
    throw new ValidationError('Invalid latitude or longitude format');
  }
  
  if (latitude < -90 || latitude > 90) {
    throw new ValidationError('Latitude must be between -90 and 90');
  }
  
  if (longitude < -180 || longitude > 180) {
    throw new ValidationError('Longitude must be between -180 and 180');
  }
  
  // Add validated coordinates to request
  req.query.lat = latitude.toString();
  req.query.lng = longitude.toString();
  
  next();
};

export const validatePagination = (req: Request, res: Response, next: NextFunction): void => {
  const { limit, offset } = req.query;
  
  if (limit) {
    const limitNum = parseInt(limit as string);
    if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
      throw new ValidationError('Limit must be a number between 1 and 100');
    }
    req.query.limit = limitNum.toString();
  }
  
  if (offset) {
    const offsetNum = parseInt(offset as string);
    if (isNaN(offsetNum) || offsetNum < 0) {
      throw new ValidationError('Offset must be a non-negative number');
    }
    req.query.offset = offsetNum.toString();
  }
  
  next();
};

export const validateTranslationInput = (req: Request, res: Response, next: NextFunction): void => {
  const { text, sourceLanguage, targetLanguage } = req.body;
  
  if (!text || typeof text !== 'string' || text.trim() === '') {
    throw new ValidationError('Text to translate is required');
  }
  
  const sanitizedText = sanitizeInput(text);
  if (sanitizedText.length === 0) {
    throw new ValidationError('Text contains only invalid characters');
  }
  
  if (sanitizedText.length > 500) {
    throw new ValidationError('Text is too long (maximum 500 characters)');
  }
  
  const validLanguages = ['english', 'marathi', 'hindi'];
  if (sourceLanguage && !validLanguages.includes(sourceLanguage.toLowerCase())) {
    throw new ValidationError('Invalid source language');
  }
  
  if (targetLanguage && !validLanguages.includes(targetLanguage.toLowerCase())) {
    throw new ValidationError('Invalid target language');
  }
  
  req.body.text = sanitizedText;
  if (sourceLanguage) req.body.sourceLanguage = sourceLanguage.toLowerCase();
  if (targetLanguage) req.body.targetLanguage = targetLanguage.toLowerCase();
  
  next();
};

export const validateRouteInput = (req: Request, res: Response, next: NextFunction): void => {
  const { origin, destination } = req.body;
  
  if (!origin || !destination) {
    throw new ValidationError('Origin and destination are required');
  }
  
  // Validate origin coordinates
  if (!origin.lat || !origin.lng) {
    throw new ValidationError('Origin must have latitude and longitude');
  }
  
  const originLat = parseFloat(origin.lat);
  const originLng = parseFloat(origin.lng);
  
  if (isNaN(originLat) || isNaN(originLng)) {
    throw new ValidationError('Invalid origin coordinates');
  }
  
  // Validate destination coordinates
  if (!destination.lat || !destination.lng) {
    throw new ValidationError('Destination must have latitude and longitude');
  }
  
  const destLat = parseFloat(destination.lat);
  const destLng = parseFloat(destination.lng);
  
  if (isNaN(destLat) || isNaN(destLng)) {
    throw new ValidationError('Invalid destination coordinates');
  }
  
  // Update request with validated coordinates
  req.body.origin = { lat: originLat, lng: originLng };
  req.body.destination = { lat: destLat, lng: destLng };
  
  next();
};

export const validateSearchQuery = (req: Request, res: Response, next: NextFunction): void => {
  const { q } = req.query;
  
  if (!q || typeof q !== 'string' || q.trim() === '') {
    throw new ValidationError('Search query is required');
  }
  
  const sanitized = sanitizeInput(q);
  if (sanitized.length < 2) {
    throw new ValidationError('Search query must be at least 2 characters long');
  }
  
  if (sanitized.length > 100) {
    throw new ValidationError('Search query is too long (maximum 100 characters)');
  }
  
  req.query.q = sanitized;
  next();
};

// General request sanitization middleware
export const sanitizeRequest = (req: Request, res: Response, next: NextFunction): void => {
  // Sanitize query parameters
  if (req.query) {
    req.query = sanitizeQuery(req.query);
  }
  
  // Sanitize body parameters (for string fields)
  if (req.body && typeof req.body === 'object') {
    for (const [key, value] of Object.entries(req.body)) {
      if (typeof value === 'string') {
        req.body[key] = sanitizeInput(value);
      }
    }
  }
  
  next();
};