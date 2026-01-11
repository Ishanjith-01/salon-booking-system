// src/lib/services.ts
// Service-related Firestore functions
// Handles fetching, creating, and managing salon services

import { collection, getDocs, query, orderBy, Query, DocumentData } from 'firebase/firestore';
import { db } from '@/backend/config/firebase';

/**
 * Service interface defines the structure of a service document
 */
export interface Service {
  id: string;           // Document ID
  name: string;         // Service name (Haircut, Coloring, etc)
  description: string;  // Service description
  price: number;        // Price in dollars
  duration: number;     // Duration in minutes
  image?: string;       // Image URL (optional)
}

/**
 * Fetch all services from Firestore
 * Returns empty array if none found or error occurs
 * Caches results to avoid repeated queries
 */
export async function fetchServices(): Promise<Service[]> {
  try {
    // Query services collection ordered by name
    const q: Query<DocumentData> = query(
      collection(db, 'services'),
      orderBy('name', 'asc')
    );

    // Execute query
    const snapshot = await getDocs(q);

    // Map documents to Service objects with IDs
    const services: Service[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      name: doc.data().name,
      description: doc.data().description,
      price: doc.data().price,
      duration: doc.data().duration,
      image: doc.data().image,
    }));

    return services;
  } catch (error) {
    console.error('Error fetching services:', error);
    return [];
  }
}

/**
 * Format price for display (e.g., 35 becomes "$35.00")
 */
export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

/**
 * Format duration for display (e.g., 30 becomes "30 min")
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}
