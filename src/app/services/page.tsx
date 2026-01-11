// src/app/services/page.tsx
// Services page showing all available salon services in a grid

'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Header, Footer } from '@/frontend/components/layout';
import { ServiceCard, ServiceCardSkeleton, ServiceFilter } from '@/frontend/components/features';
import { Container } from '@/frontend/components/ui';
import { fetchServices, Service } from '@/backend/models/service.model';

/**
 * Services Page
 * Fetches and displays all salon services in a responsive grid.
 * Each service card shows name, description, price, duration, and book button.
 */
export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [filteredServices, setFilteredServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load services from Firestore on component mount
   * Show loading state while fetching, error if query fails
   */
  useEffect(() => {
    const loadServices = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchServices();

        if (data.length === 0) {
          setError('No services found. Please add services in Firestore.');
        } else {
          setServices(data);
          setFilteredServices(data);
        }
      } catch (err) {
        setError('Failed to load services. Please try again.');
        console.error('Error loading services:', err);
      } finally {
        setLoading(false);
      }
    };

    loadServices();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header Navigation */}
      <Header />

      {/* Hero Section for Services */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/services.jpg.jpg"
            alt="Salon Services"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-r from-gray-900/95 via-gray-900/90 to-purple-900/90" />
        </div>

        <Container className="relative z-10">
          <div className="max-w-2xl">
            <span className="inline-block px-4 py-1.5 bg-white/10 backdrop-blur-sm text-white/90 rounded-full text-sm font-medium mb-4 border border-white/20">
              Our Services
            </span>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
              Premium Beauty
              <span className="block text-transparent bg-clip-text bg-linear-to-r from-pink-300 to-purple-300">
                Services
              </span>
            </h1>
            <p className="text-xl text-white/70 max-w-xl">
              Choose from our selection of professional salon services performed by expert stylists using premium products.
            </p>
          </div>
        </Container>
      </section>

      {/* Main Content */}
      <main className="flex-1 py-16">
        <Container>
          {/* Loading State */}
          {loading && (
            <ServiceCardSkeleton count={6} />
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-8 flex items-center gap-3">
              <span className="text-2xl">⚠️</span>
              {error}
            </div>
          )}

          {/* Services Grid */}
          {!loading && services.length > 0 && (
            <>
              <ServiceFilter
                services={services}
                onFilterChange={setFilteredServices}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
                {filteredServices.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
              {filteredServices.length === 0 && (
                <div className="text-center py-16">
                  <span className="text-6xl mb-4 block">🔍</span>
                  <p className="text-gray-600 text-lg">No services match your filters.</p>
                </div>
              )}
            </>
          )}

          {/* Empty State */}
          {!loading && services.length === 0 && !error && (
            <div className="text-center py-16">
              <p className="text-gray-600 mb-4">No services available yet.</p>
              <p className="text-sm text-gray-500">
                Check back soon or contact us for information.
              </p>
            </div>
          )}
        </Container>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
