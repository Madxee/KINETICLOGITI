import { useEffect, useRef } from 'react';
import { FluidStreamCanvas } from '@/components/FluidStreamCanvas';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!leftRef.current || !rightRef.current) return;

    gsap.fromTo(
      leftRef.current,
      { x: -40, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
          once: true,
        },
      }
    );

    gsap.fromTo(
      rightRef.current,
      { x: 40, opacity: 0, scale: 0.95 },
      {
        x: 0,
        opacity: 1,
        scale: 1,
        duration: 0.9,
        delay: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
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
      id="about"
      ref={sectionRef}
      className="relative w-full"
      style={{ background: '#0A1128', padding: '120px 0' }}
    >
      {/* Particle Stream Background */}
      <FluidStreamCanvas opacity={0.5} />

      {/* Content */}
      <div className="relative z-10 max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-[55%_45%] gap-10 lg:gap-16 items-center">
          {/* Left Column — Text */}
          <div ref={leftRef}>
            <div className="label-style text-orange" style={{ letterSpacing: '0.1em' }}>
              ABOUT KINETICS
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
              Driving Nigeria&apos;s Aviation Industry Forward
            </h2>
            <p
              className="font-inter text-text-primary mt-6"
              style={{ fontSize: '1.125rem', lineHeight: 1.7 }}
            >
              Kinetics Logistics and Allied Services Limited is a premier aviation consultancy and
              logistics firm dedicated to transforming Nigeria&apos;s aviation landscape. We combine
              deep industry expertise with innovative strategies to deliver measurable results.
            </p>
            <p
              className="font-inter text-text-secondary mt-4"
              style={{ fontSize: '1rem', lineHeight: 1.7 }}
            >
              From airline establishment to day-to-day operational management, our team brings
              decades of hands-on experience across every facet of commercial aviation. We partner
              with airlines, cargo operators, and aviation stakeholders to build sustainable,
              profitable businesses.
            </p>
            <button
              onClick={() => document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn-secondary mt-8"
            >
              Learn More About Us
            </button>
          </div>

          {/* Right Column — Image */}
          <div ref={rightRef}>
            <img
              src="/images/ceo.jpg"
              alt="Abdulkareem Musa, CEO of Kinetics Logistics and Allied Services Limited"
              className="w-full rounded-xl"
              style={{
                border: '1px solid rgba(240, 237, 230, 0.08)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
                objectFit: 'cover',
                maxHeight: '600px',
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
