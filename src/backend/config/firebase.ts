// src/lib/firebase.ts
// Firebase initialization and configuration
// This file initializes Firebase with your project credentials from environment variables

import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, Timestamp } from 'firebase/firestore';

// Firebase configuration from environment variables (.env.local)
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

/**
 * Initialize Firebase app.
 * We check if app already exists to prevent re-initialization (important for Next.js hot reload).
 * getApps() returns empty array if no apps initialized yet.
 */
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

/**
 * Firebase Authentication instance.
 * Use this for login, signup, password reset, etc.
 */
export const auth = getAuth(app);

/**
 * Firestore Database instance.
 * Use this for CRUD operations on collections: users, services, bookings, etc.
 */
export const db = getFirestore(app);

/**
 * Utility function to convert Firestore Timestamp to JavaScript Date
 * @param timestamp - Firestore Timestamp or Date
 * @returns JavaScript Date object
 */
export function toDate(timestamp: Timestamp | Date | undefined): Date {
  if (!timestamp) return new Date();
  if (timestamp instanceof Date) return timestamp;
  if (timestamp instanceof Timestamp) return timestamp.toDate();
  return new Date();
}

export default app;
