// src/components/Footer.tsx
// Footer component

import Image from 'next/image';
import { Container } from '@/frontend/components/ui/Container';
import Link from 'next/link';

/**
 * Footer with links, copyright, and contact info.
 * Modern, elegant footer design with gradient accents.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-gray-900 text-gray-300 overflow-hidden">
      {/* Decorative gradient line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-pink-500 via-purple-500 to-pink-500" />
      
      {/* Background pattern overlay */}
      <div className="absolute inset-0 opacity-5">
        <Image
          src="/images/Backgroundpatterns.jpg.jpg"
          alt=""
          fill
          className="object-cover"
        />
      </div>

      <Container className="relative z-10 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Column 1: About */}
          <div className="lg:col-span-1">
            <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-linear-to-r from-pink-400 to-purple-400 mb-4">
              ✨ SalonHub
            </h3>
            <p className="text-gray-400 leading-relaxed mb-6">
              Your premier destination for luxury beauty services. Experience excellence in every appointment.
            </p>
            {/* Social Icons */}
            <div className="flex gap-4">
              {['📘', '📸', '🐦', '💼'].map((icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-linear-to-r hover:from-pink-500 hover:to-purple-500 transition-all"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-white font-bold mb-6 text-lg">Quick Links</h3>
            <ul className="space-y-3">
              {[
                { href: '/', label: 'Home' },
                { href: '/services', label: 'Services' },
                { href: '/booking', label: 'Book Now' },
                { href: '/dashboard', label: 'Dashboard' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-pink-400 transition flex items-center gap-2 group"
                  >
                    <span className="w-0 group-hover:w-2 h-0.5 bg-pink-500 transition-all" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact */}
          <div>
            <h3 className="text-white font-bold mb-6 text-lg">Contact Us</h3>
            <ul className="space-y-4 text-gray-400">
              <li className="flex items-start gap-3">
                <span className="text-pink-400">📍</span>
                <span>123 Beauty Lane<br />New York, NY 10001</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-pink-400">📞</span>
                <span>(555) 123-4567</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-pink-400">✉️</span>
                <a href="mailto:hello@salonhub.com" className="hover:text-pink-400 transition">
                  hello@salonhub.com
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Hours */}
          <div>
            <h3 className="text-white font-bold mb-6 text-lg">Opening Hours</h3>
            <ul className="space-y-3 text-gray-400">
              <li className="flex justify-between">
                <span>Mon - Fri</span>
                <span className="text-white">9:00 - 20:00</span>
              </li>
              <li className="flex justify-between">
                <span>Saturday</span>
                <span className="text-white">10:00 - 18:00</span>
              </li>
              <li className="flex justify-between">
                <span>Sunday</span>
                <span className="text-white">Closed</span>
              </li>
            </ul>
            {/* CTA Button */}
            <Link
              href="/booking"
              className="inline-block mt-6 px-6 py-3 bg-linear-to-r from-pink-500 to-purple-600 text-white rounded-lg font-medium hover:from-pink-600 hover:to-purple-700 transition-all shadow-lg shadow-pink-500/25"
            >
              Book Appointment
            </Link>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            &copy; {currentYear} SalonHub. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-gray-500">
            <a href="#" className="hover:text-pink-400 transition">Privacy Policy</a>
            <a href="#" className="hover:text-pink-400 transition">Terms of Service</a>
            <a href="#" className="hover:text-pink-400 transition">Cookie Policy</a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
