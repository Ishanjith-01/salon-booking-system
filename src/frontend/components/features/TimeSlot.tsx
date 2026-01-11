// src/components/TimeSlot.tsx
// Time slot selector for appointments

'use client';

import { useEffect, useState } from 'react';
import { generateTimeSlots, checkSlotAvailability, TimeSlot } from '@/backend/models/booking.model';
import { Card, Button } from '@/frontend/components/ui';

interface TimeSlotSelectorProps {
  date: Date;
  duration: number;
  onTimeSelect: (time: string) => void;
  selectedTime?: string;
  loading?: boolean;
}

/**
 * TimeSlot Component
 * Displays available time slots for the selected date
 * User can click a slot to select it for their appointment
 */
export function TimeSlotSelector({
  date,
  duration,
  onTimeSelect,
  selectedTime,
  loading = false,
}: TimeSlotSelectorProps) {
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [checkedSlots, setCheckedSlots] = useState<Set<string>>(new Set());
  const [loadingSlots, setLoadingSlots] = useState(false);

  /**
   * Generate and check availability of all slots when date changes
   */
  useEffect(() => {
    const checkAvailability = async () => {
      setLoadingSlots(true);
      const generatedSlots = generateTimeSlots(date, duration);
      const updatedSlots: TimeSlot[] = [];

      // Check each slot for availability
      for (const slot of generatedSlots) {
        const available = await checkSlotAvailability(
          date,
          slot.time,
          duration
        );
        updatedSlots.push({
          ...slot,
          available,
        });
      }

      setSlots(updatedSlots);
      setCheckedSlots(new Set(generatedSlots.map((s) => s.time)));
      setLoadingSlots(false);
    };

    checkAvailability();
  }, [date, duration]);

  /**
   * Format time string for display (12-hour format)
   */
  const formatTime = (time: string): string => {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    return `${displayHours}:${String(minutes).padStart(2, '0')} ${period}`;
  };

  /**
   * Group slots by hour for better layout
   */
  const groupedSlots = slots.reduce(
    (acc, slot) => {
      const hour = slot.time.split(':')[0];
      if (!acc[hour]) acc[hour] = [];
      acc[hour].push(slot);
      return acc;
    },
    {} as Record<string, TimeSlot[]>
  );

  const dateStr = date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Available Times on {dateStr}
      </h3>

      {loadingSlots || loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Checking availability...</p>
        </div>
      ) : slots.length === 0 ? (
        <p className="text-gray-600 text-center py-8">
          No available slots for this date. Please select another date.
        </p>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedSlots).map(([hour, hourSlots]) => (
            <div key={hour}>
              <h4 className="text-sm font-medium text-gray-700 mb-3">
                {parseInt(hour) >= 12
                  ? `${parseInt(hour) === 12 ? 12 : parseInt(hour) - 12} PM`
                  : `${parseInt(hour)} AM`}
              </h4>
              <div className="grid grid-cols-3 gap-3">
                {hourSlots.map((slot) => (
                  <button
                    key={slot.time}
                    onClick={() => {
                      if (slot.available) onTimeSelect(slot.time);
                    }}
                    disabled={!slot.available}
                    className={`
                      py-3 px-2 rounded-lg font-medium transition text-sm
                      ${
                        !slot.available
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : ''
                      }
                      ${
                        slot.available && selectedTime === slot.time
                          ? 'bg-pink-600 text-white'
                          : ''
                      }
                      ${
                        slot.available && selectedTime !== slot.time
                          ? 'bg-pink-50 text-pink-700 hover:bg-pink-100'
                          : ''
                      }
                    `}
                  >
                    {formatTime(slot.time)}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Service Duration Info */}
      <div className="mt-6 pt-4 border-t border-gray-200 text-sm text-gray-600">
        <p>
          ⏱️ Service duration:{' '}
          <span className="font-medium">
            {duration < 60
              ? `${duration} minutes`
              : `${Math.floor(duration / 60)}h ${duration % 60}m`}
          </span>
        </p>
      </div>
    </Card>
  );
}
