'use client';

import React, { useState } from 'react';
import { Service } from '@/backend/models/service.model';
import {
  createServiceFilter,
  sortServicesByPrice,
  filterServicesByPrice,
} from '@/backend/services/filters.service';

interface ServiceFilterProps {
  services: Service[];
  onFilterChange: (filtered: Service[]) => void;
}

export function ServiceFilter({ services, onFilterChange }: ServiceFilterProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [minPrice, setMinPrice] = useState<number | ''>('');
  const [maxPrice, setMaxPrice] = useState<number | ''>('');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'duration'>('name');
  const [expanded, setExpanded] = useState(false);

  // Calculate price range from services
  const priceRange = {
    min: Math.min(...services.map((s) => s.price)),
    max: Math.max(...services.map((s) => s.price)),
  };

  const applyFilters = () => {
    const filter = createServiceFilter({
      searchTerm,
      minPrice: minPrice === '' ? priceRange.min : Number(minPrice),
      maxPrice: maxPrice === '' ? priceRange.max : Number(maxPrice),
      sortBy,
      sortOrder: 'asc',
    });

    onFilterChange(filter(services));
  };

  // Apply filters whenever inputs change
  React.useEffect(() => {
    applyFilters();
  }, [searchTerm, minPrice, maxPrice, sortBy]);

  const resetFilters = () => {
    setSearchTerm('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('name');
    onFilterChange(services);
  };

  return (
    <div className="mb-6 space-y-4">
      {/* Toggle Button for Mobile */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="md:hidden w-full px-4 py-3 bg-pink-50 text-pink-600 rounded-lg font-medium flex items-center justify-between"
        aria-expanded={expanded}
      >
        <span>🔍 Filters</span>
        <span>{expanded ? '−' : '+'}</span>
      </button>

      {/* Filters Container */}
      <div
        className={`space-y-4 md:space-y-0 md:grid md:grid-cols-4 md:gap-4 ${
          expanded ? 'block' : 'hidden md:grid'
        }`}
      >
        {/* Search */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Search
          </label>
          <input
            type="text"
            placeholder="Service name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
            aria-label="Search services"
          />
        </div>

        {/* Min Price */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Min Price
          </label>
          <input
            type="number"
            placeholder={priceRange.min.toString()}
            value={minPrice}
            onChange={(e) =>
              setMinPrice(e.target.value === '' ? '' : Number(e.target.value))
            }
            min={priceRange.min}
            max={priceRange.max}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
            aria-label="Minimum price"
          />
        </div>

        {/* Max Price */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Max Price
          </label>
          <input
            type="number"
            placeholder={priceRange.max.toString()}
            value={maxPrice}
            onChange={(e) =>
              setMaxPrice(e.target.value === '' ? '' : Number(e.target.value))
            }
            min={priceRange.min}
            max={priceRange.max}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
            aria-label="Maximum price"
          />
        </div>

        {/* Sort */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sort By
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 bg-white"
            aria-label="Sort services by"
          >
            <option value="name">Name (A-Z)</option>
            <option value="price">Price (Low to High)</option>
            <option value="duration">Duration</option>
          </select>
        </div>
      </div>

      {/* Reset Button */}
      {(searchTerm || minPrice !== '' || maxPrice !== '') && (
        <div className="flex gap-2">
          <button
            onClick={resetFilters}
            className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition text-sm font-medium"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
