// src/lib/auth.ts
// Firebase Authentication functions
// Handles user registration, login, logout, and authentication state management

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User as FirebaseUser,
  updateProfile,
} from 'firebase/auth';
import { auth, db } from '@/backend/config/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { User } from '@/backend/models';

/**
 * Register a new user with email and password.
 * Creates a Firebase Auth account and a user document in Firestore.
 * @param email - User email
 * @param password - User password
 * @param displayName - User's full name
 * @returns Created user data
 */
export async function registerUser(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  try {
    // Step 1: Create Firebase Auth account
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    // Step 2: Update Firebase Auth profile with display name
    await updateProfile(firebaseUser, {
      displayName,
    });

    // Step 3: Create user document in Firestore "users" collection
    const userData: User = {
      id: firebaseUser.uid,
      email,
      displayName,
      role: 'customer', // New users are customers by default
      createdAt: new Date(),
    };

    await setDoc(doc(db, 'users', firebaseUser.uid), userData);

    return userData;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
}

/**
 * Login user with email and password.
 * @param email - User email
 * @param password - User password
 * @returns Firebase user object
 */
export async function loginUser(email: string, password: string): Promise<FirebaseUser> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

/**
 * Logout the current user.
 */
export async function logoutUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
}

/**
 * Get the current authenticated user.
 * Returns null if no user is logged in.
 */
export function getCurrentUser(): FirebaseUser | null {
  return auth.currentUser;
}

/**
 * Listen to authentication state changes.
 * Useful for updating app-wide user state when user logs in/out.
 * @param callback - Function called with user when auth state changes
 */
export function onAuthStateChange(
  callback: (user: FirebaseUser | null) => void
): () => void {
  return auth.onAuthStateChanged(callback);
}
