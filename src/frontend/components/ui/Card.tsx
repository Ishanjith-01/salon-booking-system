// src/components/ui/Card.tsx
// Reusable card component for content sections

import { cn } from '@/utils/cn';
import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
}

/**
 * Reusable Card component for grouping content.
 * Hoverable version lifts the card on hover (nice effect).
 * Used for service cards, booking cards, etc.
 */
export function Card({ className, hoverable = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-gray-100 bg-white p-6 shadow-lg',
        hoverable && 'cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 hover:border-pink-100',
        className
      )}
      {...props}
    />
  );
}

/**
 * Card header - usually contains title and description
 */
export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mb-4', className)} {...props} />;
}

/**
 * Card body - main content area
 */
export function CardBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex-1', className)} {...props} />;
}

/**
 * Card footer - usually contains actions/buttons
 */
export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mt-4 flex gap-2 border-t border-gray-100 pt-4', className)} {...props} />;
}
