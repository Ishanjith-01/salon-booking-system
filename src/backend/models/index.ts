// User types
export interface User {
  id: string;
  email: string;
  displayName: string;
  phone?: string;
  role: 'customer' | 'admin';
  createdAt: Date;
}

// Service types
export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // in minutes
  image?: string;
  createdAt: Date;
}

// Booking types
export interface Booking {
  id: string;
  userId: string;
  serviceId: string;
  date: Date;
  time: string; // Format: "HH:mm" (e.g., "14:30")
  stylistId?: string;
  status: 'confirmed' | 'cancelled' | 'completed';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Stylist/Staff types
export interface Stylist {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialties: string[]; // Array of service IDs they specialize in
  isActive: boolean;
  createdAt: Date;
}

// Availability/Time slot types
export interface Availability {
  id: string;
  date: Date;
  startTime: string; // Format: "HH:mm"
  endTime: string; // Format: "HH:mm"
  slotDuration: number; // in minutes (e.g., 30)
  isBooked: boolean;
  stylistId?: string;
  createdAt: Date;
}
