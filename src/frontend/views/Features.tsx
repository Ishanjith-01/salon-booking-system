// src/components/Features.tsx
// Features section showing key benefits

import Image from 'next/image';
import { Container } from '@/frontend/components/ui/Container';

interface Feature {
  icon: string;
  title: string;
  description: string;
}

const features: Feature[] = [
  {
    icon: '📅',
    title: 'Easy Booking',
    description: 'Schedule appointments in just a few clicks. No waiting on hold.',
  },
  {
    icon: '💅',
    title: 'Expert Stylists',
    description: 'Choose from our team of professional and experienced stylists.',
  },
  {
    icon: '⏰',
    title: 'Real-time Updates',
    description: 'Get instant confirmations and reminders for your bookings.',
  },
  {
    icon: '💰',
    title: 'Best Prices',
    description: 'Transparent pricing with no hidden fees. See prices upfront.',
  },
];

/**
 * Features section showing why users should book with us.
 * Displays 4 key features in a responsive grid with background image.
 */
export function Features() {
  return (
    <section className="relative py-24 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-linear-to-b from-gray-50 to-white" />
      <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-pink-500 via-purple-500 to-pink-500" />
      
      <Container className="relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 bg-pink-100 text-pink-600 rounded-full text-sm font-medium mb-4">
            Why Choose Us
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            The <span className="text-transparent bg-clip-text bg-linear-to-r from-pink-600 to-purple-600">Perfect</span> Salon Experience
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            We make booking salon appointments simple and enjoyable
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {features.map((feature, index) => (
            <div 
              key={feature.title} 
              className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Icon with gradient background */}
              <div className="w-16 h-16 mb-6 rounded-2xl bg-linear-to-br from-pink-500 to-purple-600 flex items-center justify-center text-3xl shadow-lg shadow-pink-500/25 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>

              {/* Title */}
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {feature.title}
              </h3>

              {/* Description */}
              <p className="text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* About Section with Image */}
        <div className="grid lg:grid-cols-2 gap-12 items-center mt-24">
          <div className="relative">
            <div className="absolute -inset-4 bg-linear-to-r from-pink-500 to-purple-600 rounded-3xl blur-2xl opacity-20" />
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src="/images/AboutFeatures.jpg.jpg"
                alt="Our Salon"
                width={600}
                height={400}
                className="w-full h-auto object-cover"
              />
            </div>
            {/* Floating Card */}
            <div className="absolute -bottom-6 -right-6 bg-white rounded-2xl p-6 shadow-xl border border-gray-100">
              <p className="text-3xl font-bold text-pink-600">10+</p>
              <p className="text-gray-600 text-sm">Years Experience</p>
            </div>
          </div>
          
          <div>
            <span className="inline-block px-4 py-1.5 bg-purple-100 text-purple-600 rounded-full text-sm font-medium mb-4">
              About Us
            </span>
            <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Where Beauty Meets Excellence
            </h3>
            <p className="text-gray-600 mb-6 leading-relaxed">
              Our salon combines cutting-edge techniques with a warm, welcoming atmosphere. 
              Every visit is designed to make you feel special and leave looking your absolute best.
            </p>
            <ul className="space-y-4">
              {['Premium Products Only', 'Certified Professionals', 'Personalized Service', 'Modern Techniques'].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-linear-to-r from-pink-500 to-purple-600 flex items-center justify-center text-white text-xs">✓</span>
                  <span className="text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
