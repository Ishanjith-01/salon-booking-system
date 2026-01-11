// src/components/AllAppointments.tsx
// Admin view of all salon appointments

'use client';

import { useEffect, useState } from 'react';
import { Booking, formatAppointment } from '@/backend/models/booking.model';
import { fetchAllBookings } from '@/backend/controllers/admin.controller';
import { Card } from '@/frontend/components/ui';
import { db, toDate } from '@/backend/config/firebase';
import { doc, updateDoc } from 'firebase/firestore';

/**
 * AllAppointments Component
 * Displays all bookings for admin management
 */
export function AllAppointments() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<
    'all' | 'confirmed' | 'pending' | 'completed' | 'cancelled'
  >('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  /**
   * Load all bookings on mount
   */
  useEffect(() => {
    const loadBookings = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchAllBookings();
        setBookings(data);
      } catch (err) {
        console.error('Error loading bookings:', err);
        setError('Failed to load bookings');
      } finally {
        setLoading(false);
      }
    };

    loadBookings();
  }, []);

  /**
   * Filter bookings based on search and status
   */
  useEffect(() => {
    let filtered = bookings;

    if (filterStatus !== 'all') {
      filtered = filtered.filter((b) => b.status === filterStatus);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (b) =>
          b.customerName?.toLowerCase().includes(term) ||
          b.customerEmail?.toLowerCase().includes(term) ||
          b.customerPhone?.includes(term) ||
          b.serviceName?.toLowerCase().includes(term)
      );
    }

    // Sort by date descending
    filtered.sort((a, b) => {
      const dateA = toDate(a.appointmentDate);
      const dateB = toDate(b.appointmentDate);
      return dateB.getTime() - dateA.getTime();
    });

    setFilteredBookings(filtered);
  }, [bookings, searchTerm, filterStatus]);

  /**
   * Update booking status
   */
  const updateBookingStatus = async (
    bookingId: string,
    newStatus: string
  ) => {
    if (!bookingId) return;

    setUpdatingId(bookingId);
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: newStatus,
      });

      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId ? { ...b, status: newStatus as any } : b
        )
      );
    } catch (err) {
      console.error('Error updating booking status:', err);
      setError('Failed to update booking status');
    } finally {
      setUpdatingId(null);
    }
  };

  /**
   * Get status color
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
   * Status counts
   */
  const statusCounts = {
    all: bookings.length,
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    pending: bookings.filter((b) => b.status === 'pending').length,
    completed: bookings.filter((b) => b.status === 'completed').length,
    cancelled: bookings.filter((b) => b.status === 'cancelled').length,
  };

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {['all', 'confirmed', 'pending', 'completed', 'cancelled'].map(
          (status) => (
            <Card
              key={status}
              className={`p-3 text-center cursor-pointer transition ${
                filterStatus === status
                  ? 'bg-pink-600 text-white border-pink-600'
                  : 'hover:border-pink-300'
              }`}
              onClick={() =>
                setFilterStatus(status as typeof filterStatus)
              }
            >
              <p className="text-2xl font-bold">
                {statusCounts[status as keyof typeof statusCounts]}
              </p>
              <p className="text-xs capitalize">{status}</p>
            </Card>
          )
        )}
      </div>

      {/* Search and Filter */}
      <Card className="p-4">
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Search by name, email, phone, or service..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
          />
          <p className="text-sm text-gray-600">
            Showing {filteredBookings.length} of {bookings.length} bookings
          </p>
        </div>
      </Card>

      {/* Loading State */}
      {loading && (
        <Card className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-3"></div>
          <p className="text-gray-600">Loading all appointments...</p>
        </Card>
      )}

      {/* Error State */}
      {error && !loading && (
        <Card className="p-4 bg-red-50 border border-red-200">
          <p className="text-red-700 text-sm">{error}</p>
        </Card>
      )}

      {/* Empty State */}
      {!loading && filteredBookings.length === 0 && !error && (
        <Card className="p-8 text-center">
          <p className="text-gray-600">No appointments found</p>
        </Card>
      )}

      {/* Appointments Table */}
      {!loading && filteredBookings.length > 0 && (
        <div className="overflow-x-auto">
          <Card className="p-0">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">
                    Customer
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">
                    Service
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">
                    Date & Time
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">
                    Stylist
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">
                    Price
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="hover:bg-gray-50 transition"
                  >
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-900">
                          {booking.customerName}
                        </p>
                        <p className="text-xs text-gray-600">
                          {booking.customerEmail}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-900">
                      {booking.serviceName}
                    </td>
                    <td className="px-4 py-3 text-gray-900">
                      <div className="text-sm">
                        {formatAppointment(
                          toDate(booking.appointmentDate),
                          booking.appointmentTime
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-900">
                      <div className="text-sm">
                        {booking.stylistId ? (
                          <span className="inline-block px-2 py-1 bg-pink-100 text-pink-800 rounded text-xs font-medium">
                            Assigned
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                            Pending
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-pink-600">
                      ${booking.price.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          booking.status
                        )}`}
                      >
                        {booking.status.charAt(0).toUpperCase() +
                          booking.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={booking.status}
                        onChange={(e) =>
                          updateBookingStatus(booking.id || '', e.target.value)
                        }
                        disabled={updatingId === booking.id}
                        className="px-2 py-1 text-xs border border-gray-300 rounded bg-white hover:border-pink-400 focus:ring-2 focus:ring-pink-500 focus:border-transparent cursor-pointer disabled:opacity-50"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  );
}
