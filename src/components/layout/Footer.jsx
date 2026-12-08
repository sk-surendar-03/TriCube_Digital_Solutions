import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCookieConsent } from '../../context/CookieConsentContext';
import { useSocialLinks, SocialPlatformIcon } from '../../context/SocialLinksContext';

export default function Footer() {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const getNavHref = (hash) => (isHome ? hash : `/${hash}`);
  const currentYear = new Date().getFullYear();
  const { reopenSettings } = useCookieConsent();
  const { socialItems } = useSocialLinks();

  return (
    <footer
      className="foot"
      style={{
        background: '#14264F',
        color: '#C9D2DE',
        borderRadius: '1.5rem'
      }}
    >
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: 'clamp(40px, 5vw, 64px) clamp(20px, 3vw, 40px) 28px', boxSizing: 'border-box' }}>

        {/* Footer CTA — Baseline footer-cta pattern */}
        <div
          data-aos="fade-up"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '24px',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255,255,255,0.15)',
            paddingBottom: 'clamp(32px, 4vw, 56px)',
            marginBottom: 'clamp(32px, 4vw, 56px)'
          }}
        >
          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '12px',
              fontWeight: 500,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.65)',
              marginBottom: '16px'
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#8FD8CB', display: 'inline-block' }} />
              Get started
            </div>
            <h2
              style={{
                fontFamily: "'Fraunces', Georgia, serif",
                fontWeight: 600,
                fontSize: 'clamp(32px, 5vw, 60px)',
                lineHeight: 0.92,
                letterSpacing: '-0.05em',
                margin: '0',
                color: '#FFFFFF'
              }}
            >
              Ready to<br />get started?
            </h2>
          </div>

          <Link
            to="/contact"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: '#FFFFFF',
              color: '#14264F',
              fontWeight: 600,
              fontSize: '14px',
              padding: '14px 28px',
              borderRadius: '62.5rem',
              textDecoration: 'none',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              transition: 'background 0.25s ease, color 0.25s ease',
              whiteSpace: 'nowrap'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#8FD8CB';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#FFFFFF';
            }}
          >
            Contact Us
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16">
              <path d="M5 12h14M13 6l6 6-6 6"/>
            </svg>
          </Link>
        </div>

        {/* Footer columns */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '48px clamp(24px, 4vw, 64px)',
            paddingBottom: '48px',
            borderBottom: '1px solid rgba(255,255,255,0.1)'
          }}
        >
          {/* Brand column */}
          <div style={{ flex: '2 1 240px', minWidth: 0 }}>
            <Link
              to="/"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', marginBottom: '20px', textDecoration: 'none' }}
            >
              <img
                src="/assets/tricube-emblem.png"
                alt="TRICUBE"
                width="36"
                height="42"
                style={{ display: 'block', width: '36px', height: 'auto', objectFit: 'contain' }}
              />
              <span style={{ fontFamily: "'Fraunces', Georgia, serif", fontWeight: 600, fontSize: '20px', letterSpacing: '0.03em', color: '#FFFFFF' }}>
                TRICUBE{' '}
                <span style={{ fontFamily: "'Plus Jakarta Sans', Arial, sans-serif", fontSize: '10px', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.65)' }}>
                  DIGITAL SOLUTIONS
                </span>
              </span>
            </Link>
            <p style={{ margin: '0 0 6px', fontSize: '14px', lineHeight: 1.65, maxWidth: '300px', color: 'rgba(255,255,255,0.65)' }}>
              Salem, Tamil Nadu, India
            </p>
            <p style={{ margin: '0 0 20px', fontSize: '14px', lineHeight: 1.65 }}>
              <a
                href="mailto:contact@tricubedigitalsolutions.com"
                style={{ color: '#8FD8CB', textDecoration: 'none', wordBreak: 'break-word' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#8FD8CB')}
              >
                contact@tricubedigitalsolutions.com
              </a>
            </p>

            {/* Social media icons */}
            {socialItems.length > 0 && (
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                {socialItems.map((item) => (
                  <a
                    key={item.platform}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.ariaLabel}
                    className="footer-social-icon"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.1)',
                      color: 'rgba(255,255,255,0.75)',
                      transition: 'background 0.2s ease, color 0.2s ease',
                      flexShrink: 0,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = item.hoverColor;
                      e.currentTarget.style.color = '#FFFFFF';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                      e.currentTarget.style.color = 'rgba(255,255,255,0.75)';
                    }}
                  >
                    <SocialPlatformIcon platform={item.platform} size={18} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Services column */}
          <div style={{ flex: '1 1 140px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>
              Services
            </div>
            {['Cloud & Infrastructure', 'Data & Artificial Intelligence', 'Application Engineering', 'Cybersecurity', 'Enterprise Platforms', 'Managed Services', 'Training & Education'].map((s) => (
              <a key={s} href={getNavHref('#services')} style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px', textDecoration: 'none' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.8)')}
              >
                {s}
              </a>
            ))}
          </div>

          {/* Industries column */}
          <div style={{ flex: '1 1 140px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>
              Industries
            </div>
            {['Financial Services', 'Retail & E-commerce', 'Healthcare', 'Education & Training', 'Manufacturing', 'Professional Services', 'Energy & Utilities', 'Public Sector'].map((s) => (
              <a key={s} href={getNavHref('#industries')} style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px', textDecoration: 'none' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.8)')}
              >
                {s}
              </a>
            ))}
          </div>

          {/* Company column */}
          <div style={{ flex: '1 1 140px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>
              Company
            </div>
            <Link to="/about" style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px', textDecoration: 'none' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.8)')}
            >
              About Us
            </Link>
            <Link to="/contact" style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px', textDecoration: 'none' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.8)')}
            >
              Contact
            </Link>
          </div>
        </div>

        {/* Footer bottom */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            paddingTop: '24px',
            fontSize: '13px',
            color: 'rgba(255,255,255,0.5)'
          }}
        >
          <span>© {currentYear} TriCube Digital Solutions. All rights reserved.</span>
          <nav style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
            <Link
              to="/privacy-policy"
              style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}
            >
              Privacy
            </Link>
            <button
              onClick={reopenSettings}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13px',
                color: 'rgba(255,255,255,0.5)',
                padding: 0,
                fontFamily: 'inherit',
                textDecoration: 'none'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}
            >
              Cookies
            </button>
          </nav>
        </div>
      </div>
    </footer>
  );
}
