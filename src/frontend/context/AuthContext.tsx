// src/context/AuthContext.tsx
// Global authentication state management using React Context
// Tracks current user login state across the entire app

'use client'; // This is a client component (needs access to React hooks)

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChange, logoutUser } from '@/backend/controllers/auth.controller';

/**
 * AuthContext interface defines the shape of our auth state
 */
interface AuthContextType {
  user: FirebaseUser | null; // Current logged-in user or null
  loading: boolean; // True while checking auth state
  error: Error | null; // Any auth-related errors
  logout: () => Promise<void>; // Function to logout user
}

/**
 * Create the auth context with default values
 */
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * AuthProvider component wraps your app and provides auth state to all children.
 * Place this at the root of your app (in layout.tsx).
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // Listen to Firebase auth state changes
    const unsubscribe = onAuthStateChange((firebaseUser) => {
      try {
        setUser(firebaseUser); // Update user state when login/logout happens
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Auth error'));
        setLoading(false);
      }
    });

    // Cleanup listener when component unmounts
    return unsubscribe;
  }, []);

  const value: AuthContextType = {
    user,
    loading,
    error,
    logout: logoutUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to access auth state anywhere in your app.
 * Usage: const { user, loading } = useAuth();
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
