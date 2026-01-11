// src/lib/constants.ts
// Centralized configuration constants used throughout the app

// App metadata
export const APP_NAME = 'Salon Booking System';
export const APP_DESCRIPTION = 'Book your perfect salon appointment';

// Time configuration
export const SLOT_DURATION_MINUTES = 30; // Each booking slot is 30 minutes
export const SALON_OPENING_HOUR = 9; // Opens at 9 AM
export const SALON_CLOSING_HOUR = 18; // Closes at 6 PM
export const BOOKING_ADVANCE_DAYS = 30; // Can book up to 30 days in advance

// Booking statuses
export const BOOKING_STATUSES = {
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
} as const;

// User roles
export const USER_ROLES = {
  CUSTOMER: 'customer',
  ADMIN: 'admin',
} as const;

// Messages
export const MESSAGES = {
  SUCCESS: 'Operation completed successfully',
  ERROR: 'Something went wrong. Please try again.',
  LOADING: 'Loading...',
  NOT_FOUND: 'Not found',
};
