'use client';

import React, { useEffect, useState } from 'react';
import { Timestamp } from 'firebase/firestore';
import { addStylist, updateStylist, deleteStylist, fetchAllStylists } from '@/backend/models/stylist.model';
import type { Stylist } from '@/backend/models/stylist.model';

const SPECIALIZATIONS = [
  'Hair Cut',
  'Coloring',
  'Extensions',
  'Styling',
  'Keratin Treatment',
  'Perms',
  'Highlights',
  'Braids',
];

const initialFormData = {
  name: '',
  email: '',
  phone: '',
  specializations: [] as string[],
  bio: '',
  image: '',
  yearsExperience: 1,
  available: true,
  rating: 0,
  totalReviews: 0,
};

export function ManageStylists() {
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(initialFormData);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch stylists on mount
  useEffect(() => {
    loadStylists();
  }, []);

  const loadStylists = async () => {
    try {
      setLoading(true);
      const data = await fetchAllStylists();
      setStylists(data);
      setError(null);
    } catch (err) {
      setError('Failed to load stylists');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      setError('Name is required');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!formData.phone.trim()) {
      setError('Phone is required');
      return false;
    }
    if (formData.specializations.length === 0) {
      setError('Select at least one specialization');
      return false;
    }
    if (formData.yearsExperience < 0) {
      setError('Years of experience must be positive');
      return false;
    }
    setError(null);
    return true;
  };

  const handleAddStylist = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const stylistId = await addStylist({
        ...formData,
        rating: 0,
        totalReviews: 0,
      });
      setStylists([
        ...stylists,
        {
          id: stylistId,
          ...formData,
          createdAt: Timestamp.now(),
          rating: 0,
          totalReviews: 0,
        },
      ]);
      setFormData(initialFormData);
      setIsAdding(false);
      setError(null);
    } catch (err) {
      setError('Failed to add stylist');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditStylist = async () => {
    if (!editingId || !validateForm()) return;

    setSubmitting(true);
    try {
      await updateStylist(editingId, {
        ...formData,
      });
      setStylists(
        stylists.map((s) =>
          s.id === editingId
            ? {
                ...s,
                ...formData,
              }
            : s
        )
      );
      setFormData(initialFormData);
      setEditingId(null);
      setError(null);
    } catch (err) {
      setError('Failed to update stylist');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteStylist = async (stylistId: string) => {
    if (!window.confirm('Are you sure you want to delete this stylist?')) return;

    try {
      await deleteStylist(stylistId);
      setStylists(stylists.filter((s) => s.id !== stylistId));
      setError(null);
    } catch (err) {
      setError('Failed to delete stylist');
      console.error(err);
    }
  };

  const handleEdit = (stylist: Stylist) => {
    setFormData({
      name: stylist.name,
      email: stylist.email,
      phone: stylist.phone,
      specializations: stylist.specializations,
      bio: stylist.bio,
      image: stylist.image,
      yearsExperience: stylist.yearsExperience,
      available: stylist.available,
      rating: stylist.rating,
      totalReviews: stylist.totalReviews,
    });
    setEditingId(stylist.id);
    setIsAdding(false);
  };

  const handleCancel = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setIsAdding(false);
    setError(null);
  };

  const toggleSpecialization = (spec: string) => {
    setFormData((prev) => ({
      ...prev,
      specializations: prev.specializations.includes(spec)
        ? prev.specializations.filter((s) => s !== spec)
        : [...prev.specializations, spec],
    }));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header and Add Button */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Manage Stylists</h2>
        {!isAdding && !editingId && (
          <button
            onClick={() => {
              setIsAdding(true);
              setFormData(initialFormData);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Add New Stylist
          </button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Add/Edit Form */}
      {(isAdding || editingId) && (
        <div className="bg-white p-6 rounded-lg shadow-md space-y-4 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {editingId ? 'Edit Stylist' : 'Add New Stylist'}
          </h3>

          {/* Form Fields */}
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="col-span-2 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-gray-900 placeholder-gray-400 bg-white"
            />

            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-gray-900 placeholder-gray-400 bg-white"
            />

            <input
              type="tel"
              placeholder="Phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-gray-900 placeholder-gray-400 bg-white"
            />

            <input
              type="number"
              placeholder="Years of Experience"
              value={formData.yearsExperience}
              onChange={(e) =>
                setFormData({ ...formData, yearsExperience: parseInt(e.target.value) || 0 })
              }
              min="0"
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-gray-900 placeholder-gray-400 bg-white"
            />

            <input
              type="url"
              placeholder="Image URL"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              className="col-span-2 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-gray-900 placeholder-gray-400 bg-white"
            />

            <textarea
              placeholder="Bio"
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              rows={3}
              className="col-span-2 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-gray-900 placeholder-gray-400 bg-white"
            />
          </div>

          {/* Specializations */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Specializations</label>
            <div className="grid grid-cols-2 gap-2">
              {SPECIALIZATIONS.map((spec) => (
                <label key={spec} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.specializations.includes(spec)}
                    onChange={() => toggleSpecialization(spec)}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="text-sm text-gray-700">{spec}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Available Toggle */}
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.available}
              onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <span className="text-sm text-gray-700">Available for booking</span>
          </label>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={editingId ? handleEditStylist : handleAddStylist}
              disabled={submitting}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {submitting ? 'Saving...' : editingId ? 'Update Stylist' : 'Add Stylist'}
            </button>
            <button
              onClick={handleCancel}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Stylists Grid */}
      {stylists.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No stylists added yet</p>
          <button
            onClick={() => {
              setIsAdding(true);
              setFormData(initialFormData);
            }}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Add First Stylist
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stylists.map((stylist) => (
            <div
              key={stylist.id}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition"
            >
              {/* Stylist Image */}
              {stylist.image && (
                <img
                  src={stylist.image}
                  alt={stylist.name}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
              )}

              {/* Stylist Info */}
              <h3 className="text-lg font-semibold text-gray-900">{stylist.name}</h3>
              <p className="text-sm text-gray-600">{stylist.email}</p>
              <p className="text-sm text-gray-600">{stylist.phone}</p>

              {/* Experience */}
              <p className="text-sm text-gray-700 mt-2">
                <strong>Experience:</strong> {stylist.yearsExperience} years
              </p>

              {/* Rating */}
              <div className="mt-2">
                <p className="text-sm text-gray-700">
                  <strong>Rating:</strong> {stylist.rating.toFixed(1)}⭐ ({stylist.totalReviews} reviews)
                </p>
              </div>

              {/* Specializations */}
              <div className="mt-3 flex flex-wrap gap-2">
                {stylist.specializations.map((spec) => (
                  <span
                    key={spec}
                    className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded"
                  >
                    {spec}
                  </span>
                ))}
              </div>

              {/* Status */}
              <div className="mt-3">
                <span
                  className={`inline-block px-2 py-1 text-xs font-semibold rounded ${
                    stylist.available
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {stylist.available ? 'Available' : 'Unavailable'}
                </span>
              </div>

              {/* Actions */}
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => handleEdit(stylist)}
                  className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteStylist(stylist.id)}
                  className="flex-1 px-3 py-2 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100 transition"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
