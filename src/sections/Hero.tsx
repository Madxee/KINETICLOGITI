import { useEffect, useRef } from 'react';
import { ChevronDown, ArrowRight } from 'lucide-react';
import gsap from 'gsap';

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const chevronRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.to(labelRef.current, { opacity: 1, y: 0, duration: 0.6 }, 0.2)
      .to(h1Ref.current, { opacity: 1, y: 0, duration: 0.8 }, 0.4)
      .to(subtitleRef.current, { opacity: 1, y: 0, duration: 0.6 }, 0.6)
      .to(ctaRef.current, { opacity: 1, y: 0, duration: 0.5 }, 0.8)
      .to(chevronRef.current, { opacity: 1, duration: 0.5 }, 1.2);

    return () => { tl.kill(); };
  }, []);

  const scrollTo = (href: string) => {
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative w-full overflow-hidden"
      style={{ height: '100vh' }}
    >
      {/* Background Video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        poster="/images/ceo.jpg"
      >
        <source src="/videos/hero.mp4" type="video/mp4" />
      </video>

      {/* Dark Overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, rgba(3,4,94,0.3) 0%, rgba(10,17,40,0.7) 100%)',
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-6 text-center">
        <div
          ref={labelRef}
          className="label-style text-orange opacity-0"
          style={{ transform: 'translateY(20px)', marginBottom: '1.5rem', letterSpacing: '0.15em' }}
        >
          NIGERIA&apos;S PREMIER AVIATION &amp; LOGISTICS PARTNER
        </div>

        <h1
          ref={h1Ref}
          className="font-outfit text-text-primary opacity-0"
          style={{
            transform: 'translateY(30px)',
            fontSize: 'clamp(2.5rem, 6vw, 5rem)',
            fontWeight: 700,
            letterSpacing: '-0.03em',
            lineHeight: 1.1,
            maxWidth: '900px',
            textShadow: '0 4px 30px rgba(0,0,0,0.5)',
          }}
        >
          Engineering Excellence in Aviation &amp; Logistics
        </h1>

        <p
          ref={subtitleRef}
          className="font-inter text-text-secondary opacity-0"
          style={{
            transform: 'translateY(20px)',
            fontSize: 'clamp(1rem, 1.5vw, 1.125rem)',
            maxWidth: '600px',
            marginTop: '1.5rem',
            lineHeight: 1.6,
          }}
        >
          Strategic consulting, cargo coordination, and operational management — delivering results across Nigeria&apos;s aviation sector.
        </p>

        <div
          ref={ctaRef}
          className="flex flex-wrap items-center justify-center gap-4 opacity-0"
          style={{ transform: 'translateY(15px)', marginTop: '2.5rem' }}
        >
          <button onClick={() => scrollTo('#services')} className="btn-primary">
            Explore Services
          </button>
          <button onClick={() => scrollTo('#ceo')} className="btn-secondary">
            Meet Our CEO
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div
        ref={chevronRef}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-0 animate-pulse-opacity"
      >
        <span className="font-mono text-text-secondary" style={{ fontSize: '0.625rem', letterSpacing: '0.1em' }}>
          SCROLL
        </span>
        <ChevronDown size={20} className="text-text-secondary" />
      </div>
    </section>
  );
}
