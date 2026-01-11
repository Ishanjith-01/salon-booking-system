// src/lib/stylist.ts
// Stylist management functions for CRUD operations

import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  doc,
  Timestamp,
  query,
  where,
} from 'firebase/firestore';
import { db } from '@/backend/config/firebase';

export interface Stylist {
  id: string;
  name: string;
  email: string;
  phone: string;
  specializations: string[]; // ['hair_cut', 'coloring', 'extensions', etc]
  bio: string;
  image: string;
  rating: number;
  totalReviews: number;
  yearsExperience: number;
  available: boolean;
  createdAt: Timestamp;
}

export interface StylistStats {
  id: string;
  name: string;
  specializations: string[];
  rating: number;
  totalReviews: number;
  totalAppointments: number;
  averageRating: number;
  completedAppointments: number;
}

/**
 * Add a new stylist to the system
 */
export async function addStylist(stylistData: Omit<Stylist, 'id' | 'createdAt'>) {
  const docRef = await addDoc(collection(db, 'stylists'), {
    ...stylistData,
    createdAt: Timestamp.now(),
  });
  return docRef.id;
}

/**
 * Update stylist information
 */
export async function updateStylist(
  stylistId: string,
  updates: Partial<Omit<Stylist, 'id' | 'createdAt'>>
) {
  const stylistRef = doc(db, 'stylists', stylistId);
  await updateDoc(stylistRef, updates);
}

/**
 * Delete a stylist from the system
 */
export async function deleteStylist(stylistId: string) {
  const stylistRef = doc(db, 'stylists', stylistId);
  await deleteDoc(stylistRef);
}

/**
 * Fetch all stylists
 */
export async function fetchAllStylists(): Promise<Stylist[]> {
  const snapshot = await getDocs(collection(db, 'stylists'));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  } as Stylist));
}

/**
 * Fetch available stylists
 */
export async function fetchAvailableStylists(): Promise<Stylist[]> {
  const q = query(collection(db, 'stylists'), where('available', '==', true));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  } as Stylist));
}

/**
 * Fetch stylists by specialization
 */
export async function fetchStylistsBySpecialization(specialization: string): Promise<Stylist[]> {
  const allStylists = await fetchAvailableStylists();
  return allStylists.filter((stylist) =>
    stylist.specializations.includes(specialization)
  );
}

/**
 * Get stylist by ID
 */
export async function getStylistById(stylistId: string): Promise<Stylist | null> {
  const stylists = await fetchAllStylists();
  return stylists.find((s) => s.id === stylistId) || null;
}

/**
 * Update stylist rating based on reviews
 */
export async function updateStylistRating(stylistId: string, newRating: number, newTotalReviews: number) {
  const stylistRef = doc(db, 'stylists', stylistId);
  await updateDoc(stylistRef, {
    rating: newRating,
    totalReviews: newTotalReviews,
  });
}

/**
 * Get stylist statistics including appointment counts
 */
export async function getStylistStats(): Promise<StylistStats[]> {
  const stylists = await fetchAllStylists();
  const bookingsSnapshot = await getDocs(collection(db, 'bookings'));
  const bookings = bookingsSnapshot.docs.map((doc) => doc.data());

  return stylists.map((stylist) => {
    const stylistBookings = bookings.filter((b) => b.stylistId === stylist.id);
    const completedBookings = stylistBookings.filter((b) => b.status === 'completed');

    return {
      id: stylist.id,
      name: stylist.name,
      specializations: stylist.specializations,
      rating: stylist.rating,
      totalReviews: stylist.totalReviews,
      totalAppointments: stylistBookings.length,
      completedAppointments: completedBookings.length,
      averageRating: stylist.totalReviews > 0 ? stylist.rating : 0,
    };
  });
}

/**
 * Get top rated stylists
 */
export async function getTopStylists(limit: number = 5): Promise<StylistStats[]> {
  const stats = await getStylistStats();
  return stats
    .sort((a, b) => {
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.totalReviews - a.totalReviews;
    })
    .slice(0, limit);
}
