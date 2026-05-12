import { useEffect, useRef } from 'react';
import { ExternalLink } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function CEOProfile() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current || !imageRef.current) return;

    // Card entrance
    gsap.fromTo(
      cardRef.current,
      { y: 60, opacity: 0, scale: 0.97 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
          once: true,
        },
      }
    );

    // Image entrance
    gsap.fromTo(
      imageRef.current,
      { scale: 1.05, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 1.2,
        delay: 0.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
          once: true,
        },
      }
    );

    // Text elements stagger
    const textEls = cardRef.current.querySelectorAll('.ceo-anim');
    gsap.fromTo(
      textEls,
      { y: 15, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.3,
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
      id="ceo"
      ref={sectionRef}
      className="relative w-full"
      style={{ background: '#03045E', padding: '120px 0' }}
    >
      <div className="max-w-[1000px] mx-auto px-6 lg:px-10">
        <div
          ref={cardRef}
          className="rounded-2xl overflow-hidden"
          style={{
            background: '#0A1128',
            border: '1px solid rgba(242,140,0,0.2)',
            padding: '3rem',
            boxShadow: '0 30px 80px rgba(0,0,0,0.4)',
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-[35%_65%] gap-8 lg:gap-12">
            {/* Image */}
            <div ref={imageRef}>
              <img
                src="/images/ceo.jpg"
                alt="Abdulkareem Musa, CEO"
                className="w-full rounded-xl"
                style={{
                  boxShadow: '0 0 60px rgba(242,140,0,0.15)',
                  objectFit: 'cover',
                  maxHeight: '450px',
                }}
              />
            </div>

            {/* Text */}
            <div className="flex flex-col justify-center">
              <div className="ceo-anim label-style text-orange" style={{ letterSpacing: '0.1em' }}>
                MEET OUR CEO
              </div>
              <h2
                className="ceo-anim font-outfit text-text-primary mt-2"
                style={{
                  fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                  fontWeight: 600,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.2,
                }}
              >
                Abdulkareem Musa
              </h2>
              <p
                className="ceo-anim font-inter text-text-secondary mt-1"
                style={{ fontSize: '1rem' }}
              >
                Chief Executive Officer &amp; Founder
              </p>

              {/* Divider */}
              <div
                className="ceo-anim my-6"
                style={{
                  width: '60px',
                  height: '2px',
                  background: '#F28C00',
                }}
              />

              <p
                className="ceo-anim font-inter text-text-primary"
                style={{ fontSize: '1rem', lineHeight: 1.7 }}
              >
                Abdulkareem Musa is a seasoned aviation professional with extensive experience across
                Nigeria&apos;s aviation sector. As the founder and CEO of Kinetics Logistics and Allied
                Services Limited, he has been instrumental in establishing multiple airline operations
                and developing strategic partnerships that continue to shape the industry.
              </p>

              <button
                className="ceo-anim btn-secondary mt-6 self-start"
                onClick={() => window.open('https://linkedin.com', '_blank')}
              >
                Connect on LinkedIn
                <ExternalLink size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
