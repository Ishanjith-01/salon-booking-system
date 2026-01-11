// src/hooks/useAuth.ts
// Custom hook for easy access to authentication state
// Wraps the AuthContext useAuth hook with additional helper functions

import { useCallback } from 'react';
import { useAuth as useAuthContext } from '@/frontend/context/AuthContext';
import { loginUser, registerUser, logoutUser } from '@/backend/controllers/auth.controller';

/**
 * Custom hook for authentication operations.
 * Provides user state and auth functions in one hook.
 */
export function useAuth() {
  const { user, loading, error } = useAuthContext();

  /**
   * Register a new user
   */
  const register = useCallback(
    async (email: string, password: string, displayName: string) => {
      try {
        return await registerUser(email, password, displayName);
      } catch (err) {
        console.error('Registration failed:', err);
        throw err;
      }
    },
    []
  );

  /**
   * Login user
   */
  const login = useCallback(async (email: string, password: string) => {
    try {
      return await loginUser(email, password);
    } catch (err) {
      console.error('Login failed:', err);
      throw err;
    }
  }, []);

  /**
   * Logout user
   */
  const logout = useCallback(async () => {
    try {
      return await logoutUser();
    } catch (err) {
      console.error('Logout failed:', err);
      throw err;
    }
  }, []);

  /**
   * Check if user is logged in
   */
  const isAuthenticated = !!user;

  /**
   * Check if user is admin (will be implemented in Step 10)
   * For now, this is a placeholder
   */
  const isAdmin = false;

  return {
    user,
    loading,
    error,
    register,
    login,
    logout,
    isAuthenticated,
    isAdmin,
  };
}
