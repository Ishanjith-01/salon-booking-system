'use client'; // Client component - uses hooks and Firebase

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { loginUser } from '@/backend/controllers/auth.controller';
import { Button } from '@/frontend/components/ui';

/**
 * Login Page Component
 * Handles user login with email and password
 * Includes form validation and error handling
 */
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /**
   * Handle form submission
   * Validates input, calls loginUser function, and redirects on success
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validation
      if (!email.trim() || !password.trim()) {
        setError('Please fill in all fields');
        setLoading(false);
        return;
      }

      if (!email.includes('@')) {
        setError('Please enter a valid email address');
        setLoading(false);
        return;
      }

      // Attempt login
      await loginUser(email, password);

      // Clear form and redirect to dashboard
      setEmail('');
      setPassword('');
      router.push('/dashboard');
    } catch (err: any) {
      // Handle Firebase errors with user-friendly messages
      const errorCode = err.code || '';
      if (errorCode.includes('user-not-found')) {
        setError('No account found with this email address');
      } else if (errorCode.includes('wrong-password')) {
        setError('Incorrect password. Please try again');
      } else if (errorCode.includes('too-many-requests')) {
        setError('Too many login attempts. Please try again later');
      } else {
        setError(err.message || 'Login failed. Please try again');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Welcome Back</h2>
        <p className="text-gray-600 text-sm mt-1">Sign in to your account</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email Field */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition text-gray-900 placeholder-gray-400 bg-white"
            disabled={loading}
          />
        </div>

        {/* Password Field */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition text-gray-900 placeholder-gray-400 bg-white"
            disabled={loading}
          />
        </div>

        {/* Login Button */}
        <Button
          type="submit"
          disabled={loading}
          className="w-full"
          variant="primary"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">or</span>
        </div>
      </div>

      {/* Sign Up Link */}
      <p className="text-center text-gray-600 text-sm">
        Don't have an account?{' '}
        <Link
          href="/signup"
          className="text-pink-600 font-medium hover:text-pink-700 transition"
        >
          Sign up here
        </Link>
      </p>
    </div>
  );
}
