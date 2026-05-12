import { useEffect, useRef } from 'react';
import { Plane, Package, TrendingUp, ClipboardCheck, Users, BarChart3 } from 'lucide-react';
import { FluidStreamCanvas } from '@/components/FluidStreamCanvas';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const services = [
  {
    icon: Plane,
    title: 'Airline Commercial Operations',
    description: 'Full-spectrum management of airline commercial strategy and revenue optimization.',
  },
  {
    icon: Package,
    title: 'Cargo Coordination & Logistics',
    description: 'End-to-end cargo handling, freight forwarding, and supply chain solutions.',
  },
  {
    icon: TrendingUp,
    title: 'Aviation Business Development',
    description: 'Strategic growth planning, market entry, and partnership facilitation.',
  },
  {
    icon: ClipboardCheck,
    title: 'Airline Setup & Consulting',
    description: 'Complete airline establishment — from regulatory approvals to operational launch.',
  },
  {
    icon: Users,
    title: 'Stakeholder Management',
    description: 'Building and maintaining strategic relationships across the aviation ecosystem.',
  },
  {
    icon: BarChart3,
    title: 'Route Planning & Optimization',
    description: 'Data-driven route analysis for maximum profitability and efficiency.',
  },
];

export default function Services() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardsRef.current) return;
    const cards = cardsRef.current.children;

    gsap.fromTo(
      cards,
      { y: 60, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: cardsRef.current,
          start: 'top 80%',
          once: true,
        },
      }
    );

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative w-full"
      style={{ background: '#0A1128', padding: '120px 0' }}
    >
      {/* Particle Stream Background */}
      <FluidStreamCanvas opacity={0.6} />

      {/* Content */}
      <div className="relative z-10 max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="mb-16">
          <div className="label-style text-orange" style={{ letterSpacing: '0.1em' }}>
            WHAT WE DO
          </div>
          <h2
            className="font-outfit text-text-primary mt-3"
            style={{
              fontSize: 'clamp(1.75rem, 4vw, 3rem)',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              lineHeight: 1.2,
            }}
          >
            Comprehensive Aviation &amp; Logistics Solutions
          </h2>
        </div>

        <div
          ref={cardsRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {services.map((service) => (
            <div
              key={service.title}
              className="glass-panel p-8 group cursor-default"
            >
              <service.icon
                size={48}
                strokeWidth={1.5}
                className="text-orange group-hover:text-orange-glow transition-colors duration-400"
              />
              <h3
                className="font-inter text-text-primary mt-5"
                style={{ fontSize: '1.25rem', fontWeight: 600, letterSpacing: '-0.01em' }}
              >
                {service.title}
              </h3>
              <p
                className="font-inter text-text-secondary mt-2"
                style={{ fontSize: '1rem', lineHeight: 1.6 }}
              >
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
