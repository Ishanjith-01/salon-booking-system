// src/components/CustomerList.tsx
// Admin view of all customers and their booking statistics

'use client';

import { useEffect, useState } from 'react';
import { CustomerStats, fetchAllCustomers } from '@/backend/controllers/admin.controller';
import { Card } from '@/frontend/components/ui';

/**
 * CustomerList Component
 * Displays all customers with their booking statistics
 */
export function CustomerList() {
  const [customers, setCustomers] = useState<CustomerStats[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<CustomerStats[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<
    'name' | 'appointments' | 'spent' | 'joined'
  >('appointments');

  /**
   * Load customers on mount
   */
  useEffect(() => {
    const loadCustomers = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchAllCustomers();
        setCustomers(data);
      } catch (err) {
        console.error('Error loading customers:', err);
        setError('Failed to load customers');
      } finally {
        setLoading(false);
      }
    };

    loadCustomers();
  }, []);

  /**
   * Filter and sort customers
   */
  useEffect(() => {
    let filtered = customers;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(term) ||
          c.email.toLowerCase().includes(term) ||
          c.phone?.includes(term)
      );
    }

    // Sort based on selected criteria
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'appointments':
          return b.totalAppointments - a.totalAppointments;
        case 'spent':
          return b.totalSpent - a.totalSpent;
        case 'joined':
          return b.joinDate.getTime() - a.joinDate.getTime();
        default:
          return 0;
      }
    });

    setFilteredCustomers(filtered);
  }, [customers, searchTerm, sortBy]);

  /**
   * Calculate customer statistics
   */
  const stats = {
    total: customers.length,
    totalRevenue: customers.reduce((sum, c) => sum + c.totalSpent, 0),
    averageSpent:
      customers.length > 0
        ? customers.reduce((sum, c) => sum + c.totalSpent, 0) /
          customers.length
        : 0,
    activeCustomers: customers.filter((c) => c.totalAppointments > 0).length,
  };

  return (
    <div className="space-y-6">
      {/* Customer Statistics */}
      {!loading && customers.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4 bg-linear-to-br from-blue-50 to-blue-100">
            <p className="text-blue-600 text-sm font-medium">Total Customers</p>
            <p className="text-3xl font-bold text-blue-900">{stats.total}</p>
          </Card>
          <Card className="p-4 bg-linear-to-br from-green-50 to-green-100">
            <p className="text-green-600 text-sm font-medium">Active</p>
            <p className="text-3xl font-bold text-green-900">
              {stats.activeCustomers}
            </p>
          </Card>
          <Card className="p-4 bg-linear-to-br from-purple-50 to-purple-100">
            <p className="text-purple-600 text-sm font-medium">
              Total Revenue
            </p>
            <p className="text-3xl font-bold text-purple-900">
              ${stats.totalRevenue.toFixed(0)}
            </p>
          </Card>
          <Card className="p-4 bg-linear-to-br from-pink-50 to-pink-100">
            <p className="text-pink-600 text-sm font-medium">Avg per Customer</p>
            <p className="text-3xl font-bold text-pink-900">
              ${stats.averageSpent.toFixed(0)}
            </p>
          </Card>
        </div>
      )}

      {/* Search and Filter */}
      <Card className="p-4 space-y-3">
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
        />
        <div className="flex gap-2 flex-wrap">
          {(['name', 'appointments', 'spent', 'joined'] as const).map(
            (sort) => (
              <button
                key={sort}
                onClick={() => setSortBy(sort)}
                className={`px-3 py-1 text-sm rounded-lg font-medium transition ${
                  sortBy === sort
                    ? 'bg-pink-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {sort === 'appointments'
                  ? 'Bookings'
                  : sort === 'spent'
                    ? 'Spending'
                    : sort.charAt(0).toUpperCase() + sort.slice(1)}
              </button>
            )
          )}
        </div>
        <p className="text-sm text-gray-600">
          Showing {filteredCustomers.length} of {customers.length} customers
        </p>
      </Card>

      {/* Loading State */}
      {loading && (
        <Card className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-3"></div>
          <p className="text-gray-600">Loading customers...</p>
        </Card>
      )}

      {/* Error State */}
      {error && !loading && (
        <Card className="p-4 bg-red-50 border border-red-200">
          <p className="text-red-700 text-sm">{error}</p>
        </Card>
      )}

      {/* Empty State */}
      {!loading && filteredCustomers.length === 0 && !error && (
        <Card className="p-8 text-center">
          <p className="text-gray-600">No customers found</p>
        </Card>
      )}

      {/* Customers Table */}
      {!loading && filteredCustomers.length > 0 && (
        <div className="overflow-x-auto">
          <Card className="p-0">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">
                    Phone
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">
                    Bookings
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">
                    Completed
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">
                    Total Spent
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">
                    Joined
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="hover:bg-gray-50 transition"
                  >
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {customer.name}
                    </td>
                    <td className="px-4 py-3 text-gray-900 text-xs">
                      {customer.email}
                    </td>
                    <td className="px-4 py-3 text-gray-900">
                      {customer.phone || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-medium">
                        {customer.totalAppointments}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block px-3 py-1 rounded-full bg-green-100 text-green-800 text-xs font-medium">
                        {customer.completedAppointments}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-pink-600">
                      ${customer.totalSpent.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-gray-900 text-xs">
                      {customer.joinDate.toLocaleDateString()}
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
