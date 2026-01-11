// src/app/admin/page.tsx
// Admin dashboard with full system management and analytics

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/frontend/hooks/useAuth';
import { Header, Footer } from '@/frontend/components/layout';
import {
  AllAppointments,
  ManageServices,
  CustomerList,
  AdminAnalytics,
  ManageStylists,
} from '@/frontend/components/features';
import { Container } from '@/frontend/components/ui';
import { db } from '@/backend/config/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { isAdmin } from '@/backend/controllers/admin.controller';

/**
 * Admin Dashboard Page
 * Comprehensive system management for salon administrators
 */
function AdminDashboardContent() {
  const router = useRouter();
  const { user } = useAuth();
  const [userRole, setUserRole] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    'analytics' | 'appointments' | 'services' | 'stylists' | 'customers'
  >('analytics');

  /**
   * Check if user is admin on mount
   */
  useEffect(() => {
    const checkAdminRole = async () => {
      if (!user?.uid) {
        router.push('/');
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        const role = userDoc.data()?.role;
        setUserRole(role);

        if (!isAdmin(role)) {
          router.push('/dashboard');
        }
      } catch (error) {
        console.error('Error checking admin role:', error);
        router.push('/');
      } finally {
        setLoading(false);
      }
    };

    checkAdminRole();
  }, [user, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin(userRole)) {
    return null;
  }

  /**
   * Tab configuration
   */
  const tabs = [
    {
      id: 'analytics' as const,
      label: 'Analytics',
      icon: '📊',
      description: 'Business metrics',
    },
    {
      id: 'appointments' as const,
      label: 'Appointments',
      icon: '📅',
      description: 'All bookings',
    },
    {
      id: 'services' as const,
      label: 'Services',
      icon: '✨',
      description: 'Manage services',
    },
    {
      id: 'customers' as const,
      label: 'Customers',
      icon: '👥',
      description: 'Customer data',
    },
    {
      id: 'stylists' as const,
      label: 'Stylists',
      icon: '💆',
      description: 'Manage stylists',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      {/* Admin Hero Section */}
      <section className="relative pt-32 pb-12 bg-linear-to-br from-gray-900 via-purple-900 to-pink-900">
        <div className="absolute inset-0 bg-[url('/images/Backgroundpatterns.jpg.jpg')] opacity-5" />
        <Container className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-pink-500/20 text-pink-300 rounded-full text-sm font-medium mb-4 border border-pink-500/30">
                <span className="w-2 h-2 bg-pink-400 rounded-full animate-pulse" />
                Admin Access
              </span>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                Admin Dashboard
              </h1>
              <p className="text-gray-400">
                Manage your salon business and appointments
              </p>
            </div>
            <div className="text-right hidden md:block">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl px-6 py-4 border border-white/20">
                <p className="text-white/60 text-sm">Logged in as</p>
                <p className="font-medium text-white">
                  {user?.displayName || 'Administrator'}
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <main className="flex-1 py-12 -mt-8">
        <Container>
          {/* Tab Navigation */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 mb-8 overflow-hidden">
            <div className="grid grid-cols-2 md:grid-cols-5 border-b border-gray-100">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-5 font-medium transition text-center border-b-2 ${
                    activeTab === tab.id
                      ? 'border-pink-500 text-pink-600 bg-linear-to-t from-pink-50 to-white'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-2xl mb-1 block">{tab.icon}</span>
                  <span className="block text-sm font-semibold">{tab.label}</span>
                  <span className="text-xs text-gray-500 hidden md:block">
                    {tab.description}
                  </span>
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-8">
              {/* Analytics Tab */}
              {activeTab === 'analytics' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">
                    Business Analytics
                  </h2>
                  <AdminAnalytics />
                </div>
              )}

              {/* Appointments Tab */}
              {activeTab === 'appointments' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">
                    All Appointments
                  </h2>
                  <AllAppointments />
                </div>
              )}

              {/* Services Tab */}
              {activeTab === 'services' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">
                    Manage Services
                  </h2>
                  <ManageServices />
                </div>
              )}

              {/* Customers Tab */}
              {activeTab === 'customers' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">
                    Customer Management
                  </h2>
                  <CustomerList />
                </div>
              )}

              {/* Stylists Tab */}
              {activeTab === 'stylists' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">
                    Stylist Management
                  </h2>
                  <ManageStylists />
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <a
              href="/"
              className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition"
            >
              <p className="text-xl mb-2">🏠</p>
              <h3 className="font-semibold text-gray-900 mb-1">
                View Public Site
              </h3>
              <p className="text-sm text-gray-600">
                See how customers experience your site
              </p>
            </a>

            <a
              href="/services"
              className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition"
            >
              <p className="text-xl mb-2">✨</p>
              <h3 className="font-semibold text-gray-900 mb-1">
                Browse Services
              </h3>
              <p className="text-sm text-gray-600">
                View all services as a customer
              </p>
            </a>

            <a
              href="/dashboard"
              className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition"
            >
              <p className="text-xl mb-2">📋</p>
              <h3 className="font-semibold text-gray-900 mb-1">
                User Dashboard
              </h3>
              <p className="text-sm text-gray-600">
                View user dashboard experience
              </p>
            </a>
          </div>

          {/* Admin Resources */}
          <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
            <h3 className="font-semibold text-blue-900 mb-3">
              📚 Admin Resources
            </h3>
            <ul className="space-y-2 text-blue-800 text-sm">
              <li>
                • <strong>Analytics:</strong> View revenue, bookings, and
                conversion metrics
              </li>
              <li>
                • <strong>Appointments:</strong> Manage all bookings and update
                statuses
              </li>
              <li>
                • <strong>Services:</strong> Add, edit, or delete salon services
              </li>
              <li>
                • <strong>Customers:</strong> Track customer spending and
                booking patterns
              </li>
              <li>
                • <strong>Stylists:</strong> Manage stylist profiles, ratings,
                and specializations
              </li>
            </ul>
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
}

export default AdminDashboardContent;
