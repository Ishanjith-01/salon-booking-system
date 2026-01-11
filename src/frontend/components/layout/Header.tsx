// src/components/Header.tsx
// Navigation header component

'use client';

import Link from 'next/link';
import { useAuth } from '@/frontend/hooks/useAuth';
import { Button } from '@/frontend/components/ui/Button';
import { Container } from '@/frontend/components/ui/Container';
import { useState, useEffect } from 'react';

/**
 * Header component with navigation.
 * Shows logo, nav links, and user account button.
 * Button changes based on auth state (Login vs Logout).
 */
export function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      setMobileMenuOpen(false);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-100' 
        : 'bg-transparent'
    }`}>
      <Container>
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className={`text-2xl sm:text-3xl font-bold transition-colors ${
              scrolled ? 'text-transparent bg-clip-text bg-linear-to-r from-pink-600 to-purple-600' : 'text-white'
            }`}>
              ✨ SalonHub
            </span>
          </Link>

          {/* Navigation Links - Desktop */}
          <nav className="hidden md:flex gap-8">
            {[
              { href: '/', label: 'Home' },
              { href: '/services', label: 'Services' },
              { href: '/booking', label: 'Book Now' },
              ...(isAuthenticated ? [{ href: '/dashboard', label: 'Dashboard' }] : []),
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative font-medium transition-colors py-2 ${
                  scrolled ? 'text-gray-700 hover:text-pink-600' : 'text-white/90 hover:text-white'
                } after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-linear-to-r after:from-pink-500 after:to-purple-500 hover:after:w-full after:transition-all`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Auth Button - Desktop */}
          <div className="hidden md:flex gap-3 items-center">
            {isAuthenticated ? (
              <>
                <span className={`text-sm hidden lg:inline ${scrolled ? 'text-gray-600' : 'text-white/80'}`}>
                  {user?.email}
                </span>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleLogout}
                  className={scrolled ? '' : 'border-white text-white hover:bg-white/10'}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className={scrolled ? '' : 'border-white text-white hover:bg-white/10'}
                  >
                    Login
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button 
                    variant="primary" 
                    size="sm"
                    className="bg-linear-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 shadow-lg shadow-pink-500/25"
                  >
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`md:hidden p-2 rounded-lg transition ${
              scrolled ? 'hover:bg-gray-100 text-gray-700' : 'hover:bg-white/10 text-white'
            }`}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <span className="text-2xl">✕</span>
            ) : (
              <span className="text-2xl">☰</span>
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <nav className="md:hidden pb-4 space-y-2 bg-white rounded-xl shadow-xl mt-2 p-4 border border-gray-100">
            <Link href="/" className="block px-4 py-3 text-gray-700 hover:bg-linear-to-r hover:from-pink-50 hover:to-purple-50 rounded-lg transition font-medium">
              Home
            </Link>
            <Link href="/services" className="block px-4 py-3 text-gray-700 hover:bg-linear-to-r hover:from-pink-50 hover:to-purple-50 rounded-lg transition font-medium">
              Services
            </Link>
            <Link href="/booking" className="block px-4 py-3 text-gray-700 hover:bg-linear-to-r hover:from-pink-50 hover:to-purple-50 rounded-lg transition font-medium">
              Book Now
            </Link>
            {isAuthenticated && (
              <Link href="/dashboard" className="block px-4 py-3 text-gray-700 hover:bg-linear-to-r hover:from-pink-50 hover:to-purple-50 rounded-lg transition font-medium">
                Dashboard
              </Link>
            )}
            <div className="pt-3 border-t border-gray-200 mt-3 space-y-2">
              {isAuthenticated ? (
                <>
                  <div className="px-4 py-2 text-sm text-gray-600">
                    {user?.email}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition text-left font-medium"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="block px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition font-medium">
                    Login
                  </Link>
                  <Link href="/signup" className="block px-4 py-3 bg-linear-to-r from-pink-500 to-purple-600 text-white rounded-lg transition hover:from-pink-600 hover:to-purple-700 font-medium text-center">
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </Container>
    </header>
  );
}
