// src/lib/email.ts
// Email notification functions for booking confirmations, reminders, and cancellations
// Uses EmailJS - a simple, client-side email service (no backend needed)

// EmailJS Configuration
// Set your EmailJS Service ID, Template ID, and Public Key as environment variables
const EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || '';
const EMAILJS_TEMPLATE_ID_CONFIRMATION = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_CONFIRMATION || '';
const EMAILJS_TEMPLATE_ID_REMINDER = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_REMINDER || '';
const EMAILJS_TEMPLATE_ID_CANCELLATION = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_CANCELLATION || '';
const EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || '';

// Initialize EmailJS on client side
export function initEmailJS() {
  if (typeof window !== 'undefined' && EMAILJS_PUBLIC_KEY) {
    // EmailJS will be available as window.emailjs after loading
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/index.min.js';
    script.async = true;
    script.onload = () => {
      if (window.emailjs) {
        window.emailjs.init(EMAILJS_PUBLIC_KEY);
      }
    };
    document.head.appendChild(script);
  }
}

export interface EmailData {
  to_email: string;
  to_name: string;
  customer_name: string;
  service_name: string;
  appointment_date: string;
  appointment_time: string;
  stylist_name: string;
  service_price: string;
  salon_name: string;
  salon_phone: string;
  salon_email: string;
}

/**
 * Send booking confirmation email to customer
 */
export async function sendConfirmationEmail(
  customerEmail: string,
  customerName: string,
  serviceName: string,
  appointmentDate: string,
  appointmentTime: string,
  stylistName: string,
  price: number
): Promise<boolean> {
  try {
    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID_CONFIRMATION) {
      console.warn('EmailJS not configured. Skipping confirmation email.');
      return true; // Don't fail the booking if email service isn't set up
    }

    const emailData: EmailData = {
      to_email: customerEmail,
      to_name: customerName,
      customer_name: customerName,
      service_name: serviceName,
      appointment_date: appointmentDate,
      appointment_time: appointmentTime,
      stylist_name: stylistName,
      service_price: `$${price.toFixed(2)}`,
      salon_name: 'Beautiful Salon',
      salon_phone: '(555) 123-4567',
      salon_email: 'contact@beautifulsalon.com',
    };

    if (window.emailjs) {
      await window.emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID_CONFIRMATION,
        emailData
      );
      console.log('Confirmation email sent successfully');
      return true;
    } else {
      console.warn('EmailJS not initialized');
      return true;
    }
  } catch (error) {
    console.error('Failed to send confirmation email:', error);
    // Don't throw - email failure shouldn't block booking
    return true;
  }
}

/**
 * Send appointment reminder email (24 hours before)
 */
export async function sendReminderEmail(
  customerEmail: string,
  customerName: string,
  serviceName: string,
  appointmentDate: string,
  appointmentTime: string,
  stylistName: string
): Promise<boolean> {
  try {
    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID_REMINDER) {
      console.warn('EmailJS not configured. Skipping reminder email.');
      return true;
    }

    const emailData: EmailData = {
      to_email: customerEmail,
      to_name: customerName,
      customer_name: customerName,
      service_name: serviceName,
      appointment_date: appointmentDate,
      appointment_time: appointmentTime,
      stylist_name: stylistName,
      service_price: '',
      salon_name: 'Beautiful Salon',
      salon_phone: '(555) 123-4567',
      salon_email: 'contact@beautifulsalon.com',
    };

    if (window.emailjs) {
      await window.emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID_REMINDER,
        emailData
      );
      console.log('Reminder email sent successfully');
      return true;
    } else {
      console.warn('EmailJS not initialized');
      return true;
    }
  } catch (error) {
    console.error('Failed to send reminder email:', error);
    return true;
  }
}

/**
 * Send cancellation email to customer
 */
export async function sendCancellationEmail(
  customerEmail: string,
  customerName: string,
  serviceName: string,
  appointmentDate: string,
  appointmentTime: string,
  reason?: string
): Promise<boolean> {
  try {
    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID_CANCELLATION) {
      console.warn('EmailJS not configured. Skipping cancellation email.');
      return true;
    }

    const emailData: EmailData = {
      to_email: customerEmail,
      to_name: customerName,
      customer_name: customerName,
      service_name: serviceName,
      appointment_date: appointmentDate,
      appointment_time: appointmentTime,
      stylist_name: 'N/A',
      service_price: '',
      salon_name: 'Beautiful Salon',
      salon_phone: '(555) 123-4567',
      salon_email: 'contact@beautifulsalon.com',
    };

    if (window.emailjs) {
      await window.emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID_CANCELLATION,
        emailData
      );
      console.log('Cancellation email sent successfully');
      return true;
    } else {
      console.warn('EmailJS not initialized');
      return true;
    }
  } catch (error) {
    console.error('Failed to send cancellation email:', error);
    return true;
  }
}

/**
 * Send admin notification email when new booking is created
 */
export async function sendAdminNotificationEmail(
  adminEmail: string,
  customerName: string,
  serviceName: string,
  appointmentDate: string,
  appointmentTime: string,
  customerPhone: string
): Promise<boolean> {
  try {
    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID_CONFIRMATION) {
      return true;
    }

    const emailData: EmailData = {
      to_email: adminEmail,
      to_name: 'Admin',
      customer_name: customerName,
      service_name: serviceName,
      appointment_date: appointmentDate,
      appointment_time: appointmentTime,
      stylist_name: 'Pending Assignment',
      service_price: '',
      salon_name: 'Beautiful Salon',
      salon_phone: customerPhone,
      salon_email: 'contact@beautifulsalon.com',
    };

    if (window.emailjs) {
      await window.emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID_CONFIRMATION,
        emailData
      );
      return true;
    }
    return true;
  } catch (error) {
    console.error('Failed to send admin notification:', error);
    return true;
  }
}

/**
 * Declare emailjs on window for TypeScript
 */
declare global {
  interface Window {
    emailjs?: {
      init: (publicKey: string) => void;
      send: (serviceId: string, templateId: string, data: EmailData) => Promise<unknown>;
    };
  }
}
