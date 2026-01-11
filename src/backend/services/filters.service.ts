// src/lib/filters.ts
// Advanced filtering and search utilities

import { Service } from '@/backend/models/service.model';
import { Booking } from '@/backend/models/booking.model';
import { Stylist } from '@/backend/models/stylist.model';
import { toDate } from '@/backend/config/firebase';

/**
 * Filter services by price range
 */
export function filterServicesByPrice(
  services: Service[],
  minPrice: number,
  maxPrice: number
): Service[] {
  return services.filter(
    (s) => s.price >= minPrice && s.price <= maxPrice
  );
}

/**
 * Filter services by duration range
 */
export function filterServicesByDuration(
  services: Service[],
  minDuration: number,
  maxDuration: number
): Service[] {
  return services.filter(
    (s) => s.duration >= minDuration && s.duration <= maxDuration
  );
}

/**
 * Search services by name or description
 */
export function searchServices(
  services: Service[],
  searchTerm: string
): Service[] {
  if (!searchTerm.trim()) return services;

  const term = searchTerm.toLowerCase();
  return services.filter(
    (s) =>
      s.name.toLowerCase().includes(term) ||
      s.description.toLowerCase().includes(term)
  );
}

/**
 * Filter bookings by date range
 */
export function filterBookingsByDateRange(
  bookings: Booking[],
  startDate: Date,
  endDate: Date
): Booking[] {
  return bookings.filter((b) => {
    const appointmentDate = toDate(b.appointmentDate);
    return appointmentDate >= startDate && appointmentDate <= endDate;
  });
}

/**
 * Filter bookings by status
 */
export function filterBookingsByStatus(
  bookings: Booking[],
  statuses: string[]
): Booking[] {
  return bookings.filter((b) => statuses.includes(b.status));
}

/**
 * Filter bookings by price range
 */
export function filterBookingsByPrice(
  bookings: Booking[],
  minPrice: number,
  maxPrice: number
): Booking[] {
  return bookings.filter(
    (b) => b.price >= minPrice && b.price <= maxPrice
  );
}

/**
 * Filter stylists by rating
 */
export function filterStylistsByRating(
  stylists: Stylist[],
  minRating: number
): Stylist[] {
  return stylists.filter((s) => s.rating >= minRating);
}

/**
 * Filter stylists by specialization
 */
export function filterStylistsBySpecialization(
  stylists: Stylist[],
  specialization: string
): Stylist[] {
  return stylists.filter((s) =>
    s.specializations.includes(specialization)
  );
}

/**
 * Filter available stylists
 */
export function filterAvailableStylists(stylists: Stylist[]): Stylist[] {
  return stylists.filter((s) => s.available);
}

/**
 * Sort services by price
 */
export function sortServicesByPrice(
  services: Service[],
  order: 'asc' | 'desc' = 'asc'
): Service[] {
  return [...services].sort((a, b) =>
    order === 'asc' ? a.price - b.price : b.price - a.price
  );
}

/**
 * Sort services by duration
 */
export function sortServicesByDuration(
  services: Service[],
  order: 'asc' | 'desc' = 'asc'
): Service[] {
  return [...services].sort((a, b) =>
    order === 'asc' ? a.duration - b.duration : b.duration - a.duration
  );
}

/**
 * Sort services by name
 */
export function sortServicesByName(
  services: Service[],
  order: 'asc' | 'desc' = 'asc'
): Service[] {
  return [...services].sort((a, b) =>
    order === 'asc'
      ? a.name.localeCompare(b.name)
      : b.name.localeCompare(a.name)
  );
}

/**
 * Sort stylists by rating
 */
export function sortStylistsByRating(
  stylists: Stylist[],
  order: 'asc' | 'desc' = 'desc'
): Stylist[] {
  return [...stylists].sort((a, b) =>
    order === 'asc' ? a.rating - b.rating : b.rating - a.rating
  );
}

/**
 * Sort stylists by experience
 */
export function sortStylistsByExperience(
  stylists: Stylist[],
  order: 'asc' | 'desc' = 'desc'
): Stylist[] {
  return [...stylists].sort((a, b) =>
    order === 'asc'
      ? a.yearsExperience - b.yearsExperience
      : b.yearsExperience - a.yearsExperience
  );
}

/**
 * Sort stylists by name
 */
export function sortStylistsByName(
  stylists: Stylist[],
  order: 'asc' | 'desc' = 'asc'
): Stylist[] {
  return [...stylists].sort((a, b) =>
    order === 'asc'
      ? a.name.localeCompare(b.name)
      : b.name.localeCompare(a.name)
  );
}

/**
 * Combine multiple filters (chainable)
 */
export function createServiceFilter(options: {
  searchTerm?: string;
  minPrice?: number;
  maxPrice?: number;
  minDuration?: number;
  maxDuration?: number;
  sortBy?: 'name' | 'price' | 'duration';
  sortOrder?: 'asc' | 'desc';
}) {
  return (services: Service[]): Service[] => {
    let filtered = services;

    // Apply search
    if (options.searchTerm) {
      filtered = searchServices(filtered, options.searchTerm);
    }

    // Apply price filter
    if (options.minPrice !== undefined && options.maxPrice !== undefined) {
      filtered = filterServicesByPrice(
        filtered,
        options.minPrice,
        options.maxPrice
      );
    }

    // Apply duration filter
    if (
      options.minDuration !== undefined &&
      options.maxDuration !== undefined
    ) {
      filtered = filterServicesByDuration(
        filtered,
        options.minDuration,
        options.maxDuration
      );
    }

    // Apply sorting
    const order = options.sortOrder || 'asc';
    switch (options.sortBy) {
      case 'price':
        filtered = sortServicesByPrice(filtered, order);
        break;
      case 'duration':
        filtered = sortServicesByDuration(filtered, order);
        break;
      case 'name':
      default:
        filtered = sortServicesByName(filtered, order);
        break;
    }

    return filtered;
  };
}

/**
 * Combine multiple filters for stylists (chainable)
 */
export function createStylistFilter(options: {
  minRating?: number;
  specialization?: string;
  onlyAvailable?: boolean;
  sortBy?: 'name' | 'rating' | 'experience';
  sortOrder?: 'asc' | 'desc';
}) {
  return (stylists: Stylist[]): Stylist[] => {
    let filtered = stylists;

    // Apply rating filter
    if (options.minRating !== undefined) {
      filtered = filterStylistsByRating(filtered, options.minRating);
    }

    // Apply specialization filter
    if (options.specialization) {
      filtered = filterStylistsBySpecialization(
        filtered,
        options.specialization
      );
    }

    // Apply availability filter
    if (options.onlyAvailable) {
      filtered = filterAvailableStylists(filtered);
    }

    // Apply sorting
    const order = options.sortOrder || 'asc';
    switch (options.sortBy) {
      case 'rating':
        filtered = sortStylistsByRating(filtered, order);
        break;
      case 'experience':
        filtered = sortStylistsByExperience(filtered, order);
        break;
      case 'name':
      default:
        filtered = sortStylistsByName(filtered, order);
        break;
    }

    return filtered;
  };
}
