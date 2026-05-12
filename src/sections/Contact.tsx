import { useEffect, useRef } from 'react';
import { Phone, Mail } from 'lucide-react';
import { FluidStreamCanvas } from '@/components/FluidStreamCanvas';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const els = sectionRef.current.querySelectorAll('.contact-anim');
    gsap.fromTo(
      els,
      { y: 30, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        stagger: 0.15,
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
      id="contact"
      ref={sectionRef}
      className="relative w-full"
      style={{ background: '#0A1128', padding: '120px 0' }}
    >
      {/* Particle Stream Background (subtle) */}
      <FluidStreamCanvas opacity={0.3} />

      {/* Content */}
      <div className="relative z-10 max-w-[700px] mx-auto px-6 lg:px-10 text-center">
        <div className="contact-anim label-style text-orange" style={{ letterSpacing: '0.1em' }}>
          GET IN TOUCH
        </div>
        <h2
          className="contact-anim font-outfit text-text-primary mt-3"
          style={{
            fontSize: 'clamp(1.75rem, 4vw, 3rem)',
            fontWeight: 600,
            letterSpacing: '-0.02em',
            lineHeight: 1.2,
          }}
        >
          Ready to Transform Your Aviation Operations?
        </h2>
        <p
          className="contact-anim font-inter text-text-secondary mt-6 mx-auto"
          style={{ fontSize: '1.125rem', lineHeight: 1.7, maxWidth: '550px' }}
        >
          Whether you&apos;re launching a new airline, optimizing cargo operations, or seeking
          strategic aviation consulting — our team is ready to partner with you.
        </p>

        <div className="contact-anim flex flex-wrap items-center justify-center gap-4 mt-10">
          <a
            href="mailto:info@kineticssa.com.ng"
            className="btn-primary !py-4 !px-10"
          >
            Schedule a Consultation
          </a>
          <a
            href="mailto:info@kineticssa.com.ng"
            className="btn-secondary"
          >
            Send an Email
          </a>
        </div>

        {/* Contact Info */}
        <div className="contact-anim flex flex-wrap items-center justify-center gap-8 mt-12">
          <a
            href="tel:+2347081686843"
            className="flex items-center gap-2 text-text-secondary hover:text-orange transition-colors duration-300"
          >
            <Phone size={16} />
            <span className="font-mono" style={{ fontSize: '0.875rem', letterSpacing: '0.05em' }}>
              +234 708 168 6843
            </span>
          </a>
          <a
            href="mailto:info@kineticssa.com.ng"
            className="flex items-center gap-2 text-text-secondary hover:text-orange transition-colors duration-300"
          >
            <Mail size={16} />
            <span className="font-mono" style={{ fontSize: '0.875rem', letterSpacing: '0.05em' }}>
              info@kineticssa.com.ng
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
