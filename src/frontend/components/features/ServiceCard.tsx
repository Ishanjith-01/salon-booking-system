// src/components/ServiceCard.tsx
// Displays a single salon service with price, duration, and booking button

'use client';

import { Button } from '@/frontend/components/ui/Button';
import { Service, formatPrice, formatDuration } from '@/backend/models/service.model';
import Link from 'next/link';

interface ServiceCardProps {
  service: Service;
}

/**
 * ServiceCard Component
 * Shows service details in a card with image, name, price, duration, and book button.
 * Clicking "Book Now" navigates to booking flow with service pre-selected.
 */
export function ServiceCard({ service }: ServiceCardProps) {
  return (
    <div className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100 h-full flex flex-col">
      {/* Service Image (or placeholder) */}
      <div className="relative h-48 sm:h-56 bg-linear-to-br from-pink-100 to-purple-100 overflow-hidden shrink-0">
        {service.image ? (
          <img
            src={service.image}
            alt={service.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-5xl" aria-label="Service icon">💇‍♀️</span>
          </div>
        )}
        {/* Price Badge */}
        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
          <span className="text-lg font-bold text-transparent bg-clip-text bg-linear-to-r from-pink-600 to-purple-600">
            {formatPrice(service.price)}
          </span>
        </div>
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      {/* Service Info */}
      <div className="flex flex-col flex-1 p-6">
        {/* Service Name */}
        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-pink-600 transition-colors">
          {service.name}
        </h3>

        {/* Service Description */}
        <p className="text-gray-600 text-sm mb-4 flex-1 line-clamp-3 leading-relaxed">
          {service.description}
        </p>

        {/* Duration Badge */}
        <div className="flex items-center gap-2 mb-5">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-full text-sm text-gray-700">
            <span>⏱️</span>
            {formatDuration(service.duration)}
          </span>
        </div>

        {/* Book Button */}
        <Link href={`/booking?serviceId=${service.id}`} className="w-full">
          <Button
            variant="primary"
            size="md"
            className="w-full"
            aria-label={`Book ${service.name} service`}
          >
            Book Now →
          </Button>
        </Link>
      </div>
    </div>
  );
}
