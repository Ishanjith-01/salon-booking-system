// src/components/UpcomingAppointments.tsx
// Shows upcoming appointments for the next 7 days

'use client';

import { useEffect, useState } from 'react';
import { Booking, fetchUserBookings } from '@/backend/models/booking.model';
import { toDate } from '@/backend/config/firebase';
import { AppointmentCard } from './AppointmentCard';
import { Card } from '@/frontend/components/ui';

interface UpcomingAppointmentsProps {
  userId: string;
  onAppointmentCancelled?: (bookingId: string) => void;
}

/**
 * UpcomingAppointments Component
 * Displays appointments scheduled for the next 7 days
 */
export function UpcomingAppointments({
  userId,
  onAppointmentCancelled,
}: UpcomingAppointmentsProps) {
  const [appointments, setAppointments] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load user's upcoming appointments on component mount
   */
  useEffect(() => {
    const loadAppointments = async () => {
      try {
        setLoading(true);
        setError(null);

        const allBookings = await fetchUserBookings(userId);

        // Filter for upcoming appointments in next 7 days
        const now = new Date();
        const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

        const upcomingBookings = allBookings
          .filter((booking) => {
            const appointmentDate = toDate(booking.appointmentDate);
            const [hours, minutes] = booking.appointmentTime.split(':').map(Number);
            appointmentDate.setHours(hours, minutes, 0, 0);

            return (
              appointmentDate >= now &&
              appointmentDate <= sevenDaysFromNow &&
              booking.status !== 'cancelled'
            );
          })
          .sort((a, b) => {
            const dateA = toDate(a.appointmentDate);
            const dateB = toDate(b.appointmentDate);
            const [hoursA, minutesA] = a.appointmentTime.split(':').map(Number);
            const [hoursB, minutesB] = b.appointmentTime.split(':').map(Number);
            dateA.setHours(hoursA, minutesA);
            dateB.setHours(hoursB, minutesB);
            return dateA.getTime() - dateB.getTime();
          });

        setAppointments(upcomingBookings);
      } catch (err) {
        console.error('Error loading appointments:', err);
        setError('Failed to load appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadAppointments();
  }, [userId]);

  /**
   * Handle appointment cancellation
   */
  const handleAppointmentCancelled = (bookingId: string) => {
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === bookingId ? { ...apt, status: 'cancelled' } : apt
      )
    );
    onAppointmentCancelled?.(bookingId);
  };

  return (
    <div className="space-y-4">
      {/* Loading State */}
      {loading && (
        <Card className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-3"></div>
          <p className="text-gray-600">Loading your appointments...</p>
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
          <div className="text-4xl mb-3">📭</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            No Upcoming Appointments
          </h3>
          <p className="text-gray-600 mb-4">
            You don't have any appointments scheduled for the next 7 days.
          </p>
          <a
            href="/services"
            className="inline-block px-6 py-2 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition"
          >
            Browse Services
          </a>
        </Card>
      )}

      {/* Appointments List */}
      {!loading &&
        appointments.length > 0 &&
        appointments.map((appointment) => (
          <AppointmentCard
            key={appointment.id}
            booking={appointment}
            onCancelled={handleAppointmentCancelled}
            showCancelButton={true}
          />
        ))}

      {/* Summary */}
      {!loading && appointments.length > 0 && (
        <Card className="p-4 bg-blue-50 border border-blue-200">
          <p className="text-blue-900 text-sm">
            <span className="font-semibold">{appointments.length}</span> appointment
            {appointments.length !== 1 ? 's' : ''} scheduled for the next 7 days
          </p>
        </Card>
      )}
    </div>
  );
}
