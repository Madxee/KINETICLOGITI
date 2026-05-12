import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Services', href: '#services' },
    { label: 'About', href: '#about' },
    { label: 'CEO', href: '#ceo' },
    { label: 'Contact', href: '#contact' },
  ];

  const scrollTo = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-shadow duration-300"
        style={{
          height: '72px',
          background: 'rgba(3, 4, 94, 0.7)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(240, 237, 230, 0.06)',
          boxShadow: scrolled ? '0 4px 30px rgba(0,0,0,0.3)' : 'none',
        }}
      >
        <div className="max-w-[1280px] mx-auto h-full flex items-center justify-between px-6 lg:px-10">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.jpg"
              alt="Kinetics Logo"
              className="h-10 w-auto object-contain"
              style={{ filter: 'drop-shadow(0 0 8px rgba(242,140,0,0.2))' }}
            />
            <span
              className="font-mono text-text-primary hidden sm:inline-block"
              style={{ fontSize: '0.875rem', letterSpacing: '0.15em' }}
            >
              KINETICS
            </span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => scrollTo(link.href)}
                className="relative font-mono text-text-secondary hover:text-orange transition-colors duration-300"
                style={{ fontSize: '0.8125rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 w-full h-[1px] bg-orange scale-x-0 hover:scale-x-100 transition-transform duration-300 origin-left" />
              </button>
            ))}
            <button onClick={() => scrollTo('#contact')} className="btn-primary !py-[10px] !px-6">
              Get In Touch
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden text-text-primary"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
          style={{
            background: 'rgba(3, 4, 94, 0.95)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          }}
        >
          <button
            className="absolute top-6 right-6 text-text-primary"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={32} />
          </button>
          <div className="flex flex-col items-center gap-8">
            {navLinks.map((link, i) => (
              <button
                key={link.label}
                onClick={() => scrollTo(link.href)}
                className="font-inter text-text-primary hover:text-orange transition-colors duration-300"
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 600,
                  animation: `fadeInDown 0.4s ease ${i * 0.08}s both`,
                }}
              >
                {link.label}
              </button>
            ))}
            <button
              onClick={() => scrollTo('#contact')}
              className="btn-primary mt-4"
              style={{ animation: 'fadeInDown 0.4s ease 0.4s both' }}
            >
              Get In Touch
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}
