// src/components/AdminAnalytics.tsx
// Admin dashboard analytics and statistics

'use client';

import { useEffect, useState } from 'react';
import {
  getAdminStats,
  AdminStats,
  getServiceStats,
  ServiceStats,
  getBookingDistribution,
} from '@/backend/controllers/admin.controller';
import { Card } from '@/frontend/components/ui';

/**
 * AdminAnalytics Component
 * Displays analytics, statistics, and business metrics
 */
export function AdminAnalytics() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [serviceStats, setServiceStats] = useState<ServiceStats[]>([]);
  const [bookingDist, setBookingDist] = useState<{
    confirmed: number;
    pending: number;
    completed: number;
    cancelled: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load analytics data on mount
   */
  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        setLoading(true);
        setError(null);

        const [adminStats, services, distribution] = await Promise.all([
          getAdminStats(),
          getServiceStats(),
          getBookingDistribution(),
        ]);

        setStats(adminStats);
        setServiceStats(services);
        setBookingDist(distribution);
      } catch (err) {
        console.error('Error loading analytics:', err);
        setError('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, []);

  /**
   * Calculate conversion rate
   */
  const conversionRate =
    stats && stats.confirmedBookings > 0
      ? Math.round(
          (stats.completedBookings / stats.confirmedBookings) * 100
        )
      : 0;

  /**
   * Calculate average booking value
   */
  const averageBookingValue =
    stats && stats.completedBookings > 0
      ? stats.totalRevenue / stats.completedBookings
      : 0;

  /**
   * Calculate cancellation rate
   */
  const cancellationRate =
    stats && stats.totalBookings > 0
      ? Math.round((stats.cancelledBookings / stats.totalBookings) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Loading State */}
      {loading && (
        <Card className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-3"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </Card>
      )}

      {/* Error State */}
      {error && !loading && (
        <Card className="p-4 bg-red-50 border border-red-200">
          <p className="text-red-700 text-sm">{error}</p>
        </Card>
      )}

      {!loading && stats && (
        <>
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Revenue */}
            <Card className="p-6 bg-linear-to-br from-green-50 to-green-100">
              <p className="text-green-600 text-sm font-medium">Total Revenue</p>
              <p className="text-4xl font-bold text-green-900 mt-2">
                ${stats.totalRevenue.toFixed(0)}
              </p>
              <p className="text-xs text-green-700 mt-2">
                From {stats.completedBookings} completed bookings
              </p>
            </Card>

            {/* Total Bookings */}
            <Card className="p-6 bg-linear-to-br from-blue-50 to-blue-100">
              <p className="text-blue-600 text-sm font-medium">Total Bookings</p>
              <p className="text-4xl font-bold text-blue-900 mt-2">
                {stats.totalBookings}
              </p>
              <p className="text-xs text-blue-700 mt-2">
                {stats.bookingsThisMonth} this month
              </p>
            </Card>

            {/* Average Value */}
            <Card className="p-6 bg-linear-to-br from-purple-50 to-purple-100">
              <p className="text-purple-600 text-sm font-medium">
                Avg. Booking Value
              </p>
              <p className="text-4xl font-bold text-purple-900 mt-2">
                ${averageBookingValue.toFixed(0)}
              </p>
              <p className="text-xs text-purple-700 mt-2">
                Per completed appointment
              </p>
            </Card>

            {/* Total Customers */}
            <Card className="p-6 bg-linear-to-br from-pink-50 to-pink-100">
              <p className="text-pink-600 text-sm font-medium">Total Customers</p>
              <p className="text-4xl font-bold text-pink-900 mt-2">
                {stats.totalCustomers}
              </p>
              <p className="text-xs text-pink-700 mt-2">
                Active customers
              </p>
            </Card>
          </div>

          {/* Booking Status Distribution */}
          {bookingDist && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Booking Status Distribution
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-blue-600">
                    {bookingDist.confirmed}
                  </p>
                  <p className="text-sm text-gray-600">Confirmed</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-yellow-600">
                    {bookingDist.pending}
                  </p>
                  <p className="text-sm text-gray-600">Pending</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-600">
                    {bookingDist.completed}
                  </p>
                  <p className="text-sm text-gray-600">Completed</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-red-600">
                    {bookingDist.cancelled}
                  </p>
                  <p className="text-sm text-gray-600">Cancelled</p>
                </div>
              </div>
            </Card>
          )}

          {/* Performance Metrics */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Performance Metrics
            </h3>
            <div className="space-y-4">
              {/* Conversion Rate */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-900">
                    Conversion Rate
                  </span>
                  <span className="text-lg font-bold text-green-600">
                    {conversionRate}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition"
                    style={{ width: `${conversionRate}%` }}
                  />
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  {stats.completedBookings} of {stats.confirmedBookings}{' '}
                  confirmed bookings completed
                </p>
              </div>

              {/* Cancellation Rate */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-900">
                    Cancellation Rate
                  </span>
                  <span className="text-lg font-bold text-red-600">
                    {cancellationRate}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-red-600 h-2 rounded-full transition"
                    style={{ width: `${cancellationRate}%` }}
                  />
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  {stats.cancelledBookings} of {stats.totalBookings} total
                  bookings cancelled
                </p>
              </div>

              {/* Booking Confirmation Rate */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-900">
                    Confirmation Rate
                  </span>
                  <span className="text-lg font-bold text-blue-600">
                    {stats.totalBookings > 0
                      ? Math.round(
                          (stats.confirmedBookings / stats.totalBookings) * 100
                        )
                      : 0}
                    %
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition"
                    style={{
                      width: `${
                        stats.totalBookings > 0
                          ? (stats.confirmedBookings / stats.totalBookings) *
                            100
                          : 0
                      }%`,
                    }}
                  />
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  {stats.confirmedBookings} of {stats.totalBookings} total
                  bookings confirmed
                </p>
              </div>
            </div>
          </Card>

          {/* Top Services */}
          {serviceStats.length > 0 && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Top Services
              </h3>
              <div className="space-y-3">
                {serviceStats.slice(0, 5).map((service) => (
                  <div
                    key={service.serviceId}
                    className="flex items-center justify-between pb-3 border-b border-gray-200 last:border-b-0"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {service.serviceName}
                      </p>
                      <p className="text-xs text-gray-600">
                        {service.bookingCount} bookings, ${' '}
                        {service.totalRevenue.toFixed(0)} revenue
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-pink-600">
                        {service.bookingCount}
                      </p>
                      <p className="text-xs text-gray-600">bookings</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
