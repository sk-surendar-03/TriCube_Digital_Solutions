import React, { useEffect, useRef, useState } from 'react';
import { findServiceIndexByQuery } from '../data/services';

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

  const quickJumpTags = [
    { label: 'Cloud and Infrastructure', index: 0 },
    { label: 'Data and AI', index: 1 },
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
      // Unmatched search query: navigate smoothly without altering category
      const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const target = document.getElementById('services');
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    }
  };

  const handleTagClick = (e, index) => {
    e.preventDefault();
    if (onSelectPractice) {
      onSelectPractice(index, true);
    } else {
      const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const target = document.getElementById('services');
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    }
  };

  return (
    <section id="top" style={{ position: 'relative', background: '#14264F', color: '#FFFFFF', overflow: 'hidden' }}>
      {/* Background fallback color layer */}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: '#14264F', zIndex: 0 }}></div>

      {/* Background visual layer: static poster for reduced motion / error fallback, looping HD video otherwise */}
      {prefersReducedMotion || videoError ? (
        <img
          alt=""
          aria-hidden="true"
          src="/assets/hero-poster.jpg"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center center',
            pointerEvents: 'none',
            zIndex: 0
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
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center center',
            pointerEvents: 'none',
            zIndex: 0
          }}
        >
          <source onError={() => setVideoError(true)} src="/assets/hero-video.mp4" type="video/mp4" />
        </video>
      )}

      {/* Brand navy-to-teal gradient overlay for white text legibility */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(20, 38, 79, 0.38) 0%, rgba(12, 24, 54, 0.62) 100%), linear-gradient(135deg, rgba(20, 38, 79, 0.78) 0%, rgba(12, 24, 54, 0.68) 55%, rgba(31, 122, 110, 0.52) 100%)',
          pointerEvents: 'none',
          zIndex: 0
        }}
      ></div>

      {/* Hero Content Container */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '1240px',
          margin: '0 auto',
          padding: 'clamp(80px, 12vw, 120px) clamp(20px, 4vw, 40px) clamp(64px, 8vw, 96px)',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          minHeight: '640px',
          justifyContent: 'center'
        }}
      >
        {/* Accent Bar */}
        <div data-aos="fade-up" style={{ width: '48px', height: '4px', background: '#C98A1B', marginBottom: '28px' }}></div>

        {/* Category Header */}
        <div data-aos="fade-up" data-aos-delay="50" style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '0.16em', color: '#8FD8CB', marginBottom: '24px' }}>
          TECHNOLOGY CONSULTING AND ENGINEERING
        </div>

        {/* Main Hero Headline */}
        <h1
          data-aos="fade-up"
          data-aos-delay="100"
          style={{
            fontFamily: "'Fraunces', Georgia, serif",
            fontWeight: 600,
            fontSize: 'clamp(32px, 5.5vw + 1rem, 64px)',
            lineHeight: 1.12,
            letterSpacing: '-0.02em',
            margin: '0 0 28px 0',
            maxWidth: '1000px',
            textWrap: 'balance'
          }}
        >
          Technology that keeps large organisations running, and moving forward.
        </h1>

        {/* Subtitle */}
        <p data-aos="fade-up" data-aos-delay="150" style={{ fontSize: 'clamp(16px, 2.5vw, 20px)', lineHeight: 1.6, color: '#E3E9F1', margin: '0 0 48px 0', maxWidth: '720px' }}>
          We design, build and operate the systems that enterprises depend on, in every market where our clients work.
        </p>

        {/* Interactive Search Card */}
        <div
          data-aos="zoom-in"
          data-aos-delay="200"
          style={{
            width: '100%',
            maxWidth: '880px',
            background: '#FFFFFF',
            color: '#14264F',
            textAlign: 'left',
            padding: 'clamp(20px, 4vw, 28px)',
            boxSizing: 'border-box'
          }}
        >
          <div style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '0.12em', color: '#1B6F64', marginBottom: '12px' }}>
            FIND WHAT YOU NEED
          </div>

          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            <input
              aria-label="Search services and industries"
              placeholder="Search services and industries"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                flex: '1 1 320px',
                minWidth: 0,
                boxSizing: 'border-box',
                minHeight: '52px',
                padding: '0 16px',
                fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
                fontSize: '16px',
                color: '#14264F',
                border: '1px solid #9AA7B8',
                background: '#FFFFFF'
              }}
              type="search"
            />
            <button
              className="btn"
              style={{
                background: '#14264F',
                color: '#FFFFFF',
                fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
                fontWeight: 600,
                fontSize: '16px',
                padding: '0 32px',
                minHeight: '52px',
                border: 0,
                cursor: 'pointer'
              }}
              type="submit"
            >
              Search
            </button>
          </form>

          {/* Quick-Jump Category Tags */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '18px' }}>
            {quickJumpTags.map((tag) => (
              <a
                key={tag.label}
                href="#services"
                onClick={(e) => handleTagClick(e, tag.index)}
                style={{
                  border: '1px solid #9AA7B8',
                  color: '#14264F',
                  fontSize: '14px',
                  fontWeight: 500,
                  padding: '0 14px',
                  minHeight: '44px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  cursor: 'pointer',
                  textDecoration: 'none'
                }}
              >
                {tag.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
