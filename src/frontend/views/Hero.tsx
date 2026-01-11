// src/components/Hero.tsx
// Hero section with main call-to-action

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/frontend/components/ui/Button';
import { Container } from '@/frontend/components/ui/Container';

/**
 * Hero section - the first thing users see.
 * Large headline, description, and call-to-action button.
 * Uses background image with gradient overlay.
 */
export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/salon-interior.jpg.jpg"
          alt="Luxury Salon Interior"
          fill
          className="object-cover"
          priority
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-linear-to-r from-rose-900/90 via-pink-800/80 to-purple-900/90" />
      </div>

      {/* Floating Decorative Elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-pink-500/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />

      <Container className="relative z-10">
        <div className="max-w-3xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/90 text-sm mb-6 border border-white/20">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Now accepting online bookings
          </div>

          {/* Main Headline */}
          <h1 className="mb-6 text-5xl md:text-7xl font-bold text-white leading-tight">
            Experience
            <span className="block text-transparent bg-clip-text bg-linear-to-r from-pink-300 to-purple-300">
              Luxury Beauty
            </span>
            Like Never Before
          </h1>

          {/* Subheading */}
          <p className="mb-10 text-xl text-white/80 max-w-xl leading-relaxed">
            Discover our premium salon services with expert stylists. 
            Book your perfect appointment in seconds and transform your look today.
          </p>

          {/* Call-to-Action Buttons */}
          <div className="flex flex-wrap gap-4">
            <Link href="/services">
              <Button variant="primary" size="lg" className="bg-white text-pink-600 hover:bg-pink-50 shadow-xl shadow-pink-500/25">
                Explore Services →
              </Button>
            </Link>
            <Link href="/booking">
              <Button variant="outline" size="lg" className="border-white text-white hover:bg-white/10">
                Book Now
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 flex gap-12">
            <div>
              <p className="text-4xl font-bold text-white">500+</p>
              <p className="text-white/60 text-sm">Happy Clients</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-white">15+</p>
              <p className="text-white/60 text-sm">Expert Stylists</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-white">4.9</p>
              <p className="text-white/60 text-sm">Customer Rating</p>
            </div>
          </div>
        </div>
      </Container>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
        <div className="w-6 h-10 border-2 border-white/40 rounded-full flex justify-center">
          <div className="w-1.5 h-3 bg-white/60 rounded-full mt-2 animate-bounce" />
        </div>
      </div>
    </section>
  );
}
