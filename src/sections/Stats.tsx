import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface StatItem {
  target: number;
  suffix: string;
  label: string;
}

const stats: StatItem[] = [
  { target: 18, suffix: '+', label: 'Years of Experience' },
  { target: 5, suffix: '', label: 'Airlines Successfully Setup' },
  { target: 50, suffix: '+', label: 'Strategic Partnerships' },
  { target: 100, suffix: '%', label: 'Client Satisfaction' },
];

function AnimatedCounter({ target, suffix, started }: { target: number; suffix: string; started: boolean }) {
  const [count, setCount] = useState(0);
  const [showSuffix, setShowSuffix] = useState(false);

  useEffect(() => {
    if (!started) return;

    const duration = 2000;
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(target);
        setTimeout(() => setShowSuffix(true), 300);
      }
    };

    requestAnimationFrame(animate);
  }, [started, target]);

  return (
    <span>
      {count}
      {showSuffix && (
        <span
          className="text-orange inline-block"
          style={{
            animation: 'suffixPop 0.3s ease forwards',
          }}
        >
          {suffix}
        </span>
      )}
    </span>
  );
}

export default function Stats() {
  const sectionRef = useRef<HTMLElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!sectionRef.current) return;

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top 60%',
      once: true,
      onEnter: () => setStarted(true),
    });

    // Entrance animation
    const items = sectionRef.current.querySelectorAll('.stat-item');
    gsap.fromTo(
      items,
      { y: 30, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
          once: true,
        },
      }
    );

    return () => {
      trigger.kill();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full"
      style={{
        background: '#03045E',
        padding: '100px 0',
        borderTop: '1px solid rgba(242,140,0,0.15)',
        borderBottom: '1px solid rgba(242,140,0,0.15)',
      }}
    >
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="stat-item text-center">
              <div
                className="font-outfit text-text-primary"
                style={{
                  fontSize: 'clamp(2.5rem, 5vw, 4rem)',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  lineHeight: 1,
                }}
              >
                <AnimatedCounter
                  target={stat.target}
                  suffix={stat.suffix}
                  started={started}
                />
              </div>
              <div
                className="label-style text-text-secondary mt-3"
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes suffixPop {
          from { transform: scale(0.8); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </section>
  );
}
