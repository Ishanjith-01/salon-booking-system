// src/components/UserProfile.tsx
// User profile display and editing

'use client';

import { useState } from 'react';
import { User } from 'firebase/auth';
import { Card, Button } from '@/frontend/components/ui';
import { db } from '@/backend/config/firebase';
import { doc, updateDoc } from 'firebase/firestore';

interface UserProfileProps {
  user: User;
  onProfileUpdated?: (data: ProfileData) => void;
}

interface ProfileData {
  displayName: string;
  email: string;
  phone?: string;
}

/**
 * UserProfile Component
 * Displays and allows editing of user profile information
 */
export function UserProfile({
  user,
  onProfileUpdated,
}: UserProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<ProfileData>({
    displayName: user.displayName || '',
    email: user.email || '',
    phone: user.phoneNumber || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  /**
   * Handle form input changes
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
    if (!formData.displayName.trim()) {
      setError('Name is required');
      return false;
    }

    if (formData.phone) {
      const cleanPhone = formData.phone.replace(/\D/g, '');
      if (cleanPhone.length !== 10) {
        setError('Phone number must be 10 digits');
        return false;
      }
    }

    return true;
  };

  /**
   * Handle profile update
   */
  const handleSave = async () => {
    setError(null);
    setSuccess(false);

    if (!validateForm()) {
      return;
    }

    setSaving(true);

    try {
      // Update Firestore user document
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        displayName: formData.displayName,
        phone: formData.phone || '',
        updatedAt: new Date(),
      });

      setSuccess(true);
      setIsEditing(false);
      onProfileUpdated?.(formData);

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('Failed to save profile changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  /**
   * Handle cancel editing
   */
  const handleCancel = () => {
    setFormData({
      displayName: user.displayName || '',
      email: user.email || '',
      phone: user.phoneNumber || '',
    });
    setIsEditing(false);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <Card className="p-6 bg-linear-to-r from-pink-50 to-purple-50">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-gray-600 text-sm mb-1">Welcome back,</p>
            <h2 className="text-2xl font-bold text-gray-900">
              {formData.displayName}
            </h2>
            <p className="text-gray-600 text-sm mt-2">{formData.email}</p>
          </div>
          <div className="text-4xl">👤</div>
        </div>
      </Card>

      {/* Success Message */}
      {success && (
        <Card className="p-4 bg-green-50 border border-green-200">
          <p className="text-green-700 text-sm font-medium">
            ✓ Profile updated successfully!
          </p>
        </Card>
      )}

      {/* Error Message */}
      {error && (
        <Card className="p-4 bg-red-50 border border-red-200">
          <p className="text-red-700 text-sm">{error}</p>
        </Card>
      )}

      {/* Profile Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">
          {isEditing ? 'Edit Profile' : 'Profile Information'}
        </h3>

        {!isEditing ? (
          // View Mode
          <div className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <p className="text-gray-900 text-base font-medium">
                {formData.displayName || 'Not provided'}
              </p>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <p className="text-gray-900 text-base">{formData.email}</p>
              <p className="text-gray-500 text-xs mt-1">
                Your login email (cannot be changed)
              </p>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <p className="text-gray-900 text-base">
                {formData.phone || 'Not provided'}
              </p>
            </div>

            {/* Account Created */}
            <div className="pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500">
                Account created:{' '}
                {new Date(user.metadata?.creationTime || '').toLocaleDateString()}
              </p>
            </div>

            {/* Edit Button */}
            <button
              onClick={() => setIsEditing(true)}
              className="mt-6 w-full px-4 py-2 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition"
            >
              Edit Profile
            </button>
          </div>
        ) : (
          // Edit Mode
          <form className="space-y-4">
            {/* Name Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                name="displayName"
                value={formData.displayName}
                onChange={handleChange}
                placeholder="John Doe"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
                required
              />
            </div>

            {/* Email Display (Read-only) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={formData.email}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed"
              />
              <p className="text-gray-500 text-xs mt-1">
                Email cannot be changed
              </p>
            </div>

            {/* Phone Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="(123) 456-7890"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
              />
              <p className="text-gray-500 text-xs mt-1">
                10-digit phone number (optional)
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex-1 px-4 py-2 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </Card>

      {/* Account Security Section */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Account Security
        </h3>
        <p className="text-gray-600 text-sm mb-4">
          Your account is secured with Firebase Authentication. Your password is
          encrypted and safe.
        </p>
        <a
          href="/login"
          className="text-pink-600 hover:text-pink-700 font-medium text-sm"
        >
          Change Password →
        </a>
      </Card>

      {/* Account Information */}
      <Card className="p-4 bg-gray-50">
        <h4 className="text-sm font-semibold text-gray-900 mb-2">
          Account ID
        </h4>
        <p className="text-xs text-gray-600 font-mono break-all">{user.uid}</p>
      </Card>
    </div>
  );
}
