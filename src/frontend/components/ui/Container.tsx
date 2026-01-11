// src/components/ui/Container.tsx
// Responsive container component

import { cn } from '@/utils/cn';
import React from 'react';

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

/**
 * Container component for limiting max-width and centering content.
 * Adds responsive padding on mobile/tablet.
 * Default max-width is 'xl' (1280px).
 */
export function Container({
  maxWidth = 'xl',
  className,
  ...props
}: ContainerProps) {
  const maxWidthStyles = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-6xl',
    '2xl': 'max-w-7xl',
  };

  return (
    <div
      className={cn(
        'mx-auto px-4 sm:px-6 lg:px-8',
        maxWidthStyles[maxWidth],
        className
      )}
      {...props}
    />
  );
}
