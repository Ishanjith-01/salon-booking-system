/**
 * Auth Layout
 * Wraps login and signup pages with a centered, minimal design
 * Ensures consistent styling across all authentication pages
 */

import Image from 'next/image';
import Link from 'next/link';
import { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left Side - Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          {/* Logo/Brand at top */}
          <Link href="/" className="block text-center mb-8">
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-linear-to-r from-pink-600 to-purple-600">
              ✨ SalonHub
            </h1>
            <p className="text-gray-500 text-sm mt-2">Your beauty, our passion</p>
          </Link>

          {/* Form Container */}
          <div className="bg-white rounded-2xl p-8 shadow-xl border border-gray-100">
            {children}
          </div>

          {/* Footer note */}
          <p className="text-center text-gray-400 text-xs mt-8">
            © 2025 SalonHub. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right Side - Image (hidden on mobile) */}
      <div className="hidden lg:block lg:flex-1 relative">
        <Image
          src="/images/Stylists.jpg.jpg"
          alt="Salon Stylist"
          fill
          className="object-cover"
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-linear-to-br from-pink-600/90 to-purple-700/90" />
        
        {/* Content on Image */}
        <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-white">
          <div className="max-w-md text-center">
            <h2 className="text-4xl font-bold mb-4">
              Welcome to the Ultimate Salon Experience
            </h2>
            <p className="text-white/80 text-lg mb-8">
              Join thousands of happy customers who trust us for their beauty needs.
            </p>
            
            {/* Testimonial Card */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <p className="text-white/90 italic mb-4">
                "Best salon experience I've ever had! The booking was so easy and the service was amazing."
              </p>
              <div className="flex items-center justify-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  👩
                </div>
                <div className="text-left">
                  <p className="font-medium text-sm">Sarah Johnson</p>
                  <p className="text-white/60 text-xs">Regular Customer</p>
                </div>
              </div>
            </div>
            
            {/* Stats */}
            <div className="flex justify-center gap-8 mt-8">
              <div>
                <p className="text-3xl font-bold">4.9</p>
                <p className="text-white/60 text-sm">Rating</p>
              </div>
              <div>
                <p className="text-3xl font-bold">500+</p>
                <p className="text-white/60 text-sm">Reviews</p>
              </div>
              <div>
                <p className="text-3xl font-bold">15+</p>
                <p className="text-white/60 text-sm">Stylists</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
