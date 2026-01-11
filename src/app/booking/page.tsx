// src/app/booking/page.tsx
// Main booking page - integrates calendar, time slots, and booking form

'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Header, Footer } from '@/frontend/components/layout';
import { ProtectedRoute, BookingForm, DatePicker, TimeSlotSelector } from '@/frontend/components/features';
import { Container } from '@/frontend/components/ui';
import { fetchServices, Service } from '@/backend/models/service.model';
import { Booking } from '@/backend/models/booking.model';
import { useAuth } from '@/frontend/hooks/useAuth';

/**
 * Booking Page
 * Allows users to select a date, time, and confirm their appointment
 * Integrated with Firebase authentication and Firestore
 */
function BookingPageContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const serviceId = searchParams.get('serviceId');

  const [service, setService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [step, setStep] = useState<'service' | 'date' | 'time' | 'confirm'>(
    'service'
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load service details on mount or when serviceId changes
   */
  useEffect(() => {
    const loadService = async () => {
      if (!serviceId) {
        setError('No service selected. Please go back and select a service.');
        setLoading(false);
        return;
      }

      try {
        const services = await fetchServices();
        const selectedService = services.find((s) => s.id === serviceId);

        if (!selectedService) {
          setError('Service not found. Please select another service.');
        } else {
          setService(selectedService);
          // Auto-advance to date selection if service is loaded
          setStep('date');
        }
      } catch (err) {
        console.error('Error loading service:', err);
        setError('Failed to load service details. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadService();
  }, [serviceId]);

  /**
   * Handle date selection
   */
  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setSelectedTime(null); // Reset time when date changes
    setStep('time');
  };

  /**
   * Handle time selection
   */
  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setStep('confirm');
  };

  /**
   * Handle booking confirmation
   */
  const handleBookingConfirmed = (booking: Booking) => {
    // Optionally redirect to user dashboard or confirmation page
    console.log('Booking confirmed:', booking);
    // Could redirect to /dashboard or show success message
  };

  /**
   * Go back to previous step
   */
  const goBack = () => {
    if (step === 'confirm') setStep('time');
    else if (step === 'time') setStep('date');
    else if (step === 'date') setStep('service');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative pt-32 pb-16 bg-linear-to-br from-pink-600 via-purple-600 to-purple-700">
        <div className="absolute inset-0 bg-[url('/images/Backgroundpatterns.jpg.jpg')] opacity-10" />
        <Container className="relative z-10">
          <div className="text-center text-white">
            <span className="inline-block px-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium mb-4 border border-white/20">
              Easy Booking
            </span>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Book Your Appointment
            </h1>
            <p className="text-white/80 text-lg max-w-xl mx-auto">
              Follow these simple steps to schedule your salon visit
            </p>
          </div>
        </Container>
      </section>

      <main className="flex-1 py-12">
        <Container>
          {/* Loading State */}
          {loading && (
            <div className="flex justify-center py-16">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading service details...</p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl mb-8 flex items-center gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <p className="font-medium">{error}</p>
                <p className="text-sm mt-1">
                  <a href="/services" className="underline hover:no-underline">
                    Go back to services
                  </a>
                </p>
              </div>
            </div>
          )}

          {/* Booking Flow */}
          {!loading && service && !error && (
            <div className="max-w-4xl mx-auto">
              {/* Progress Steps */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 mb-8">
                <div className="flex gap-4">
                  {['Service', 'Date', 'Time', 'Confirm'].map((label, idx) => (
                    <div key={label} className="flex-1">
                      <div
                        className={`
                          h-2 rounded-full mb-2 transition-all
                          ${
                            ['service', 'date', 'time', 'confirm'][idx] === step
                              ? 'bg-linear-to-r from-pink-500 to-purple-600'
                              : ['service', 'date', 'time', 'confirm'].indexOf(
                                  step
                                ) > idx
                                ? 'bg-green-500'
                                : 'bg-gray-200'
                          }
                        `}
                      />
                    <p className="text-xs font-medium text-gray-700">
                      {label}
                    </p>
                  </div>
                ))}
                </div>
              </div>

              {/* Service Summary (Always Visible) */}
              <div className="bg-linear-to-r from-pink-50 to-purple-50 rounded-2xl p-6 mb-8 border border-pink-100">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">
                      {service.name}
                    </h3>
                    <p className="text-gray-600 mt-1">
                      {service.description}
                    </p>
                    <div className="flex gap-6 mt-4 text-sm">
                      <span className="text-gray-700 flex items-center gap-2">
                        <span className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">⏱️</span>
                        <span className="font-medium">
                          {service.duration < 60
                            ? `${service.duration}m`
                            : `${Math.floor(service.duration / 60)}h ${service.duration % 60}m`}
                        </span>
                      </span>
                      <span className="text-gray-700 flex items-center gap-2">
                        <span className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">💰</span>
                        <span className="font-medium">
                          ${service.price.toFixed(2)}
                        </span>
                      </span>
                    </div>
                  </div>
                  <a
                    href="/services"
                    className="text-sm text-pink-600 hover:text-pink-700 underline"
                  >
                    Change
                  </a>
                </div>
              </div>

              {/* Step 2: Date Selection */}
              {step === 'date' && (
                <div className="mb-8">
                  <DatePicker
                    onDateSelect={handleDateSelect}
                    selectedDate={selectedDate || undefined}
                  />
                </div>
              )}

              {/* Step 3: Time Selection */}
              {step === 'time' && selectedDate && (
                <div className="mb-8">
                  <TimeSlotSelector
                    date={selectedDate}
                    duration={service.duration}
                    onTimeSelect={handleTimeSelect}
                    selectedTime={selectedTime || undefined}
                  />
                  <button
                    onClick={goBack}
                    className="mt-4 text-pink-600 hover:text-pink-700 font-medium text-sm"
                  >
                    ← Change Date
                  </button>
                </div>
              )}

              {/* Step 4: Confirmation */}
              {step === 'confirm' && selectedDate && selectedTime && (
                <div className="mb-8">
                  <BookingForm
                    service={service}
                    selectedDate={selectedDate}
                    selectedTime={selectedTime}
                    onBookingConfirmed={handleBookingConfirmed}
                  />
                  <button
                    onClick={goBack}
                    className="mt-4 text-pink-600 hover:text-pink-700 font-medium text-sm"
                  >
                    ← Change Time
                  </button>
                </div>
              )}
            </div>
          )}
        </Container>
      </main>

      <Footer />
    </div>
  );
}

/**
 * Export the component wrapped in ProtectedRoute
 * Users must be logged in to book an appointment
 */
export default function BookingPage() {
  return (
    <ProtectedRoute>
      <BookingPageContent />
    </ProtectedRoute>
  );
}
