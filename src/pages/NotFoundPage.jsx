import React from 'react';
import { Link } from 'react-router-dom';

const NAVY = '#14264F';
const TEAL = '#1F7A6E';

export default function NotFoundPage() {
  return (
    <main
      style={{
        background: '#FFFFFF',
        minHeight: '70vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(64px, 10vw, 120px) max(20px, 4vw)',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ maxWidth: '600px', width: '100%', textAlign: 'center' }}>
        {/* Decorative cube mark */}
        <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'center' }}>
          <svg
            width="64"
            height="64"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            style={{ opacity: 0.18 }}
          >
            <path d="M32 4L60 20V44L32 60L4 44V20L32 4Z" stroke={NAVY} strokeWidth="2.5" fill="none" />
            <path d="M32 4L32 60" stroke={NAVY} strokeWidth="1.5" strokeDasharray="4 4" />
            <path d="M4 20L60 20" stroke={NAVY} strokeWidth="1.5" strokeDasharray="4 4" />
            <path d="M4 44L60 44" stroke={NAVY} strokeWidth="1.5" strokeDasharray="4 4" />
          </svg>
        </div>

        {/* 404 number */}
        <div
          style={{
            fontFamily: "'Fraunces', Georgia, serif",
            fontSize: 'clamp(72px, 16vw, 120px)',
            fontWeight: 600,
            lineHeight: 1,
            color: NAVY,
            letterSpacing: '-0.03em',
            marginBottom: '8px',
            opacity: 0.08,
            userSelect: 'none',
          }}
          aria-hidden="true"
        >
          404
        </div>

        {/* Amber accent bar */}
        <div
          style={{
            width: '48px',
            height: '4px',
            background: '#C98A1B',
            margin: '-32px auto 28px',
            position: 'relative',
            zIndex: 1,
          }}
        />

        <h1
          style={{
            fontFamily: "'Fraunces', Georgia, serif",
            fontSize: 'clamp(26px, 4vw, 36px)',
            fontWeight: 600,
            color: NAVY,
            lineHeight: 1.2,
            margin: '0 0 16px',
            letterSpacing: '-0.01em',
          }}
        >
          Page Not Found
        </h1>

        <p
          style={{
            fontSize: 'clamp(15px, 2vw, 17px)',
            lineHeight: 1.7,
            color: '#4A5568',
            margin: '0 0 36px',
            maxWidth: '480px',
            marginLeft: 'auto',
            marginRight: 'auto',
          }}
        >
          The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            justifyContent: 'center',
          }}
        >
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '12px 28px',
              background: TEAL,
              color: '#FFFFFF',
              textDecoration: 'none',
              fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
              fontSize: '15px',
              fontWeight: 600,
              borderRadius: '6px',
              border: `1.5px solid ${TEAL}`,
              transition: 'background 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#165E55')}
            onMouseLeave={(e) => (e.currentTarget.style.background = TEAL)}
          >
            Back to Home
          </Link>

          <Link
            to="/contact"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '12px 28px',
              background: 'transparent',
              color: NAVY,
              textDecoration: 'none',
              fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
              fontSize: '15px',
              fontWeight: 600,
              borderRadius: '6px',
              border: `1.5px solid #CBD5E0`,
              transition: 'border-color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = NAVY)}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#CBD5E0')}
          >
            Contact Us
          </Link>
        </div>

        {/* Quick links */}
        <div
          style={{
            marginTop: '48px',
            paddingTop: '32px',
            borderTop: '1px solid #E2E8F0',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px 24px',
            justifyContent: 'center',
            fontSize: '14px',
          }}
        >
          <span style={{ color: '#718096' }}>Or explore:</span>
          {[
            { label: 'About Us', to: '/about' },
            { label: 'Services', to: '/#services' },
            { label: 'Contact', to: '/contact' },
          ].map(({ label, to }) => (
            <Link
              key={label}
              to={to}
              style={{
                color: TEAL,
                textDecoration: 'underline',
                textUnderlineOffset: '2px',
              }}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
