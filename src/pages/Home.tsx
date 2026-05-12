import { useEffect } from 'react';
import Navigation from '@/sections/Navigation';
import Hero from '@/sections/Hero';
import Services from '@/sections/Services';
import Stats from '@/sections/Stats';
import About from '@/sections/About';
import CEOProfile from '@/sections/CEOProfile';
import Contact from '@/sections/Contact';
import Footer from '@/sections/Footer';

export default function Home() {
  useEffect(() => {
    // Smooth scroll with native behavior
    document.documentElement.style.scrollBehavior = 'smooth';
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  return (
    <div className="min-h-screen" style={{ background: '#0A1128' }}>
      <Navigation />
      <Hero />

      {/* Section transition gradient */}
      <div
        style={{
          height: '60px',
          background: 'linear-gradient(to bottom, #0A1128, #0A1128)',
        }}
      />

      <Services />

      {/* Section transition gradient */}
      <div
        style={{
          height: '60px',
          background: 'linear-gradient(to bottom, #0A1128, #03045E)',
        }}
      />

      <Stats />

      {/* Section transition gradient */}
      <div
        style={{
          height: '60px',
          background: 'linear-gradient(to bottom, #03045E, #0A1128)',
        }}
      />

      <About />

      {/* Section transition gradient */}
      <div
        style={{
          height: '60px',
          background: 'linear-gradient(to bottom, #0A1128, #03045E)',
        }}
      />

      <CEOProfile />

      {/* Section transition gradient */}
      <div
        style={{
          height: '60px',
          background: 'linear-gradient(to bottom, #03045E, #0A1128)',
        }}
      />

      <Contact />
      <Footer />
    </div>
  );
}
