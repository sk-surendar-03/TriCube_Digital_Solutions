import React, { useEffect, useRef, useState } from 'react';
import { statsData } from '../data/stats';
import CountUp from '../components/ui/CountUp';

export default function ImpactStats() {
  const sectionRef = useRef(null);
  const [hasEnteredView, setHasEnteredView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || hasEnteredView) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setHasEnteredView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEnteredView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasEnteredView]);

  return (
    <section
      ref={sectionRef}
      aria-label="TriCube at a glance"
      style={{
        background: '#14264F',
        borderRadius: '1.5rem',
        marginTop: '12px',
        color: '#FFFFFF',
        padding: 'clamp(48px, 6vw, 80px) clamp(20px, 3vw, 40px)',
        boxSizing: 'border-box'
      }}
    >
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>

        {/* Eyebrow + heading */}
        <div data-aos="fade-up">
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
            By the numbers
          </div>
          <h2
            style={{
              fontFamily: "'Fraunces', Georgia, serif",
              fontWeight: 600,
              fontSize: 'clamp(28px, 4vw, 48px)',
              lineHeight: 0.95,
              letterSpacing: '-0.045em',
              margin: '0 0 clamp(40px, 5vw, 64px) 0',
              color: '#FFFFFF'
            }}
          >
            A company that<br />keeps score.
          </h2>
        </div>

        {/* Stats grid */}
        <div
          className="stats"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, minmax(0, 1fr))'
          }}
        >
          {statsData.map((stat, index) => (
            <div
              key={stat.label}
              className="stat"
              data-aos="fade-up"
              data-aos-delay={index * 70}
              style={{
                borderTop: '1px solid rgba(255,255,255,0.2)',
                paddingTop: 'clamp(16px, 2vw, 24px)',
                paddingBottom: 'clamp(8px, 1vw, 16px)',
                paddingLeft: index === 0 ? '0' : 'clamp(16px, 2vw, 24px)',
                paddingRight: 'clamp(16px, 2vw, 24px)',
                borderLeft: index === 0 ? '0' : '1px solid rgba(255,255,255,0.1)',
                minWidth: 0,
                boxSizing: 'border-box'
              }}
            >
              <div
                style={{
                  fontFamily: "'Fraunces', Georgia, serif",
                  fontWeight: 600,
                  fontSize: 'clamp(32px, 4.5vw, 60px)',
                  lineHeight: 1,
                  letterSpacing: '-0.05em',
                  color: '#FFFFFF'
                }}
              >
                <CountUp value={stat.value} trigger={hasEnteredView} />
              </div>
              <div
                style={{
                  fontSize: 'clamp(12px, 1.2vw, 14px)',
                  color: 'rgba(255,255,255,0.65)',
                  marginTop: '12px',
                  lineHeight: 1.4
                }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
