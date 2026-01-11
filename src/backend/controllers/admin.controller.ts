// src/lib/admin.ts
// Admin-specific Firebase utilities and role checking

import {
  collection,
  getDocs,
  query,
  where,
  Query,
  DocumentData,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/backend/config/firebase';
import { Booking } from '@/backend/models/booking.model';
import { User } from 'firebase/auth';

/**
 * Admin user interface
 */
export interface AdminUser extends User {
  role: 'admin';
}

/**
 * Customer statistics
 */
export interface CustomerStats {
  id: string;
  name: string;
  email: string;
  phone?: string;
  totalAppointments: number;
  completedAppointments: number;
  totalSpent: number;
  joinDate: Date;
}

/**
 * Admin dashboard statistics
 */
export interface AdminStats {
  totalBookings: number;
  confirmedBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  totalCustomers: number;
  averageServicePrice: number;
  bookingsThisMonth: number;
}

/**
 * Service statistics
 */
export interface ServiceStats {
  serviceId: string;
  serviceName: string;
  bookingCount: number;
  totalRevenue: number;
  averagePrice: number;
}

/**
 * Check if user is an admin
 * @param userRole - The user's role from Firestore
 * @returns Boolean indicating if user is admin
 */
export function isAdmin(userRole?: string): boolean {
  return userRole === 'admin';
}

/**
 * Fetch all bookings (admin only)
 * @returns Array of all bookings
 */
export async function fetchAllBookings(): Promise<Booking[]> {
  try {
    const snapshot = await getDocs(collection(db, 'bookings'));
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      appointmentDate: doc.data().appointmentDate.toDate(),
    } as Booking));
  } catch (error) {
    console.error('Error fetching all bookings:', error);
    return [];
  }
}

/**
 * Fetch all customers with their statistics
 * @returns Array of customer statistics
 */
export async function fetchAllCustomers(): Promise<CustomerStats[]> {
  try {
    const usersSnapshot = await getDocs(collection(db, 'users'));
    const bookingsSnapshot = await getDocs(collection(db, 'bookings'));
    const bookings = bookingsSnapshot.docs.map((doc) => doc.data() as any);

    const customers: CustomerStats[] = usersSnapshot.docs
      .filter((doc) => doc.data().role === 'customer')
      .map((doc) => {
        const userData = doc.data();
        const userBookings = bookings.filter(
          (booking) => booking.userId === doc.id
        );
        const completedBookings = userBookings.filter(
          (b) => b.status === 'completed'
        );

        return {
          id: doc.id,
          name: userData.displayName || 'Unknown',
          email: userData.email || '',
          phone: userData.phone,
          totalAppointments: userBookings.length,
          completedAppointments: completedBookings.length,
          totalSpent: completedBookings.reduce(
            (sum: number, b: any) => sum + (b.price || 0),
            0
          ),
          joinDate: userData.createdAt?.toDate() || new Date(),
        };
      })
      .sort((a, b) => b.totalAppointments - a.totalAppointments);

    return customers;
  } catch (error) {
    console.error('Error fetching customers:', error);
    return [];
  }
}

/**
 * Get admin dashboard statistics
 * @returns Admin statistics
 */
export async function getAdminStats(): Promise<AdminStats> {
  try {
    const bookingsSnapshot = await getDocs(collection(db, 'bookings'));
    const servicesSnapshot = await getDocs(collection(db, 'services'));
    const usersSnapshot = await getDocs(collection(db, 'users'));

    const bookings = bookingsSnapshot.docs.map((doc) => doc.data() as any);
    const services = servicesSnapshot.docs.map((doc) => doc.data() as any);

    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const totalBookings = bookings.length;
    const confirmedBookings = bookings.filter(
      (b) => b.status === 'confirmed'
    ).length;
    const completedBookings = bookings.filter(
      (b) => b.status === 'completed'
    ).length;
    const cancelledBookings = bookings.filter(
      (b) => b.status === 'cancelled'
    ).length;
    const totalRevenue = bookings
      .filter((b) => b.status === 'completed')
      .reduce((sum: number, b: any) => sum + (b.price || 0), 0);

    const bookingsThisMonth = bookings.filter((b) => {
      const date = b.appointmentDate?.toDate?.() || new Date(b.appointmentDate);
      return date >= thisMonth && date <= now;
    }).length;

    const totalCustomers = usersSnapshot.docs.filter(
      (doc) => doc.data().role === 'customer'
    ).length;

    const averageServicePrice =
      services.length > 0
        ? services.reduce((sum: number, s: any) => sum + (s.price || 0), 0) /
          services.length
        : 0;

    return {
      totalBookings,
      confirmedBookings,
      completedBookings,
      cancelledBookings,
      totalRevenue,
      totalCustomers,
      averageServicePrice: Math.round(averageServicePrice * 100) / 100,
      bookingsThisMonth,
    };
  } catch (error) {
    console.error('Error getting admin stats:', error);
    return {
      totalBookings: 0,
      confirmedBookings: 0,
      completedBookings: 0,
      cancelledBookings: 0,
      totalRevenue: 0,
      totalCustomers: 0,
      averageServicePrice: 0,
      bookingsThisMonth: 0,
    };
  }
}

/**
 * Get service statistics
 * @returns Array of service statistics
 */
export async function getServiceStats(): Promise<ServiceStats[]> {
  try {
    const bookingsSnapshot = await getDocs(collection(db, 'bookings'));
    const servicesSnapshot = await getDocs(collection(db, 'services'));

    const bookings = bookingsSnapshot.docs.map((doc) => doc.data() as any);
    const services = servicesSnapshot.docs.map((doc) => ({
      id: doc.id,
      name: doc.data().name || '',
      price: doc.data().price || 0,
      ...doc.data(),
    }));

    const serviceStats: ServiceStats[] = services
      .map((service) => {
        const serviceBookings = bookings.filter(
          (b) => b.serviceId === service.id
        );
        const completedBookings = serviceBookings.filter(
          (b) => b.status === 'completed'
        );
        const totalRevenue = completedBookings.reduce(
          (sum: number, b: any) => sum + (b.price || 0),
          0
        );

        return {
          serviceId: service.id,
          serviceName: service.name,
          bookingCount: serviceBookings.length,
          totalRevenue,
          averagePrice:
            completedBookings.length > 0
              ? Math.round(
                  (totalRevenue / completedBookings.length) * 100
                ) / 100
              : service.price || 0,
        };
      })
      .sort((a, b) => b.bookingCount - a.bookingCount);

    return serviceStats;
  } catch (error) {
    console.error('Error getting service stats:', error);
    return [];
  }
}

/**
 * Get booking status distribution
 * @returns Object with status counts
 */
export async function getBookingDistribution(): Promise<{
  confirmed: number;
  pending: number;
  completed: number;
  cancelled: number;
}> {
  try {
    const snapshot = await getDocs(collection(db, 'bookings'));
    const bookings = snapshot.docs.map((doc) => doc.data() as any);

    return {
      confirmed: bookings.filter((b) => b.status === 'confirmed').length,
      pending: bookings.filter((b) => b.status === 'pending').length,
      completed: bookings.filter((b) => b.status === 'completed').length,
      cancelled: bookings.filter((b) => b.status === 'cancelled').length,
    };
  } catch (error) {
    console.error('Error getting booking distribution:', error);
    return {
      confirmed: 0,
      pending: 0,
      completed: 0,
      cancelled: 0,
    };
  }
}
