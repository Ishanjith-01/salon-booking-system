// src/components/DatePicker.tsx
// Calendar component for selecting appointment date

'use client';

import { useEffect, useState } from 'react';
import { getAvailableDates } from '@/backend/models/booking.model';
import { Card } from '@/frontend/components/ui';

interface DatePickerProps {
  onDateSelect: (date: Date) => void;
  selectedDate?: Date;
}

/**
 * DatePicker Component
 * Displays available dates for booking (next 30 days, excluding Sundays)
 * User can click a date to select it for their appointment
 */
export function DatePicker({
  onDateSelect,
  selectedDate,
}: DatePickerProps) {
  const [availableDates, setAvailableDates] = useState<Date[]>([]);
  const [displayMonth, setDisplayMonth] = useState<Date>(new Date());

  /**
   * Generate available dates on component mount
   */
  useEffect(() => {
    const dates = getAvailableDates();
    setAvailableDates(dates);
  }, []);

  /**
   * Get all dates in the month for display
   */
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days: Date[] = [];
    let current = new Date(startDate);

    while (current <= lastDay) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    return days;
  };

  /**
   * Check if a date is available for booking
   */
  const isDateAvailable = (date: Date): boolean => {
    return availableDates.some(
      (d) =>
        d.getDate() === date.getDate() &&
        d.getMonth() === date.getMonth() &&
        d.getFullYear() === date.getFullYear()
    );
  };

  /**
   * Check if a date is selected
   */
  const isDateSelected = (date: Date): boolean => {
    if (!selectedDate) return false;
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );
  };

  /**
   * Navigate to previous month
   */
  const previousMonth = () => {
    setDisplayMonth(
      new Date(displayMonth.getFullYear(), displayMonth.getMonth() - 1)
    );
  };

  /**
   * Navigate to next month
   */
  const nextMonth = () => {
    setDisplayMonth(
      new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1)
    );
  };

  const daysInMonth = getDaysInMonth(displayMonth);
  const monthName = displayMonth.toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <Card className="p-6">
      {/* Month Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">{monthName}</h3>
        <div className="flex gap-2">
          <button
            onClick={previousMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
            aria-label="Previous month"
          >
            ←
          </button>
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
            aria-label="Next month"
          >
            →
          </button>
        </div>
      </div>

      {/* Day Labels */}
      <div className="grid grid-cols-7 gap-2 mb-4">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div
            key={day}
            className="text-center text-sm font-medium text-gray-600 py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Days */}
      <div className="grid grid-cols-7 gap-2">
        {daysInMonth.map((date, idx) => {
          const available = isDateAvailable(date);
          const selected = isDateSelected(date);
          const isCurrentMonth =
            date.getMonth() === displayMonth.getMonth();
          const isToday =
            date.toDateString() === new Date().toDateString();

          return (
            <button
              key={idx}
              onClick={() => {
                if (available) onDateSelect(date);
              }}
              disabled={!available || !isCurrentMonth}
              className={`
                py-2 px-1 rounded-lg text-sm font-medium transition
                ${!isCurrentMonth ? 'text-gray-300 bg-gray-50' : ''}
                ${isCurrentMonth && !available ? 'text-gray-300 cursor-not-allowed' : ''}
                ${isCurrentMonth && available && !selected ? 'text-gray-700 hover:bg-pink-100 cursor-pointer' : ''}
                ${selected ? 'bg-pink-600 text-white' : ''}
                ${isToday && !selected ? 'border-2 border-pink-400' : ''}
              `}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-gray-200 text-sm text-gray-600">
        <p>📅 Available dates are clickable</p>
        <p>⏸️ Sundays are closed for maintenance</p>
      </div>
    </Card>
  );
}
