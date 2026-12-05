import React from 'react';

export default function CoreExpertise() {
  return (
    <section
      id="expertise"
      style={{
        background: '#FFFFFF',
        borderRadius: '1.5rem',
        padding: 'clamp(40px, 5vw, 64px) clamp(20px, 3vw, 40px)',
        boxSizing: 'border-box',
        overflowX: 'clip',
        marginTop: '12px'
      }}
    >
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>

        {/* Two-column: intro left | two capability cards right */}
        <div className="coregrid" style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '48px', alignItems: 'end' }}>

          {/* Intro column */}
          <div data-aos="fade-right" data-aos-delay="60" className="core core-a" style={{ minWidth: 0 }}>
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
              Our Core Expertise
            </div>

            <h2
              style={{
                fontFamily: "'Fraunces', Georgia, serif",
                fontWeight: 600,
                fontSize: 'clamp(26px, 3.5vw, 44px)',
                lineHeight: 1.05,
                letterSpacing: '-0.03em',
                margin: '0 0 24px 0',
                color: '#14264F'
              }}
            >
              Technology solutions and practical learning<br />for a digital future.
            </h2>

            <p style={{
              fontSize: 'clamp(14px, 1.6vw, 16px)',
              lineHeight: 1.7,
              color: '#6B7A8E',
              margin: '0 0 28px 0',
              maxWidth: '360px'
            }}>
              Two complementary practices that help businesses build better systems and develop stronger teams.
            </p>

            <a
              className="corelink"
              href="#services"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                color: '#1F7A6E',
                fontWeight: 600,
                fontSize: '14px',
                textDecoration: 'none',
                letterSpacing: '0.04em',
                textTransform: 'uppercase'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#14264F')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#1F7A6E')}
            >
              View all services
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16">
                <path d="M5 12h14M13 6l6 6-6 6"/>
              </svg>
            </a>
          </div>

          {/* Two capability cards (Baseline facility-cards style) */}
          <div data-aos="fade-left" data-aos-delay="120" className="core core-b" style={{ display: 'flex', gap: '20px', alignItems: 'flex-end', minWidth: 0 }}>

            {/* Card 1: Software Development */}
            <div
              style={{
                flex: 1,
                position: 'relative',
                borderRadius: '1.5rem',
                overflow: 'hidden',
                background: '#14264F',
                color: '#FFFFFF',
                padding: 'clamp(28px, 4vw, 40px) clamp(20px, 3vw, 28px)',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: 'clamp(280px, 35vw, 440px)',
                transition: 'transform 0.4s ease'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              <div>
                <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.2em', color: '#8FD8CB', marginBottom: '20px', textTransform: 'uppercase' }}>
                  01 Software Development
                </div>
                <h3
                  style={{
                    fontFamily: "'Fraunces', Georgia, serif",
                    fontWeight: 600,
                    fontSize: 'clamp(18px, 2.5vw, 26px)',
                    lineHeight: 1.2,
                    letterSpacing: '-0.02em',
                    margin: '0 0 16px 0'
                  }}
                >
                  Building reliable digital products and custom software.
                </h3>
                <div style={{ borderTop: '1px solid #34466E' }}>
                  {['Digital products', 'Business applications', 'Custom software'].map((item) => (
                    <div key={item} style={{ padding: '12px 0', borderBottom: '1px solid #34466E', fontSize: '14px', fontWeight: 500, color: '#E3E9F1' }}>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
              <a href="#services" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '20px', fontSize: '13px', fontWeight: 600, color: '#8FD8CB', textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '0.08em' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#8FD8CB')}
              >
                View services →
              </a>
            </div>

            {/* Card 2: IT Training — offset upward to match Baseline stagger */}
            <div
              style={{
                flex: 1,
                position: 'relative',
                borderRadius: '1.5rem',
                overflow: 'hidden',
                background: '#1B6F64',
                color: '#FFFFFF',
                padding: 'clamp(28px, 4vw, 40px) clamp(20px, 3vw, 28px)',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: 'clamp(280px, 35vw, 440px)',
                marginBottom: 'clamp(16px, 3vw, 32px)',
                transition: 'transform 0.4s ease'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              <div>
                <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.7)', marginBottom: '20px', textTransform: 'uppercase' }}>
                  02 IT Training
                </div>
                <h3
                  style={{
                    fontFamily: "'Fraunces', Georgia, serif",
                    fontWeight: 600,
                    fontSize: 'clamp(18px, 2.5vw, 26px)',
                    lineHeight: 1.2,
                    letterSpacing: '-0.02em',
                    margin: '0 0 16px 0'
                  }}
                >
                  Developing practical technology skills through professional courses.
                </h3>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                  {['Professional courses', 'Hands-on learning', 'Practical skills'].map((item) => (
                    <div key={item} style={{ padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.2)', fontSize: '14px', fontWeight: 500, color: 'rgba(255,255,255,0.9)' }}>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
              <a href="#services" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '20px', fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.75)', textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '0.08em' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.75)')}
              >
                View courses →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
