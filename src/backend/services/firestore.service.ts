// src/lib/firestore.ts
// Firestore database operations
// Handles all CRUD operations for collections: services, bookings, availability, etc.

import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  Timestamp,
  Query,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from '@/backend/config/firebase';
import { Service, Booking, Availability, Stylist } from '@/backend/models';

// ========== SERVICES ==========

/**
 * Get all available services for the salon.
 * @returns Array of all services
 */
export async function getServices(): Promise<Service[]> {
  try {
    const q = query(collection(db, 'services'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      ...(doc.data() as Omit<Service, 'id'>),
      id: doc.id,
    }));
  } catch (error) {
    console.error('Error fetching services:', error);
    throw error;
  }
}

/**
 * Get a single service by ID.
 * @param serviceId - Service document ID
 * @returns Service data or null if not found
 */
export async function getServiceById(serviceId: string): Promise<Service | null> {
  try {
    const docSnap = await getDoc(doc(db, 'services', serviceId));
    if (!docSnap.exists()) return null;
    return { ...(docSnap.data() as Omit<Service, 'id'>), id: docSnap.id };
  } catch (error) {
    console.error('Error fetching service:', error);
    throw error;
  }
}

/**
 * Add a new service to the salon (Admin only).
 * @param service - Service data (without id)
 * @returns Service ID
 */
export async function addService(service: Omit<Service, 'id'>): Promise<string> {
  try {
    const newDocRef = doc(collection(db, 'services'));
    await setDoc(newDocRef, {
      ...service,
      createdAt: Timestamp.now(),
    });
    return newDocRef.id;
  } catch (error) {
    console.error('Error adding service:', error);
    throw error;
  }
}

/**
 * Update a service (Admin only).
 * @param serviceId - Service document ID
 * @param updates - Partial service data to update
 */
export async function updateService(
  serviceId: string,
  updates: Partial<Omit<Service, 'id' | 'createdAt'>>
): Promise<void> {
  try {
    await updateDoc(doc(db, 'services', serviceId), updates);
  } catch (error) {
    console.error('Error updating service:', error);
    throw error;
  }
}

/**
 * Delete a service (Admin only).
 * @param serviceId - Service document ID
 */
export async function deleteService(serviceId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (error) {
    console.error('Error deleting service:', error);
    throw error;
  }
}

// ========== BOOKINGS ==========

/**
 * Get all bookings for a specific user.
 * @param userId - User document ID
 * @returns Array of user's bookings
 */
export async function getUserBookings(userId: string): Promise<Booking[]> {
  try {
    const q = query(collection(db, 'bookings'), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      ...(doc.data() as Omit<Booking, 'id'>),
      id: doc.id,
      date: (doc.data().date as Timestamp).toDate(),
    }));
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    throw error;
  }
}

/**
 * Get all bookings (Admin only).
 * Optional filter by date or status.
 * @param constraints - Optional Firestore query constraints
 * @returns Array of all bookings
 */
export async function getAllBookings(...constraints: QueryConstraint[]): Promise<Booking[]> {
  try {
    const q = query(collection(db, 'bookings'), ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      ...(doc.data() as Omit<Booking, 'id'>),
      id: doc.id,
      date: (doc.data().date as Timestamp).toDate(),
    }));
  } catch (error) {
    console.error('Error fetching bookings:', error);
    throw error;
  }
}

/**
 * Create a new booking.
 * @param booking - Booking data (without id)
 * @returns Booking ID
 */
export async function createBooking(booking: Omit<Booking, 'id'>): Promise<string> {
  try {
    const newDocRef = doc(collection(db, 'bookings'));
    await setDoc(newDocRef, {
      ...booking,
      date: Timestamp.fromDate(booking.date),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return newDocRef.id;
  } catch (error) {
    console.error('Error creating booking:', error);
    throw error;
  }
}

/**
 * Update booking status (e.g., cancel a booking).
 * @param bookingId - Booking document ID
 * @param status - New status
 */
export async function updateBookingStatus(
  bookingId: string,
  status: 'confirmed' | 'cancelled' | 'completed'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating booking:', error);
    throw error;
  }
}

/**
 * Get bookings for a specific date and service to check availability.
 * @param serviceId - Service ID
 * @param date - Date to check
 * @returns Array of bookings for that date and service
 */
export async function getBookingsByServiceAndDate(
  serviceId: string,
  date: Date
): Promise<Booking[]> {
  try {
    // Create date range (entire day)
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const q = query(
      collection(db, 'bookings'),
      where('serviceId', '==', serviceId),
      where('date', '>=', Timestamp.fromDate(dayStart)),
      where('date', '<=', Timestamp.fromDate(dayEnd)),
      where('status', '!=', 'cancelled')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      ...(doc.data() as Omit<Booking, 'id'>),
      id: doc.id,
      date: (doc.data().date as Timestamp).toDate(),
    }));
  } catch (error) {
    console.error('Error fetching bookings:', error);
    throw error;
  }
}

// ========== AVAILABILITY ==========

/**
 * Get available time slots for a date.
 * @param date - Date to check availability
 * @returns Array of available slots
 */
export async function getAvailableSlots(date: Date): Promise<Availability[]> {
  try {
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const q = query(
      collection(db, 'availability'),
      where('date', '>=', Timestamp.fromDate(dayStart)),
      where('date', '<=', Timestamp.fromDate(dayEnd)),
      where('isBooked', '==', false)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      ...(doc.data() as Omit<Availability, 'id'>),
      id: doc.id,
      date: (doc.data().date as Timestamp).toDate(),
    }));
  } catch (error) {
    console.error('Error fetching available slots:', error);
    throw error;
  }
}

// ========== STYLISTS ==========

/**
 * Get all active stylists.
 * @returns Array of stylists
 */
export async function getStylists(): Promise<Stylist[]> {
  try {
    const q = query(collection(db, 'stylists'), where('isActive', '==', true));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      ...(doc.data() as Omit<Stylist, 'id'>),
      id: doc.id,
    }));
  } catch (error) {
    console.error('Error fetching stylists:', error);
    throw error;
  }
}
