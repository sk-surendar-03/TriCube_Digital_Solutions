import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import PillNav from '../ui/PillNav';

const RouterLink = React.forwardRef(function RouterLink({ href, ...rest }, ref) {
  return <Link ref={ref} to={href} {...rest} />;
});

const SECTION_HASHES = ['#services', '#industries', '#approach'];

export default function Navbar() {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isOverlay = ['/', '/about', '/contact', '/privacy-policy'].includes(location.pathname);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const getNavHref = (hash) => (isHome ? hash : `/${hash}`);

  const navItems = useMemo(
    () => [
      { label: 'Services', href: getNavHref('#services'), hash: '#services' },
      { label: 'Industries', href: getNavHref('#industries'), hash: '#industries' },
      { label: 'How we work', href: getNavHref('#approach'), hash: '#approach' },
      { label: 'About', href: '/about' }
    ],
    [isHome]
  );

  // Track scroll for overlay → solid transition
  useEffect(() => {
    if (!isOverlay) return undefined;
    const handleScroll = () => setScrolled(window.scrollY > 60);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isOverlay]);

  useEffect(() => {
    if (!isHome) {
      setActiveSection(null);
      return undefined;
    }

    if (SECTION_HASHES.includes(location.hash)) {
      setActiveSection(location.hash);
    }

    const updateActiveOnScroll = () => {
      const scrollMarker = window.scrollY + 180;
      let current = null;
      for (const hash of SECTION_HASHES) {
        const el = document.getElementById(hash.slice(1));
        if (el && el.offsetTop <= scrollMarker) {
          current = hash;
        }
      }
      setActiveSection(current);
    };

    updateActiveOnScroll();
    window.addEventListener('scroll', updateActiveOnScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateActiveOnScroll);
  }, [isHome, location.hash]);

  const activeHref = useMemo(() => {
    if (location.pathname === '/about') return '/about';
    if (isHome && activeSection) return activeSection;
    return null;
  }, [location.pathname, isHome, activeSection]);

  const handlePillClick = (item) => {
    if (item.hash && isHome) {
      setActiveSection(item.hash);
      const target = document.getElementById(item.hash.slice(1));
      if (target) {
        const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    }
  };

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);
  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    if (isMenuOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isMenuOpen]);

  // Overlay mode: transparent when at top of homepage hero, solid when scrolled
  const headerBg = isOverlay
    ? (scrolled ? 'rgba(14,28,58,0.92)' : 'transparent')
    : '#FFFFFF';
  const headerBorder = isOverlay ? 'none' : '1px solid #D5DBE3';
  const textColor = isOverlay ? '#FFFFFF' : '#14264F';
  const logoSubColor = isOverlay ? 'rgba(255,255,255,0.75)' : '#1B6F64';
  const burgerBg = isOverlay
    ? 'rgba(255,255,255,0.15)'
    : (isMenuOpen ? '#F1F5F9' : '#FFFFFF');
  const burgerBorder = isOverlay ? 'none' : '1px solid #D5DBE3';
  const burgerStroke = isOverlay ? '#FFFFFF' : '#14264F';
  const contactBtnBg = isOverlay ? 'rgba(255,255,255,0.15)' : '#14264F';
  const contactBtnColor = '#FFFFFF';
  const contactBtnBorder = isOverlay ? '1px solid rgba(255,255,255,0.4)' : 'none';

  return (
    <>
      {/* Utility Bar — hidden on homepage to match Baseline (nav inside hero) */}
      {!isOverlay && (
        <div style={{ background: '#14264F', color: '#C9D2DE', fontSize: '13px' }}>
          <div className="utility-bar-inner">
            <div className="utility-nav-links" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
              <Link to="/about" style={{ color: location.pathname === '/about' ? '#FFFFFF' : '#C9D2DE', textDecoration: 'none' }}>
                About
              </Link>
              <Link to="/contact" style={{ color: location.pathname === '/contact' ? '#FFFFFF' : '#C9D2DE', textDecoration: 'none' }}>
                Contact
              </Link>
            </div>
            <div className="utility-contact-info" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <a
                href="mailto:contact@tricubedigitalsolutions.com"
                className="utility-email"
                style={{ color: '#C9D2DE', textDecoration: 'none', whiteSpace: 'nowrap', transition: 'color 0.15s ease' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#C9D2DE')}
              >
                contact@tricubedigitalsolutions.com
              </a>
              <span className="utility-location" style={{ color: '#8E9EB5', whiteSpace: 'nowrap' }}>
                Salem, Tamil Nadu, India
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Main Header */}
      <header
        style={{
          borderBottom: headerBorder,
          background: headerBg,
          position: isOverlay ? 'absolute' : 'relative',
          top: isOverlay ? 0 : undefined,
          left: isOverlay ? 0 : undefined,
          width: isOverlay ? '100%' : undefined,
          zIndex: 200,
          transition: isOverlay ? 'background 0.3s ease' : undefined,
          backdropFilter: isOverlay && scrolled ? 'blur(14px)' : undefined
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            padding: isOverlay ? '0 clamp(20px, 3vw, 40px)' : '0 40px',
            boxSizing: 'border-box',
            minHeight: isOverlay ? '80px' : '84px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px'
          }}
        >
          {/* Brand Logo & Name */}
          <Link
            aria-label="TriCube Digital Solutions home"
            to="/"
            style={{ display: 'flex', alignItems: 'center', gap: '14px', color: textColor }}
          >
            <img
              alt="TriCube Digital Solutions Logo"
              src="/assets/logo.png"
              style={{ display: 'block', width: '44px', height: 'auto' }}
              width="44"
            />
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
              <span
                style={{
                  fontFamily: "'Fraunces', Georgia, serif",
                  fontWeight: 600,
                  fontSize: '26px',
                  letterSpacing: '0.03em',
                  color: textColor
                }}
              >
                TRICUBE
              </span>
              <span
                style={{
                  fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
                  fontSize: '10px',
                  fontWeight: 600,
                  letterSpacing: '0.2em',
                  color: logoSubColor,
                  marginTop: '3px'
                }}
              >
                DIGITAL SOLUTIONS
              </span>
            </div>
          </Link>

          {/* Desktop Primary Pill Navigation */}
          <div className="nav" style={{ display: 'flex', alignItems: 'center' }}>
            <PillNav
              className="tricube-pill-nav"
              items={navItems}
              activeHref={activeHref}
              linkComponent={RouterLink}
              onItemClick={handlePillClick}
              theme={isOverlay ? 'dark' : 'light'}
              surface="solid"
              itemStyle="plain"
              hoverEffect="fill"
              indicator="dot"
              size="md"
              collapse="never"
              intro={false}
              barColor={isOverlay ? 'rgba(255,255,255,0.1)' : '#F3F5F9'}
              borderColor={isOverlay ? 'rgba(255,255,255,0.2)' : '#D5DBE3'}
              textColor={isOverlay ? 'rgba(255,255,255,0.9)' : '#14264F'}
              highlightColor={isOverlay ? 'rgba(255,255,255,0.2)' : '#14264F'}
              highlightTextColor="#FFFFFF"
              dotColor={isOverlay ? '#8FD8CB' : '#1B6F64'}
              ariaLabel="Primary"
            />
          </div>

          {/* Header Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link
              className="btn desktop-contact-btn"
              to="/contact"
              aria-current={location.pathname === '/contact' ? 'page' : undefined}
              style={{
                background: contactBtnBg,
                color: contactBtnColor,
                border: contactBtnBorder,
                fontWeight: 600,
                fontSize: '14px',
                padding: '0 20px',
                minHeight: '42px',
                display: 'inline-flex',
                alignItems: 'center',
                borderRadius: isOverlay ? '62.5rem' : '0',
                letterSpacing: isOverlay ? '0.04em' : undefined,
                backdropFilter: isOverlay ? 'blur(8px)' : undefined
              }}
            >
              Contact us
            </Link>

            <button
              type="button"
              className="mobile-menu-toggle"
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-nav-panel"
              onClick={toggleMenu}
              style={{
                background: burgerBg,
                border: burgerBorder,
                padding: '10px',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: textColor,
                minHeight: '42px',
                minWidth: '42px',
                boxSizing: 'border-box',
                borderRadius: isOverlay ? '50%' : '0',
                backdropFilter: isOverlay ? 'blur(12px)' : undefined
              }}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke={burgerStroke}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {isMenuOpen ? (
                  <>
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </>
                ) : (
                  <>
                    <line x1="3" y1="6" x2="21" y2="6"></line>
                    <line x1="3" y1="12" x2="21" y2="12"></line>
                    <line x1="3" y1="18" x2="21" y2="18"></line>
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {isMenuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={closeMenu}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(12, 24, 54, 0.55)',
              zIndex: 9998
            }}
          />

          <aside
            id="mobile-nav-panel"
            aria-label="Mobile Navigation"
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              bottom: 0,
              width: 'min(320px, 85vw)',
              background: '#14264F',
              zIndex: 9999,
              boxShadow: '-4px 0 24px rgba(20, 38, 79, 0.18)',
              display: 'flex',
              flexDirection: 'column',
              boxSizing: 'border-box',
              overflowY: 'auto',
              color: '#FFFFFF'
            }}
          >
            {/* Drawer Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '20px 24px',
                borderBottom: '1px solid rgba(255,255,255,0.15)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img
                  src="/assets/tricube-emblem.png"
                  alt="TriCube"
                  width="26"
                  height="30"
                  style={{ display: 'block', width: '26px', height: 'auto', filter: 'brightness(0) invert(1)' }}
                />
                <span
                  style={{
                    fontFamily: "'Fraunces', Georgia, serif",
                    fontWeight: 600,
                    fontSize: '18px',
                    color: '#FFFFFF'
                  }}
                >
                  TRICUBE
                </span>
              </div>
              <button
                type="button"
                onClick={closeMenu}
                aria-label="Close navigation menu"
                style={{
                  background: 'rgba(255,255,255,0.15)',
                  border: 'none',
                  borderRadius: '50%',
                  padding: '8px',
                  cursor: 'pointer',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: '40px',
                  minHeight: '40px'
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            {/* Navigation Links */}
            <nav
              style={{
                display: 'flex',
                flexDirection: 'column',
                padding: '24px 20px',
                gap: '4px',
                flex: 1
              }}
            >
              {[
                { label: 'Services', href: getNavHref('#services') },
                { label: 'Industries', href: getNavHref('#industries') },
                { label: 'How We Work', href: getNavHref('#approach') },
                { label: 'About', href: '/about' }
              ].map((item) => (
                <Link
                  key={item.label}
                  to={item.href}
                  onClick={closeMenu}
                  style={{
                    fontSize: '20px',
                    fontWeight: 500,
                    letterSpacing: '-0.03em',
                    color: 'rgba(255,255,255,0.9)',
                    textDecoration: 'none',
                    padding: '14px 4px',
                    borderBottom: '1px solid rgba(255,255,255,0.1)',
                    transition: 'color 0.2s ease'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.9)')}
                >
                  {item.label}
                </Link>
              ))}

              <div style={{ marginTop: '28px' }}>
                <Link
                  to="/contact"
                  onClick={closeMenu}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#FFFFFF',
                    color: '#14264F',
                    fontWeight: 600,
                    fontSize: '15px',
                    minHeight: '48px',
                    textDecoration: 'none',
                    boxSizing: 'border-box',
                    letterSpacing: '0.04em',
                    padding: '0 28px',
                    borderRadius: '62.5rem',
                    width: '100%'
                  }}
                >
                  Contact Us →
                </Link>
              </div>
            </nav>

            {/* Drawer Bottom */}
            <div style={{ padding: '20px 24px', borderTop: '1px solid rgba(255,255,255,0.15)', fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>
              <a href="mailto:contact@tricubedigitalsolutions.com" style={{ color: 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>
                contact@tricubedigitalsolutions.com
              </a>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
