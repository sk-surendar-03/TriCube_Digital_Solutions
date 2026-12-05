import React from 'react';
import { Link } from 'react-router-dom';
import { industriesData } from '../data/industries';

export default function Industries() {
  return (
    <section
      id="industries"
      style={{
        background: '#F4F4F4',
        padding: 'clamp(56px, 7vw, 96px) clamp(20px, 3vw, 40px)',
        boxSizing: 'border-box'
      }}
    >
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>

        {/* Header */}
        <div data-aos="fade-up">
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12px',
            fontWeight: 500,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: '#6B7A8E',
            marginBottom: '16px'
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#1F7A6E', display: 'inline-block' }} />
            Industries
          </div>
          <h2
            style={{
              fontFamily: "'Fraunces', Georgia, serif",
              fontWeight: 600,
              fontSize: 'clamp(28px, 4vw, 48px)',
              lineHeight: 0.95,
              letterSpacing: '-0.045em',
              margin: '0 0 clamp(32px, 4vw, 48px) 0',
              maxWidth: '640px',
              color: '#14264F'
            }}
          >
            Built for<br />every industry.
          </h2>
        </div>

        {/* Industry rows — Baseline program-list style */}
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }} data-aos="fade-up" data-aos-delay="60">
          {industriesData.map((ind, idx) => (
            <li key={ind.title} style={{ borderTop: '1px solid #D5DBE3' }}>
              <Link
                to="/contact"
                className="prog-row ind"
                style={{ display: 'flex', alignItems: 'center', gap: '24px', padding: '28px 0', textDecoration: 'none', color: 'inherit' }}
              >
                <span style={{
                  width: '2.5rem',
                  flexShrink: 0,
                  fontSize: '13px',
                  color: '#6B7A8E',
                  fontWeight: 500
                }}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{
                    display: 'block',
                    fontSize: 'clamp(17px, 2vw, 22px)',
                    lineHeight: 1.2,
                    fontWeight: 500,
                    letterSpacing: '-0.03em',
                    color: '#14264F'
                  }}>
                    {ind.title}
                  </strong>
                  <small style={{
                    display: 'block',
                    marginTop: '4px',
                    color: '#6B7A8E',
                    fontSize: '14px',
                    lineHeight: 1.5,
                    maxWidth: '640px'
                  }}>
                    {ind.description}
                  </small>
                </span>
                <span className="prog-arrow">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#14264F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
          <li style={{ borderTop: '1px solid #D5DBE3' }} />
        </ul>
      </div>
    </section>
  );
}
