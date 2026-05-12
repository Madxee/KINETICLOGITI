export default function Footer() {
  const serviceLinks = [
    'Airline Operations',
    'Cargo Coordination',
    'Business Development',
    'Route Planning',
  ];

  const companyLinks = [
    'About Us',
    'Our CEO',
    'Careers',
    'News',
  ];

  return (
    <footer
      className="relative w-full"
      style={{
        background: '#03045E',
        padding: '80px 0 40px',
        borderTop: '1px solid rgba(240, 237, 230, 0.06)',
      }}
    >
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        {/* Top Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Brand */}
          <div>
            <img
              src="/images/logo.jpg"
              alt="Kinetics Logo"
              className="h-12 w-auto object-contain"
              style={{ filter: 'drop-shadow(0 0 8px rgba(242,140,0,0.2))' }}
            />
            <div
              className="font-mono text-text-primary mt-4"
              style={{ fontSize: '0.875rem', letterSpacing: '0.15em' }}
            >
              KINETICS
            </div>
            <p className="font-inter text-text-secondary mt-1" style={{ fontSize: '0.875rem' }}>
              Logistics and Allied Services Limited
            </p>
          </div>

          {/* Services */}
          <div>
            <div className="label-style text-orange mb-4">SERVICES</div>
            <ul className="space-y-3">
              {serviceLinks.map((link) => (
                <li key={link}>
                  <button
                    onClick={() => document.querySelector('#services')?.scrollIntoView({ behavior: 'smooth' })}
                    className="font-inter text-text-secondary hover:text-text-primary transition-colors duration-300"
                    style={{ fontSize: '0.875rem' }}
                  >
                    {link}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <div className="label-style text-orange mb-4">COMPANY</div>
            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link}>
                  <button
                    onClick={() => {
                      if (link === 'About Us') {
                        document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' });
                      } else if (link === 'Our CEO') {
                        document.querySelector('#ceo')?.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="font-inter text-text-secondary hover:text-text-primary transition-colors duration-300"
                    style={{ fontSize: '0.875rem' }}
                  >
                    {link}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <div className="label-style text-orange mb-4">CONTACT</div>
            <div className="space-y-3 font-inter text-text-secondary" style={{ fontSize: '0.875rem' }}>
              <p>14, Muritala Muhammed Airport Road, Lagos, Nigeria</p>
              <p>+234 708 168 6843</p>
              <a
                href="mailto:info@kineticssa.com.ng"
                className="hover:text-text-primary transition-colors duration-300"
              >
                info@kineticssa.com.ng
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Row */}
        <div
          className="mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4"
          style={{ borderTop: '1px solid rgba(240, 237, 230, 0.06)' }}
        >
          <p className="font-inter text-text-secondary" style={{ fontSize: '0.75rem' }}>
            &copy; 2025 Kinetics Logistics and Allied Services Limited. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <button
              className="font-inter text-text-secondary hover:text-text-primary transition-colors duration-300"
              style={{ fontSize: '0.75rem' }}
            >
              Privacy Policy
            </button>
            <span className="text-text-secondary">&middot;</span>
            <button
              className="font-inter text-text-secondary hover:text-text-primary transition-colors duration-300"
              style={{ fontSize: '0.75rem' }}
            >
              Terms of Service
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
