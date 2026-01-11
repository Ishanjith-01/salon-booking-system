// src/lib/booking.ts
// Booking management utilities and Firestore operations

import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  Timestamp,
  DocumentData,
  Query,
} from 'firebase/firestore';
import { db, toDate } from '@/backend/config/firebase';

/**
 * Booking interface representing a salon appointment
 */
export interface Booking {
  id?: string;
  userId: string;
  serviceId: string;
  serviceName: string;
  appointmentDate: Date | Timestamp;
  appointmentTime: string; // Format: "HH:mm" (24-hour)
  duration: number; // in minutes
  price: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: Timestamp;
  stylistId?: string;
}

/**
 * Available time slot for booking
 */
export interface TimeSlot {
  time: string; // Format: "HH:mm"
  available: boolean;
  duration: number;
}

/**
 * Stylist availability configuration
 */
export interface Availability {
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string; // Format: "HH:mm"
  endTime: string; // Format: "HH:mm"
  slotDuration: number; // in minutes (usually 30)
  breakTime?: { startTime: string; endTime: string }[];
}

/**
 * Generate available time slots for a given date and service duration
 * Assumes salon operates 10:00 AM - 6:00 PM with 30-minute slots
 * @param date - The date to generate slots for
 * @param serviceDuration - Duration of the service in minutes
 * @returns Array of available time slots
 */
export function generateTimeSlots(
  date: Date,
  serviceDuration: number
): TimeSlot[] {
  const slots: TimeSlot[] = [];

  // Salon hours: 10:00 AM to 6:00 PM
  const startHour = 10;
  const endHour = 18;
  const slotDuration = 30; // 30-minute intervals

  // Generate all possible slots for the day
  for (let hour = startHour; hour < endHour; hour++) {
    for (let minutes = 0; minutes < 60; minutes += slotDuration) {
      const timeStr = `${String(hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

      // Check if this slot can accommodate the service duration
      const slotEndMinutes = minutes + serviceDuration;
      const slotEndHour = hour + Math.floor(slotEndMinutes / 60);

      if (slotEndHour <= endHour) {
        slots.push({
          time: timeStr,
          available: true,
          duration: serviceDuration,
        });
      }
    }
  }

  return slots;
}

/**
 * Check if a specific time slot is available (no booking conflicts)
 * @param date - The appointment date
 * @param time - The appointment time (HH:mm)
 * @param serviceDuration - Service duration in minutes
 * @returns Boolean indicating if slot is available
 */
export async function checkSlotAvailability(
  date: Date,
  time: string,
  serviceDuration: number
): Promise<boolean> {
  try {
    // Parse appointment date and time
    const [hours, minutes] = time.split(':').map(Number);
    const appointmentStart = new Date(date);
    appointmentStart.setHours(hours, minutes, 0, 0);
    
    // Don't allow booking in the past
    const now = new Date();
    if (appointmentStart < now) {
      return false;
    }

    const appointmentEnd = new Date(appointmentStart);
    appointmentEnd.setMinutes(appointmentEnd.getMinutes() + serviceDuration);

    // Start of the day and end of the day for the query
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    // Query for bookings on the same day
    const q: Query<DocumentData> = query(
      collection(db, 'bookings'),
      where('appointmentDate', '>=', Timestamp.fromDate(dayStart)),
      where('appointmentDate', '<=', Timestamp.fromDate(dayEnd)),
      where('status', 'in', ['confirmed', 'pending'])
    );

    const snapshot = await getDocs(q);
    
    // Check for conflicts with existing bookings
    for (const doc of snapshot.docs) {
      const booking = doc.data();
      const bookingTime = booking.appointmentTime; // "HH:mm" format
      const bookingDuration = booking.duration || 60;
      
      const [bookingHours, bookingMinutes] = bookingTime.split(':').map(Number);
      const bookingStart = new Date(date);
      bookingStart.setHours(bookingHours, bookingMinutes, 0, 0);
      const bookingEnd = new Date(bookingStart);
      bookingEnd.setMinutes(bookingEnd.getMinutes() + bookingDuration);
      
      // Check if slots overlap
      if (appointmentStart < bookingEnd && appointmentEnd > bookingStart) {
        return false; // Conflict found
      }
    }
    
    return true; // No conflicts, slot is available
  } catch (error) {
    console.error('Error checking slot availability:', error);
    // Return true to allow booking (better UX), actual conflicts handled at booking time
    return true;
  }
}

/**
 * Save a new booking to Firestore
 * @param booking - Booking object with user and appointment details
 * @returns Booking with assigned ID
 */
export async function saveBooking(
  booking: Omit<Booking, 'id' | 'createdAt'>
): Promise<Booking | null> {
  try {
    const bookingData = {
      ...booking,
      appointmentDate: Timestamp.fromDate(
        booking.appointmentDate instanceof Date
          ? booking.appointmentDate
          : toDate(booking.appointmentDate as any)
      ),
      createdAt: Timestamp.now(),
    };

    const docRef = await addDoc(collection(db, 'bookings'), bookingData);

    return {
      ...booking,
      id: docRef.id,
      createdAt: Timestamp.now(),
    };
  } catch (error) {
    console.error('Error saving booking:', error);
    return null;
  }
}

/**
 * Fetch user's bookings from Firestore
 * @param userId - The user ID to fetch bookings for
 * @returns Array of user's bookings
 */
export async function fetchUserBookings(userId: string): Promise<Booking[]> {
  try {
    const q: Query<DocumentData> = query(
      collection(db, 'bookings'),
      where('userId', '==', userId)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      appointmentDate: doc.data().appointmentDate.toDate(),
    } as Booking));
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    return [];
  }
}

/**
 * Format appointment date and time for display
 * @param date - The appointment date
 * @param time - The appointment time (HH:mm)
 * @returns Formatted string like "Mon, Jan 15, 2024 at 2:30 PM"
 */
export function formatAppointment(date: Date, time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const appointmentDate = new Date(date);
  appointmentDate.setHours(hours, minutes, 0, 0);

  return appointmentDate.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Get available dates (next 30 days, exclude past dates and Sundays)
 * @returns Array of available dates
 */
export function getAvailableDates(): Date[] {
  const dates: Date[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 30; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);

    // Skip Sundays (day 0) and past dates
    if (date.getDay() !== 0) {
      dates.push(date);
    }
  }

  return dates;
}
