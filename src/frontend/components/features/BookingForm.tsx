// src/components/BookingForm.tsx
// Booking confirmation form for capturing appointment details

'use client';

import { useState, useEffect } from 'react';
import { Service } from '@/backend/models/service.model';
import { Booking, saveBooking, formatAppointment } from '@/backend/models/booking.model';
import { Button, Card } from '@/frontend/components/ui';
import { useAuth } from '@/frontend/hooks/useAuth';
import { fetchStylistsBySpecialization, fetchAvailableStylists, type Stylist } from '@/backend/models/stylist.model';
import { sendConfirmationEmail, initEmailJS } from '@/backend/services/email.service';

interface BookingFormProps {
  service: Service;
  selectedDate: Date;
  selectedTime: string;
  onBookingConfirmed?: (booking: Booking) => void;
  loading?: boolean;
}

interface StylistOption {
  id: string;
  name: string;
  rating: number;
}

/**
 * BookingForm Component
 * Captures customer details and confirms the appointment
 * Saves booking to Firestore after validation
 */
export function BookingForm({
  service,
  selectedDate,
  selectedTime,
  onBookingConfirmed,
  loading = false,
}: BookingFormProps) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    customerName: user?.displayName || '',
    customerEmail: user?.email || '',
    customerPhone: '',
    notes: '',
    stylistId: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [stylists, setStylists] = useState<StylistOption[]>([]);
  const [loadingStylists, setLoadingStylists] = useState(false);

  // Initialize EmailJS and load stylists
  useEffect(() => {
    initEmailJS();
    loadStylists();
  }, []);

  const loadStylists = async () => {
    try {
      setLoadingStylists(true);
      // Try to get stylists with the service specialization
      let availableStylists: Stylist[] = [];
      
      // For now, load all available stylists
      // TODO: Match stylists by service specialization once service-stylist mapping is complete
      availableStylists = await fetchAvailableStylists();

      const stylistOptions = availableStylists.map((s) => ({
        id: s.id,
        name: s.name,
        rating: s.rating,
      }));
      setStylists(stylistOptions);
    } catch (error) {
      console.error('Failed to load stylists:', error);
      // Non-critical error, allow booking to continue without stylist selection
    } finally {
      setLoadingStylists(false);
    }
  };

  /**
   * Handle form input changes
   */
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /**
   * Validate form data
   */
  const validateForm = (): boolean => {
    if (!formData.customerName.trim()) {
      setFormError('Please enter your name');
      return false;
    }

    if (!formData.customerEmail.trim()) {
      setFormError('Please enter your email');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.customerEmail)) {
      setFormError('Please enter a valid email address');
      return false;
    }

    if (!formData.customerPhone.trim()) {
      setFormError('Please enter your phone number');
      return false;
    }

    const phoneRegex = /^\d{10}$/;
    const cleanPhone = formData.customerPhone.replace(/\D/g, '');
    if (!phoneRegex.test(cleanPhone)) {
      setFormError('Please enter a valid 10-digit phone number');
      return false;
    }

    return true;
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!validateForm()) {
      return;
    }

    if (!user?.uid) {
      setFormError('You must be logged in to book an appointment');
      return;
    }

    setSubmitting(true);

    try {
      const bookingData: Omit<Booking, 'id' | 'createdAt'> = {
        userId: user.uid,
        serviceId: service.id,
        serviceName: service.name,
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
        duration: service.duration,
        price: service.price,
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        customerPhone: formData.customerPhone,
        notes: formData.notes || undefined,
        status: 'confirmed',
        stylistId: formData.stylistId || undefined,
      };

      const savedBooking = await saveBooking(bookingData);

      if (savedBooking) {
        // Get stylist name if selected
        const selectedStylist = stylists.find((s) => s.id === formData.stylistId);
        const stylistName = selectedStylist?.name || 'To be assigned';

        // Send confirmation email
        await sendConfirmationEmail(
          formData.customerEmail,
          formData.customerName,
          service.name,
          selectedDate.toLocaleDateString(),
          selectedTime,
          stylistName,
          service.price
        );

        setSubmitted(true);
        onBookingConfirmed?.(savedBooking);
      } else {
        setFormError('Failed to save booking. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting booking:', error);
      setFormError('An error occurred while booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Card className="p-6 bg-green-50 border border-green-200">
        <div className="text-center">
          <div className="text-4xl mb-4">✅</div>
          <h3 className="text-xl font-bold text-green-900 mb-2">
            Booking Confirmed!
          </h3>
          <p className="text-green-700 mb-4">
            Your appointment has been successfully booked.
          </p>
          <div className="bg-white rounded-lg p-4 mt-4 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="font-medium text-gray-700">Service:</span>
              <span className="text-gray-900">{service.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-gray-700">Date & Time:</span>
              <span className="text-gray-900">
                {formatAppointment(selectedDate, selectedTime)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-gray-700">Duration:</span>
              <span className="text-gray-900">
                {service.duration < 60
                  ? `${service.duration}m`
                  : `${Math.floor(service.duration / 60)}h ${service.duration % 60}m`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-gray-700">Price:</span>
              <span className="text-gray-900">${service.price.toFixed(2)}</span>
            </div>
          </div>
          <p className="text-gray-600 text-sm mt-4">
            A confirmation email has been sent to {formData.customerEmail}
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Confirm Your Appointment
      </h3>

      {/* Appointment Summary */}
      <div className="bg-pink-50 rounded-lg p-4 mb-6 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="font-medium text-gray-700">Service:</span>
          <span className="text-gray-900">{service.name}</span>
        </div>
        <div className="flex justify-between">
          <span className="font-medium text-gray-700">Date & Time:</span>
          <span className="text-gray-900">
            {formatAppointment(selectedDate, selectedTime)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="font-medium text-gray-700">Duration:</span>
          <span className="text-gray-900">
            {service.duration < 60
              ? `${service.duration}m`
              : `${Math.floor(service.duration / 60)}h ${service.duration % 60}m`}
          </span>
        </div>
        <div className="border-t border-pink-200 pt-2 mt-2 flex justify-between font-semibold text-gray-900">
          <span>Total:</span>
          <span>${service.price.toFixed(2)}</span>
        </div>
      </div>

      {/* Error Message */}
      {formError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
          {formError}
        </div>
      )}

      {/* Contact Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Name *
          </label>
          <input
            type="text"
            name="customerName"
            value={formData.customerName}
            onChange={handleChange}
            placeholder="John Doe"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
            required
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email Address *
          </label>
          <input
            type="email"
            name="customerEmail"
            value={formData.customerEmail}
            onChange={handleChange}
            placeholder="john@example.com"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
            required
          />
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone Number *
          </label>
          <input
            type="tel"
            name="customerPhone"
            value={formData.customerPhone}
            onChange={handleChange}
            placeholder="(123) 456-7890"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
            required
          />
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Special Requests
          </label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Any special requests or preferences? (Optional)"
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white resize-none"
          />
        </div>

        {/* Stylist Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Stylist Preference {stylists.length > 0 && <span className="text-gray-500">(Optional)</span>}
          </label>
          {loadingStylists ? (
            <div className="px-4 py-2 bg-gray-50 text-gray-600 rounded-lg text-sm">
              Loading stylists...
            </div>
          ) : stylists.length > 0 ? (
            <select
              name="stylistId"
              value={formData.stylistId}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 bg-white"
            >
              <option value="">No preference - let us assign</option>
              {stylists.map((stylist) => (
                <option key={stylist.id} value={stylist.id}>
                  {stylist.name} {stylist.rating > 0 && `(⭐ ${stylist.rating.toFixed(1)})`}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-sm text-gray-500">No stylists available at the moment</p>
          )}
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={submitting || loading}
          className="w-full"
        >
          {submitting ? 'Confirming...' : 'Confirm Booking'}
        </Button>
      </form>

      <p className="text-xs text-gray-500 text-center mt-4">
        Your information is secure and will only be used for your appointment
      </p>
    </Card>
  );
}
