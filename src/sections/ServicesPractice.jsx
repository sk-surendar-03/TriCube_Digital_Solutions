import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { servicesData } from '../data/services';

export default function ServicesPractice({ selectedIndex, setSelectedIndex }) {
  const [localIndex, setLocalIndex] = useState(0);
  const detailRef = useRef(null);

  const activeIndex = selectedIndex !== undefined ? selectedIndex : localIndex;
  const changeIndex = setSelectedIndex || setLocalIndex;
  const selectedService = servicesData[activeIndex] || servicesData[0];

  const handleRowClick = (index) => {
    changeIndex(index);
    if (typeof window !== 'undefined' && window.innerWidth <= 900 && detailRef.current) {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      detailRef.current.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <section id="services" style={{ background: '#F4F4F4', padding: 'clamp(56px, 7vw, 96px) clamp(20px, 3vw, 40px)', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto', boxSizing: 'border-box' }}>

        {/* Section header */}
        <div data-aos="fade-up">
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12px',
            fontWeight: 500,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: '#1B6F64',
            marginBottom: '16px'
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#1B6F64', display: 'inline-block' }} />
            Services
          </div>
          <h2
            style={{
              fontFamily: "'Fraunces', Georgia, serif",
              fontWeight: 600,
              fontSize: 'clamp(28px, 4vw, 48px)',
              lineHeight: 0.95,
              letterSpacing: '-0.045em',
              margin: '0 0 clamp(32px, 4vw, 56px) 0',
              maxWidth: '640px',
              color: '#14264F'
            }}
          >
            Seven practices,<br />one delivery model.
          </h2>
        </div>

        {/* Two-column layout: list (left) + detail panel (right) */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '0' }}>

          {/* Left: program rows list */}
          <div
            data-aos="fade-up"
            data-aos-delay="60"
            style={{ flex: '1 1 360px', minWidth: 0 }}
          >
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {servicesData.map((item, index) => {
                const isSelected = index === activeIndex;
                return (
                  <li key={item.num} style={{ borderTop: '1px solid #D5DBE3' }}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleRowClick(index)}
                      className="prog-row"
                      style={{
                        background: isSelected ? '#FFFFFF' : 'transparent',
                        borderLeft: isSelected ? '3px solid #1F7A6E' : '3px solid transparent',
                        paddingLeft: '21px'
                      }}
                    >
                      <span style={{
                        width: '2.5rem',
                        flexShrink: 0,
                        fontSize: '13px',
                        color: '#6B7A8E',
                        fontWeight: 500
                      }}>
                        {item.num}
                      </span>
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <strong style={{
                          display: 'block',
                          fontSize: 'clamp(17px, 2.2vw, 22px)',
                          lineHeight: 1.2,
                          fontWeight: 500,
                          letterSpacing: '-0.03em',
                          color: '#14264F'
                        }}>
                          {item.title}
                        </strong>
                        <small style={{
                          display: 'block',
                          marginTop: '4px',
                          color: '#6B7A8E',
                          fontSize: '14px',
                          lineHeight: 1.5
                        }}>
                          {item.long ? item.long.split('.')[0] + '.' : item.label}
                        </small>
                      </span>
                      <span
                        className="prog-arrow"
                        aria-hidden="true"
                        style={{
                          borderColor: isSelected ? '#1F7A6E' : '#D5DBE3',
                          background: isSelected ? 'rgba(31,122,110,0.08)' : 'transparent'
                        }}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke={isSelected ? '#1F7A6E' : '#6B7A8E'} strokeWidth="1.8" width="18" height="18">
                          <path d="M5 12h14M13 6l6 6-6 6"/>
                        </svg>
                      </span>
                    </button>
                  </li>
                );
              })}
              <li style={{ borderTop: '1px solid #D5DBE3' }} />
            </ul>
          </div>

          {/* Right: service detail panel */}
          <div
            ref={detailRef}
            id="practice-detail"
            data-aos="fade-left"
            data-aos-delay="120"
            tabIndex={-1}
            style={{
              flex: '1.4 1 360px',
              minWidth: 0,
              background: '#14264F',
              color: '#FFFFFF',
              padding: 'clamp(32px, 4vw, 48px) clamp(24px, 4vw, 48px)',
              boxSizing: 'border-box',
              outline: 'none',
              borderRadius: '1.5rem',
              marginLeft: '24px',
              position: 'sticky',
              top: '24px',
              alignSelf: 'flex-start'
            }}
          >
            <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.2em', color: '#8FD8CB', marginBottom: '16px', textTransform: 'uppercase' }}>
              {selectedService.label}
            </div>

            <h3
              style={{
                fontFamily: "'Fraunces', Georgia, serif",
                fontWeight: 600,
                fontSize: 'clamp(22px, 3vw, 32px)',
                lineHeight: 1.1,
                letterSpacing: '-0.02em',
                margin: '0 0 16px 0'
              }}
            >
              {selectedService.title}
            </h3>

            <p style={{ fontSize: 'clamp(14px, 1.8vw, 16px)', lineHeight: 1.65, color: '#E3E9F1', margin: '0 0 28px 0' }}>
              {selectedService.long}
            </p>

            <div style={{ borderTop: '1px solid #34466E' }}>
              {selectedService.points.map((point) => (
                <div
                  key={point}
                  style={{
                    padding: '14px 0',
                    borderBottom: '1px solid #34466E',
                    fontSize: 'clamp(13px, 1.6vw, 15px)',
                    fontWeight: 500,
                    color: '#E3E9F1'
                  }}
                >
                  {point}
                </div>
              ))}
            </div>

            <Link
              to="/contact"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                marginTop: '28px',
                color: '#8FD8CB',
                fontWeight: 600,
                fontSize: '14px',
                textDecoration: 'none',
                letterSpacing: '0.04em',
                textTransform: 'uppercase'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#8FD8CB')}
            >
              Discuss this service
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16">
                <path d="M5 12h14M13 6l6 6-6 6"/>
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
