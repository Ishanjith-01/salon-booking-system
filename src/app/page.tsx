import { Header, Footer } from '@/frontend/components/layout';
import { Hero, Features } from '@/frontend/views';

/**
 * Home/Landing Page
 * Shows hero section with CTA, features, and footer
 * This is the first page users see when visiting the app
 */
export default function Home() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header with navigation */}
      <Header />

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero section with main CTA */}
        <Hero />

        {/* Features section */}
        <Features />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
