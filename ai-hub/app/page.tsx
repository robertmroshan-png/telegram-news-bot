import Header from '@/components/Header';
import FloatingParticles from '@/components/FloatingParticles';
import HeroSection from '@/components/HeroSection';
import CategoriesSection from '@/components/CategoriesSection';
import FeaturedModels from '@/components/FeaturedModels';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <FloatingParticles />
      <Header />

      <main className="flex-1 relative">
        <HeroSection />
        <CategoriesSection />
        <FeaturedModels />
      </main>

      <Footer />
    </div>
  );
}
