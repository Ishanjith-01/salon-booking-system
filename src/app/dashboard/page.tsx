'use client';

import { useState } from 'react';
import { useAuth } from '@/frontend/hooks/useAuth';
import { Header, Footer } from '@/frontend/components/layout';
import {
  ProtectedRoute,
  UpcomingAppointments,
  BookingHistory,
  UserProfile,
} from '@/frontend/components/features';
import { Container } from '@/frontend/components/ui';

/**
 * Dashboard Page
 * Protected page for managing appointments, viewing history, and editing profile
 * Only accessible to authenticated users
 */
function DashboardContent() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history' | 'profile'>(
    'upcoming'
  );

  if (!user) {
    return null; // ProtectedRoute will handle redirect
  }

  /**
   * Handle logout
   */
  const handleLogout = async () => {
    try {
      await logout();
      window.location.href = '/';
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  /**
   * Tab configuration
   */
  const tabs = [
    {
      id: 'upcoming' as const,
      label: 'Upcoming',
      icon: '📅',
      description: 'Next 7 days',
    },
    {
      id: 'history' as const,
      label: 'History',
      icon: '📚',
      description: 'Past appointments',
    },
    {
      id: 'profile' as const,
      label: 'Profile',
      icon: '👤',
      description: 'Account settings',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative pt-32 pb-12 bg-linear-to-br from-gray-900 via-gray-800 to-purple-900">
        <div className="absolute inset-0 bg-[url('/images/Backgroundpatterns.jpg.jpg')] opacity-5" />
        <Container className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-pink-400 font-medium mb-2">Welcome back,</p>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                {user.displayName || 'Guest'}
              </h1>
              <p className="text-gray-400">
                {user.email}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition border border-white/20"
            >
              Logout
            </button>
          </div>
        </Container>
      </section>

      <main className="flex-1 py-12 -mt-8">
        <Container>
          {/* Tab Navigation */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 mb-8 overflow-hidden">
            <div className="flex border-b border-gray-100">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 px-6 py-5 font-medium transition text-center ${
                    activeTab === tab.id
                      ? 'border-b-2 border-pink-500 text-pink-600 bg-linear-to-t from-pink-50 to-white'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-lg mb-1 block">{tab.icon}</span>
                  <span className="block text-sm">{tab.label}</span>
                  <span className="text-xs text-gray-500">{tab.description}</span>
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {/* Upcoming Appointments Tab */}
              {activeTab === 'upcoming' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">
                    Your Upcoming Appointments
                  </h2>
                  <UpcomingAppointments userId={user.uid} />
                </div>
              )}

              {/* Booking History Tab */}
              {activeTab === 'history' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">
                    Appointment History
                  </h2>
                  <BookingHistory userId={user.uid} />
                </div>
              )}

              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">
                    Account Settings
                  </h2>
                  <UserProfile user={user} />
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <a
              href="/services"
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition"
            >
              <p className="text-2xl mb-2">✨</p>
              <h3 className="font-semibold text-gray-900 mb-1">
                Browse Services
              </h3>
              <p className="text-sm text-gray-600">
                View all salon services and book a new appointment
              </p>
            </a>

            <a
              href="/"
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition"
            >
              <p className="text-2xl mb-2">🏠</p>
              <h3 className="font-semibold text-gray-900 mb-1">Back to Home</h3>
              <p className="text-sm text-gray-600">
                Return to the home page for more information
              </p>
            </a>
          </div>

          {/* Help Section */}
          <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
            <h3 className="font-semibold text-blue-900 mb-2">Need Help?</h3>
            <p className="text-blue-800 text-sm mb-3">
              Have questions about your appointments or account?
            </p>
            <p className="text-blue-700 text-sm">
              📧 Contact us: info@salonbooking.com | 📱 Call: (555) 123-4567
            </p>
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
}

/**
 * Export the component wrapped in ProtectedRoute
 * Users must be logged in to access the dashboard
 */
export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
