import React, { useEffect, useRef, useState } from 'react';
import { findServiceIndexByQuery } from '../data/services';
import TextType from '../components/ui/TextType';

export default function Hero({ onSelectPractice }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [videoError, setVideoError] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
  const videoRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => setPrefersReducedMotion(e.matches);
    setPrefersReducedMotion(mediaQuery.matches);
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    mediaQuery.addListener?.(handleChange);
    return () => mediaQuery.removeListener?.(handleChange);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion || videoError) return;
    video.muted = true;
    video.defaultMuted = true;
    const playPromise = video.play?.();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  }, [prefersReducedMotion, videoError]);

  const handleScrollDown = () => {
    const target = document.getElementById('about');
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  const quickJumpTags = [
    { label: 'Cloud & Infrastructure', index: 0 },
    { label: 'Data & AI', index: 1 },
    { label: 'Cybersecurity', index: 3 },
    { label: 'Training courses', index: 6 }
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchTerm.trim();
    if (!query) return;
    const matchedIndex = findServiceIndexByQuery(query);
    if (matchedIndex !== -1 && onSelectPractice) {
      onSelectPractice(matchedIndex, true);
    } else {
      const pref = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const target = document.getElementById('services');
      if (target) target.scrollIntoView({ behavior: pref ? 'auto' : 'smooth' });
    }
  };

  const handleTagClick = (e, index) => {
    e.preventDefault();
    if (onSelectPractice) {
      onSelectPractice(index, true);
    } else {
      const pref = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const target = document.getElementById('services');
      if (target) target.scrollIntoView({ behavior: pref ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      id="top"
      style={{
        position: 'relative',
        background: '#14264F',
        color: '#FFFFFF',
        overflow: 'hidden',
        isolation: 'isolate',
        borderRadius: '1.5rem',
        height: 'calc(100svh - 16px)',
        minHeight: '600px',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Background */}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: '#14264F', zIndex: -2 }} />

      {prefersReducedMotion || videoError ? (
        <img
          alt=""
          aria-hidden="true"
          src="/assets/hero-poster.jpg"
          style={{
            position: 'absolute',
            inset: '-16% 0',
            height: '132%',
            width: '100%',
            objectFit: 'cover',
            objectPosition: 'center center',
            pointerEvents: 'none',
            zIndex: -2
          }}
        />
      ) : (
        <video
          ref={videoRef}
          aria-hidden="true"
          autoPlay
          disablePictureInPicture
          loop
          muted
          onError={() => setVideoError(true)}
          playsInline
          poster="/assets/hero-poster.jpg"
          preload="metadata"
          style={{
            position: 'absolute',
            inset: '-16% 0',
            height: '132%',
            width: '100%',
            objectFit: 'cover',
            objectPosition: '50% 40%',
            pointerEvents: 'none',
            zIndex: -2
          }}
        >
          <source onError={() => setVideoError(true)} src="/assets/hero-video.mp4" type="video/mp4" />
        </video>
      )}

      {/* Overlay — gradient top-to-bottom matching Baseline */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(15,47,99,0.65), rgba(15,47,99,0.35), rgba(15,47,99,0.75))',
          pointerEvents: 'none',
          zIndex: -1
        }}
      />

      {/* Spacer for the absolute navbar height */}
      <div style={{ height: '80px', flexShrink: 0 }} aria-hidden="true" />

      {/* Hero Content — Baseline layout: all content at bottom of full-screen hero */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: 'clamp(32px, 4vw, 48px) clamp(20px, 3vw, 40px) clamp(40px, 5vw, 64px)',
          boxSizing: 'border-box',
          maxWidth: '1240px',
          margin: '0 auto',
          width: '100%',
          position: 'relative',
          zIndex: 1,
          gap: 'clamp(28px, 4vw, 48px)'
        }}
      >
        {/* Badge + headline — pushed to bottom by justifyContent: flex-end */}
        <div>
          <div data-aos="fade-up" style={{
            fontSize: 'clamp(11px, 1.3vw, 13px)',
            fontWeight: 600,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.7)',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#8FD8CB', display: 'inline-block', flexShrink: 0 }} />
            Technology Consulting and Engineering
          </div>

          <h1
            data-aos="fade-up"
            data-aos-delay="80"
            style={{
              fontFamily: "'Fraunces', Georgia, serif",
              fontWeight: 600,
              fontSize: 'clamp(36px, 6.5vw, 80px)',
              lineHeight: 0.9,
              letterSpacing: '-0.03em',
              margin: 0,
              maxWidth: '900px',
              textTransform: 'uppercase'
            }}
          >
            <TextType
              as="span"
              text={["Technology that keeps organisations running, and moving forward."]}
              typingSpeed={75}
              pauseDuration={1500}
              deletingSpeed={50}
              deleteMode="backspace"
              typeEffect="fade"
              mistakes={0.2}
              cursorStyle="bar"
              cursorGlide
              showCursor
              style={{ display: 'inline' }}
            />
          </h1>
        </div>

        {/* Bottom row — tagline + search card (matching Baseline hero-bottom) */}
        <div
          data-aos="fade-up"
          data-aos-delay="160"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '24px',
            alignItems: 'flex-end',
            justifyContent: 'space-between'
          }}
        >
          {/* Tagline */}
          <div style={{
            fontSize: 'clamp(18px, 2.8vw, 32px)',
            lineHeight: 1.0,
            letterSpacing: '-0.04em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.85)',
            fontWeight: 500,
            flex: '1 1 240px',
            minWidth: 0
          }}>
            <div>Build it right.</div>
            <div>Deliver on time.</div>
          </div>

          {/* Search / CTA card */}
          <div
            style={{
              flex: '2 1 420px',
              maxWidth: '560px',
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '1.5rem',
              padding: 'clamp(16px, 3vw, 24px)',
              backdropFilter: 'blur(14px)',
              boxSizing: 'border-box'
            }}
          >
            <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.16em', color: 'rgba(255,255,255,0.65)', marginBottom: '12px', textTransform: 'uppercase' }}>
              Find what you need
            </div>

            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px' }}>
              <input
                aria-label="Search services and industries"
                placeholder="Search services and industries"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  flex: 1,
                  minWidth: 0,
                  boxSizing: 'border-box',
                  minHeight: '48px',
                  padding: '0 14px',
                  fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
                  fontSize: '14px',
                  color: '#14264F',
                  border: '1px solid rgba(255,255,255,0.3)',
                  background: '#FFFFFF',
                  borderRadius: '0.75rem'
                }}
                type="search"
              />
              <button
                style={{
                  background: '#FFFFFF',
                  color: '#14264F',
                  fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
                  fontWeight: 600,
                  fontSize: '14px',
                  padding: '0 20px',
                  minHeight: '48px',
                  border: 0,
                  cursor: 'pointer',
                  borderRadius: '0.75rem',
                  whiteSpace: 'nowrap'
                }}
                type="submit"
              >
                Search →
              </button>
            </form>

            {/* Quick-jump tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '14px' }}>
              {quickJumpTags.map((tag) => (
                <a
                  key={tag.label}
                  href="#services"
                  onClick={(e) => handleTagClick(e, tag.index)}
                  style={{
                    border: '1px solid rgba(255,255,255,0.3)',
                    color: 'rgba(255,255,255,0.9)',
                    fontSize: '12px',
                    fontWeight: 500,
                    padding: '6px 12px',
                    borderRadius: '62.5rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    cursor: 'pointer',
                    textDecoration: 'none',
                    transition: 'background 0.2s ease, border-color 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.6)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)';
                  }}
                >
                  {tag.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator — bottom-center of hero */}
      <button
        type="button"
        className="scroll-indicator"
        onClick={handleScrollDown}
        aria-label="Scroll down to explore"
        style={{
          position: 'absolute',
          bottom: '28px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '10px',
          cursor: 'pointer',
          background: 'none',
          border: 'none',
          padding: '8px 12px',
          color: 'rgba(255,255,255,0.75)',
          fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
          fontSize: '10px',
          fontWeight: 600,
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          userSelect: 'none',
          WebkitTapHighlightColor: 'transparent'
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,1)')}
        onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.75)')}
      >
        Scroll to explore

        {/* Mouse shape */}
        <span
          aria-hidden="true"
          style={{
            display: 'block',
            width: '24px',
            height: '38px',
            border: '2px solid rgba(255,255,255,0.65)',
            borderRadius: '12px',
            position: 'relative',
            flexShrink: 0
          }}
        >
          {/* Scroll dot */}
          <span
            className="scroll-indicator__dot"
            style={{
              display: 'block',
              width: '4px',
              height: '7px',
              background: 'rgba(255,255,255,0.9)',
              borderRadius: '2px',
              position: 'absolute',
              top: '5px',
              left: '50%',
              marginLeft: '-2px'
            }}
          />
        </span>
      </button>
    </section>
  );
}
