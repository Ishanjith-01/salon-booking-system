// src/components/ManageServices.tsx
// Admin component for managing salon services

'use client';

import { useEffect, useState } from 'react';
import { Service, fetchServices } from '@/backend/models/service.model';
import { Card, Button } from '@/frontend/components/ui';
import { db } from '@/backend/config/firebase';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  Timestamp,
} from 'firebase/firestore';

/**
 * ManageServices Component
 * Admin CRUD operations for salon services
 */
export function ManageServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState<Partial<Service>>({
    name: '',
    description: '',
    price: 0,
    duration: 30,
    image: '',
  });

  /**
   * Load services on mount
   */
  useEffect(() => {
    const loadServices = async () => {
      try {
        setLoading(true);
        const data = await fetchServices();
        setServices(data);
      } catch (err) {
        console.error('Error loading services:', err);
        setError('Failed to load services');
      } finally {
        setLoading(false);
      }
    };

    loadServices();
  }, []);

  /**
   * Handle form input changes
   */
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === 'price' || name === 'duration'
          ? parseFloat(value) || 0
          : value,
    }));
  };

  /**
   * Validate form data
   */
  const validateForm = (): boolean => {
    if (!formData.name?.trim()) {
      setError('Service name is required');
      return false;
    }
    if (!formData.description?.trim()) {
      setError('Service description is required');
      return false;
    }
    if (!formData.price || formData.price <= 0) {
      setError('Price must be greater than 0');
      return false;
    }
    if (!formData.duration || formData.duration <= 0) {
      setError('Duration must be greater than 0');
      return false;
    }
    return true;
  };

  /**
   * Add new service
   */
  const handleAddService = async () => {
    setError(null);

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const docRef = await addDoc(collection(db, 'services'), {
        name: formData.name,
        description: formData.description,
        price: formData.price,
        duration: formData.duration,
        image: formData.image || '',
        createdAt: Timestamp.now(),
      });

      setServices((prev) => [
        ...prev,
        {
          id: docRef.id,
          name: formData.name || '',
          description: formData.description || '',
          price: formData.price || 0,
          duration: formData.duration || 30,
          image: formData.image,
        },
      ]);

      setFormData({
        name: '',
        description: '',
        price: 0,
        duration: 30,
        image: '',
      });
      setIsAdding(false);
    } catch (err) {
      console.error('Error adding service:', err);
      setError('Failed to add service');
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Update existing service
   */
  const handleUpdateService = async () => {
    if (!editingId) return;

    setError(null);

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      await updateDoc(doc(db, 'services', editingId), {
        name: formData.name,
        description: formData.description,
        price: formData.price,
        duration: formData.duration,
        image: formData.image || '',
        updatedAt: Timestamp.now(),
      });

      setServices((prev) =>
        prev.map((s) =>
          s.id === editingId
            ? {
                ...s,
                name: formData.name || s.name,
                description: formData.description || s.description,
                price: formData.price || s.price,
                duration: formData.duration || s.duration,
                image: formData.image || s.image,
              }
            : s
        )
      );

      setEditingId(null);
      setFormData({
        name: '',
        description: '',
        price: 0,
        duration: 30,
        image: '',
      });
    } catch (err) {
      console.error('Error updating service:', err);
      setError('Failed to update service');
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Delete service
   */
  const handleDeleteService = async (serviceId: string) => {
    if (
      !confirm(
        'Are you sure you want to delete this service? This action cannot be undone.'
      )
    ) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'services', serviceId));
      setServices((prev) => prev.filter((s) => s.id !== serviceId));
    } catch (err) {
      console.error('Error deleting service:', err);
      setError('Failed to delete service');
    }
  };

  /**
   * Start editing a service
   */
  const handleEditService = (service: Service) => {
    setFormData(service);
    setEditingId(service.id);
    setIsAdding(false);
  };

  /**
   * Cancel editing/adding
   */
  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormData({
      name: '',
      description: '',
      price: 0,
      duration: 30,
      image: '',
    });
    setError(null);
  };

  return (
    <div className="space-y-6">
      {/* Add Service Button */}
      {!isAdding && !editingId && (
        <button
          onClick={() => setIsAdding(true)}
          className="px-6 py-2 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition"
        >
          + Add New Service
        </button>
      )}

      {/* Error Message */}
      {error && (
        <Card className="p-4 bg-red-50 border border-red-200">
          <p className="text-red-700 text-sm">{error}</p>
        </Card>
      )}

      {/* Add/Edit Form */}
      {(isAdding || editingId) && (
        <Card className="p-6 bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingId ? 'Edit Service' : 'Add New Service'}
          </h3>

          <div className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Service Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name || ''}
                onChange={handleChange}
                placeholder="e.g., Hair Coloring"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description || ''}
                onChange={handleChange}
                placeholder="Describe the service..."
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white resize-none"
              />
            </div>

            {/* Price and Duration */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price ($) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price || ''}
                  onChange={handleChange}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration (min) *
                </label>
                <input
                  type="number"
                  name="duration"
                  value={formData.duration || ''}
                  onChange={handleChange}
                  placeholder="30"
                  min="5"
                  step="5"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
                />
              </div>
            </div>

            {/* Image URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Image URL (optional)
              </label>
              <input
                type="url"
                name="image"
                value={formData.image || ''}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={handleCancel}
                disabled={submitting}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={
                  editingId ? handleUpdateService : handleAddService
                }
                disabled={submitting}
                className="flex-1 px-4 py-2 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition disabled:opacity-50"
              >
                {submitting
                  ? 'Saving...'
                  : editingId
                    ? 'Update Service'
                    : 'Add Service'}
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* Loading State */}
      {loading && (
        <Card className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-3"></div>
          <p className="text-gray-600">Loading services...</p>
        </Card>
      )}

      {/* Services Grid */}
      {!loading && services.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((service) => (
            <Card key={service.id} className="p-4">
              <div className="flex justify-between items-start mb-3">
                <h4 className="font-semibold text-gray-900">
                  {service.name}
                </h4>
                <span className="text-lg font-bold text-pink-600">
                  ${service.price.toFixed(2)}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                {service.description}
              </p>
              <div className="flex justify-between items-center mb-4 text-xs text-gray-500">
                <span>⏱️ {service.duration}m</span>
                {service.image && <span>🖼️ Has image</span>}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEditService(service)}
                  className="flex-1 px-3 py-2 bg-blue-100 text-blue-700 rounded font-medium hover:bg-blue-200 transition text-sm"
                >
                  Edit
                </button>
                <button
                  onClick={() =>
                    handleDeleteService(service.id)
                  }
                  className="flex-1 px-3 py-2 bg-red-100 text-red-700 rounded font-medium hover:bg-red-200 transition text-sm"
                >
                  Delete
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && services.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-gray-600 mb-4">No services yet</p>
          <button
            onClick={() => setIsAdding(true)}
            className="px-6 py-2 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition"
          >
            Create First Service
          </button>
        </Card>
      )}
    </div>
  );
}
