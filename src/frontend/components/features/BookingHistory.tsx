// src/components/BookingHistory.tsx
// Shows past appointments and cancelled bookings

'use client';

import { useEffect, useState } from 'react';
import { Booking, fetchUserBookings } from '@/backend/models/booking.model';
import { toDate } from '@/backend/config/firebase';
import { AppointmentCard } from './AppointmentCard';
import { Card } from '@/frontend/components/ui';

interface BookingHistoryProps {
  userId: string;
}

/**
 * BookingHistory Component
 * Displays past appointments and cancelled bookings
 */
export function BookingHistory({ userId }: BookingHistoryProps) {
  const [appointments, setAppointments] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'completed' | 'cancelled'>(
    'all'
  );

  /**
   * Load user's past appointments on component mount
   */
  useEffect(() => {
    const loadAppointments = async () => {
      try {
        setLoading(true);
        setError(null);

        const allBookings = await fetchUserBookings(userId);

        // Filter for past appointments or cancelled
        const now = new Date();
        const pastBookings = allBookings
          .filter((booking) => {
            const appointmentDate = toDate(booking.appointmentDate);
            const [hours, minutes] = booking.appointmentTime.split(':').map(Number);
            appointmentDate.setHours(hours, minutes, 0, 0);

            return (
              appointmentDate < now ||
              booking.status === 'cancelled'
            );
          })
          .sort((a, b) => {
            const dateA = toDate(a.appointmentDate);
            const dateB = toDate(b.appointmentDate);
            const [hoursA, minutesA] = a.appointmentTime.split(':').map(Number);
            const [hoursB, minutesB] = b.appointmentTime.split(':').map(Number);
            dateA.setHours(hoursA, minutesA);
            dateB.setHours(hoursB, minutesB);
            return dateB.getTime() - dateA.getTime(); // Most recent first
          });

        setAppointments(pastBookings);
      } catch (err) {
        console.error('Error loading appointment history:', err);
        setError('Failed to load appointment history. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadAppointments();
  }, [userId]);

  /**
   * Filter appointments based on selected filter
   */
  const filteredAppointments = appointments.filter((apt) => {
    if (filter === 'all') return true;
    return apt.status === filter;
  });

  /**
   * Calculate statistics
   */
  const stats = {
    total: appointments.length,
    completed: appointments.filter((a) => a.status === 'completed').length,
    cancelled: appointments.filter((a) => a.status === 'cancelled').length,
  };

  /**
   * Calculate total spent
   */
  const totalSpent = appointments
    .filter((a) => a.status === 'completed')
    .reduce((sum, apt) => sum + apt.price, 0);

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      {!loading && appointments.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4 bg-linear-to-br from-blue-50 to-blue-100">
            <p className="text-blue-600 text-sm font-medium">Total Visits</p>
            <p className="text-2xl font-bold text-blue-900">{stats.total}</p>
          </Card>
          <Card className="p-4 bg-linear-to-br from-green-50 to-green-100">
            <p className="text-green-600 text-sm font-medium">Completed</p>
            <p className="text-2xl font-bold text-green-900">
              {stats.completed}
            </p>
          </Card>
          <Card className="p-4 bg-linear-to-br from-purple-50 to-purple-100">
            <p className="text-purple-600 text-sm font-medium">Total Spent</p>
            <p className="text-2xl font-bold text-purple-900">
              ${totalSpent.toFixed(2)}
            </p>
          </Card>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <Card className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-3"></div>
          <p className="text-gray-600">Loading your history...</p>
        </Card>
      )}

      {/* Error State */}
      {error && !loading && (
        <Card className="p-4 bg-red-50 border border-red-200">
          <p className="text-red-700 text-sm">{error}</p>
        </Card>
      )}

      {/* Empty State */}
      {!loading && appointments.length === 0 && !error && (
        <Card className="p-8 text-center">
          <div className="text-4xl mb-3">📚</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            No Appointment History
          </h3>
          <p className="text-gray-600">
            You haven't had any appointments yet. Start by booking a service!
          </p>
        </Card>
      )}

      {/* Filter Buttons */}
      {!loading && appointments.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {['all', 'completed', 'cancelled'].map((filterOption) => (
            <button
              key={filterOption}
              onClick={() => setFilter(filterOption as typeof filter)}
              className={`px-4 py-2 rounded-lg font-medium transition text-sm ${
                filter === filterOption
                  ? 'bg-pink-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {filterOption === 'all'
                ? 'All'
                : filterOption.charAt(0).toUpperCase() + filterOption.slice(1)}
              {' '}
              {filterOption === 'all'
                ? `(${stats.total})`
                : filterOption === 'completed'
                  ? `(${stats.completed})`
                  : `(${stats.cancelled})`}
            </button>
          ))}
        </div>
      )}

      {/* Appointments List */}
      <div className="space-y-4">
        {!loading && filteredAppointments.length > 0 ? (
          filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              booking={appointment}
              showCancelButton={false}
            />
          ))
        ) : !loading && appointments.length > 0 ? (
          <Card className="p-8 text-center">
            <p className="text-gray-600">
              No {filter !== 'all' ? filter : ''} appointments to display.
            </p>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
