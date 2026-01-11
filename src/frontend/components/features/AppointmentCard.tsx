// src/components/AppointmentCard.tsx
// Displays individual appointment with booking details and actions

'use client';

import { useState } from 'react';
import { Booking, formatAppointment } from '@/backend/models/booking.model';
import { Card, Button } from '@/frontend/components/ui';
import { db, toDate } from '@/backend/config/firebase';
import { doc, updateDoc } from 'firebase/firestore';

interface AppointmentCardProps {
  booking: Booking;
  onCancelled?: (bookingId: string) => void;
  showCancelButton?: boolean;
}

/**
 * AppointmentCard Component
 * Displays appointment details and allows cancellation
 */
export function AppointmentCard({
  booking,
  onCancelled,
  showCancelButton = true,
}: AppointmentCardProps) {
  const [cancelling, setCancelling] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Get status color based on booking status
   */
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * Get status label
   */
  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'Confirmed';
      case 'pending':
        return 'Pending';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  /**
   * Check if appointment is in the future
   */
  const isFuture = (): boolean => {
    const appointmentDate = toDate(booking.appointmentDate);
    const [hours, minutes] = booking.appointmentTime.split(':').map(Number);
    appointmentDate.setHours(hours, minutes, 0, 0);
    return appointmentDate > new Date();
  };

  /**
   * Handle appointment cancellation
   */
  const handleCancel = async () => {
    setCancelling(true);
    setError(null);

    try {
      if (!booking.id) {
        setError('Unable to cancel this appointment');
        return;
      }

      await updateDoc(doc(db, 'bookings', booking.id), {
        status: 'cancelled',
      });

      setShowConfirmation(false);
      onCancelled?.(booking.id);
    } catch (err) {
      console.error('Error cancelling booking:', err);
      setError('Failed to cancel appointment. Please try again.');
    } finally {
      setCancelling(false);
    }
  };

  const isCancellable =
    showCancelButton &&
    isFuture() &&
    booking.status !== 'cancelled' &&
    booking.status !== 'completed';

  return (
    <Card className="p-6 hover:shadow-md transition">
      {/* Header with Service Name and Status */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {booking.serviceName}
          </h3>
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-medium mt-2 ${getStatusColor(
              booking.status
            )}`}
          >
            {getStatusLabel(booking.status)}
          </span>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-pink-600">
            ${booking.price.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-1">Total</p>
        </div>
      </div>

      {/* Appointment Details */}
      <div className="space-y-3 mb-4 pb-4 border-b border-gray-200">
        {/* Date and Time */}
        <div className="flex items-center gap-3">
          <span className="text-lg">📅</span>
          <div>
            <p className="text-sm text-gray-600">Date & Time</p>
            <p className="text-gray-900 font-medium">
              {formatAppointment(
                toDate(booking.appointmentDate),
                booking.appointmentTime
              )}
            </p>
          </div>
        </div>

        {/* Duration */}
        <div className="flex items-center gap-3">
          <span className="text-lg">⏱️</span>
          <div>
            <p className="text-sm text-gray-600">Duration</p>
            <p className="text-gray-900 font-medium">
              {booking.duration < 60
                ? `${booking.duration} minutes`
                : `${Math.floor(booking.duration / 60)}h ${booking.duration % 60}m`}
            </p>
          </div>
        </div>

        {/* Customer Info (if available) */}
        {booking.customerPhone && (
          <div className="flex items-center gap-3">
            <span className="text-lg">📱</span>
            <div>
              <p className="text-sm text-gray-600">Contact</p>
              <p className="text-gray-900 font-medium">
                {booking.customerPhone}
              </p>
            </div>
          </div>
        )}

        {/* Stylist Assignment */}
        {booking.stylistId ? (
          <div className="flex items-center gap-3 bg-pink-50 -mx-6 -mb-3 mt-3 px-6 py-3">
            <span className="text-lg">💆</span>
            <div>
              <p className="text-sm text-pink-600 font-medium">Assigned Stylist</p>
              <p className="text-pink-900 font-semibold">
                {booking.stylistId ? 'Professional Stylist' : 'Not yet assigned'}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 bg-gray-50 -mx-6 -mb-3 mt-3 px-6 py-3">
            <span className="text-lg">⏳</span>
            <div>
              <p className="text-sm text-gray-600">Stylist</p>
              <p className="text-gray-700">Will be assigned soon</p>
            </div>
          </div>
        )}

        {/* Special Notes */}
        {booking.notes && (
          <div className="flex items-start gap-3">
            <span className="text-lg mt-1">📝</span>
            <div className="flex-1">
              <p className="text-sm text-gray-600">Notes</p>
              <p className="text-gray-900 text-sm">{booking.notes}</p>
            </div>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg mb-4 text-sm">
          {error}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2">
        {/* Confirmation Dialog */}
        {showConfirmation ? (
          <>
            <Button
              variant="secondary"
              onClick={() => setShowConfirmation(false)}
              className="flex-1"
              disabled={cancelling}
            >
              Keep Appointment
            </Button>
            <Button
              onClick={handleCancel}
              className="flex-1 bg-red-600 hover:bg-red-700"
              disabled={cancelling}
            >
              {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
            </Button>
          </>
        ) : isCancellable ? (
          <Button
            variant="secondary"
            onClick={() => setShowConfirmation(true)}
            className="w-full"
          >
            Cancel Appointment
          </Button>
        ) : null}
      </div>

      {/* Info Text */}
      {!isCancellable && booking.status !== 'cancelled' && (
        <p className="text-xs text-gray-500 text-center mt-3">
          {!isFuture()
            ? 'This appointment has already passed'
            : 'You cannot cancel this appointment'}
        </p>
      )}

      {booking.status === 'cancelled' && (
        <p className="text-xs text-gray-500 text-center mt-3">
          This appointment was cancelled
        </p>
      )}
    </Card>
  );
}
