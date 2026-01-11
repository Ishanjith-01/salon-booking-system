// src/components/Skeleton.tsx
// Loading skeleton components for better perceived performance

import React from 'react';

export function SkeletonCard({ className = '' }: { className?: string }) {
  return (
    <div className={`bg-gray-200 rounded-lg animate-pulse ${className}`} />
  );
}

export function SkeletonText({
  lines = 1,
  className = '',
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="bg-gray-200 h-4 rounded animate-pulse" />
      ))}
    </div>
  );
}

export function SkeletonButton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`bg-gray-200 h-10 rounded-lg animate-pulse ${className}`}
    />
  );
}

export function SkeletonImage({
  width = '100%',
  height = '200px',
}: {
  width?: string;
  height?: string;
}) {
  return (
    <div
      className="bg-gray-200 rounded-lg animate-pulse"
      style={{ width, height }}
    />
  );
}

interface ServiceSkeletonProps {
  count?: number;
}

export function ServiceCardSkeleton({ count = 6 }: ServiceSkeletonProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-lg p-4 shadow-sm">
          <SkeletonImage height="160px" />
          <SkeletonText lines={1} className="mt-4" />
          <SkeletonText lines={2} className="mt-2" />
          <SkeletonButton className="mt-4 w-full" />
        </div>
      ))}
    </div>
  );
}

export function AppointmentCardSkeleton({ count = 3 }: ServiceSkeletonProps) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex justify-between items-start mb-3">
            <SkeletonText lines={1} className="flex-1" />
            <SkeletonText lines={1} className="w-20" />
          </div>
          <SkeletonText lines={3} className="my-3" />
          <SkeletonButton className="mt-4 w-full" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({
  rows = 5,
  columns = 6,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b">
            {Array.from({ length: columns }).map((_, i) => (
              <th key={i} className="px-4 py-3 text-left">
                <SkeletonText lines={1} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, rowIdx) => (
            <tr key={rowIdx} className="border-b">
              {Array.from({ length: columns }).map((_, colIdx) => (
                <td key={colIdx} className="px-4 py-3">
                  <SkeletonText lines={1} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
