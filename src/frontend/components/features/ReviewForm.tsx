'use client';

import React, { useState } from 'react';
import { Timestamp } from 'firebase/firestore';
import { collection, addDoc, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '@/backend/config/firebase';

export interface Review {
  id: string;
  bookingId: string;
  userId: string;
  stylistId: string;
  serviceId: string;
  rating: number; // 1-5
  comment: string;
  createdAt: Timestamp;
  customerName: string;
}

interface ReviewFormProps {
  bookingId: string;
  stylistId: string;
  serviceId: string;
  userId: string;
  customerName: string;
  serviceName: string;
  stylistName: string;
  onReviewSubmitted?: () => void;
}

export function ReviewForm({
  bookingId,
  stylistId,
  serviceId,
  userId,
  customerName,
  serviceName,
  stylistName,
  onReviewSubmitted,
}: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [hoveredRating, setHoveredRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (rating === 0) {
      setError('Please select a rating');
      return;
    }

    if (!comment.trim()) {
      setError('Please write a comment');
      return;
    }

    setSubmitting(true);
    try {
      // Add review to Firestore
      await addDoc(collection(db, 'reviews'), {
        bookingId,
        userId,
        stylistId,
        serviceId,
        rating,
        comment: comment.trim(),
        customerName,
        createdAt: Timestamp.now(),
      });

      // Update stylist rating
      const stylistRef = doc(db, 'stylists', stylistId);
      const stylistSnap = await getDocs(
        query(collection(db, 'stylists'), where('id', '==', stylistId))
      );

      if (!stylistSnap.empty) {
        const stylistDoc = stylistSnap.docs[0];
        const currentRating = stylistDoc.data().rating || 0;
        const currentReviews = stylistDoc.data().totalReviews || 0;
        const newRating =
          (currentRating * currentReviews + rating) / (currentReviews + 1);

        await updateDoc(stylistRef, {
          rating: newRating,
          totalReviews: currentReviews + 1,
        });
      }

      setSuccess(true);
      setRating(0);
      setComment('');
      setError(null);

      if (onReviewSubmitted) {
        onReviewSubmitted();
      }

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError('Failed to submit review. Please try again.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
      <h3 className="text-xl font-semibold text-gray-900">Share Your Review</h3>

      <div className="space-y-2">
        <p className="text-sm text-gray-600">Service: {serviceName}</p>
        <p className="text-sm text-gray-600">Stylist: {stylistName}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Rating */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Rating</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                className={`text-3xl transition ${
                  star <= (hoveredRating || rating) ? 'text-yellow-400' : 'text-gray-300'
                }`}
              >
                ★
              </button>
            ))}
          </div>
          {rating > 0 && <p className="text-sm text-gray-600">{rating} out of 5 stars</p>}
        </div>

        {/* Comment */}
        <div className="space-y-2">
          <label htmlFor="comment" className="block text-sm font-medium text-gray-700">
            Your Review
          </label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us about your experience..."
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-gray-900 placeholder-gray-400 bg-white"
          />
          <p className="text-sm text-gray-500">{comment.length}/500 characters</p>
        </div>

        {/* Error Message */}
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">{error}</div>}

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded text-sm">
            Thank you for your review! Your feedback helps us improve.
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting || success}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Submitting...' : success ? 'Review Submitted ✓' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
}

/**
 * Fetch reviews for a stylist
 */
export async function getStylistReviews(stylistId: string): Promise<Review[]> {
  const q = query(collection(db, 'reviews'), where('stylistId', '==', stylistId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  } as Review));
}

/**
 * Fetch reviews for a service
 */
export async function getServiceReviews(serviceId: string): Promise<Review[]> {
  const q = query(collection(db, 'reviews'), where('serviceId', '==', serviceId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  } as Review));
}

/**
 * Check if user has already reviewed a booking
 */
export async function hasUserReviewedBooking(userId: string, bookingId: string): Promise<boolean> {
  const q = query(
    collection(db, 'reviews'),
    where('userId', '==', userId),
    where('bookingId', '==', bookingId)
  );
  const snapshot = await getDocs(q);
  return !snapshot.empty;
}
