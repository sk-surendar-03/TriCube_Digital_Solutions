import React from 'react';

const strengthsData = [
  {
    num: '01',
    title: 'CUSTOMER FOCUSED',
    desc: 'Solutions designed around real business requirements. We listen before we build.'
  },
  {
    num: '02',
    title: 'PRACTICAL LEARNING',
    desc: 'Hands-on training and project-based experience that builds real technology skills.'
  },
  {
    num: '03',
    title: 'QUALITY DELIVERY',
    desc: 'Structured development, testing and delivery with regular progress updates.'
  },
  {
    num: '04',
    title: 'ONGOING SUPPORT',
    desc: 'Continued assistance and improvement after delivery, wherever agreed.'
  }
];

export default function AboutWhyUs() {
  return (
    <section
      id="about"
      style={{
        background: '#FFFFFF',
        padding: 'clamp(56px, 7vw, 96px) clamp(20px, 3vw, 40px)',
        boxSizing: 'border-box'
      }}
    >
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>

        {/* Top row: eyebrow + h2 + intro paragraph */}
        <div data-aos="fade-up" style={{ display: 'flex', flexWrap: 'wrap', gap: '24px 64px', alignItems: 'flex-start', marginBottom: 'clamp(40px, 5vw, 64px)' }}>
          <div style={{ flex: '1 1 360px', minWidth: 0 }}>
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
              Why TriCube
            </div>
            <h2
              style={{
                fontFamily: "'Fraunces', Georgia, serif",
                fontWeight: 600,
                fontSize: 'clamp(28px, 4vw, 48px)',
                lineHeight: 0.95,
                letterSpacing: '-0.045em',
                margin: 0,
                color: '#14264F'
              }}
            >
              Built on trust.<br />Focused on results.
            </h2>
          </div>

          <div style={{ flex: '1 1 360px', minWidth: 0, paddingTop: 'clamp(0px, 2vw, 32px)' }}>
            <p style={{
              margin: 0,
              fontSize: 'clamp(16px, 2vw, 20px)',
              lineHeight: 1.6,
              color: '#6B7A8E',
              maxWidth: '540px'
            }}>
              We combine software development expertise with practical IT education to help businesses grow and individuals build technology careers.
            </p>
          </div>
        </div>

        {/* 4-column strength cards — Baseline testimonial card style */}
        <div
          className="strengths"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: '20px'
          }}
        >
          {strengthsData.map((item, idx) => (
            <div
              key={item.title}
              className="appcard strength"
              data-aos="fade-up"
              data-aos-delay={idx * 80}
            >
              <div>
                <div style={{
                  fontFamily: "'Fraunces', Georgia, serif",
                  fontSize: 'clamp(28px, 3vw, 40px)',
                  fontWeight: 600,
                  color: '#1F7A6E',
                  lineHeight: 1,
                  marginBottom: '16px'
                }}>
                  {item.num}
                </div>
                <div style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: '#14264F',
                  marginBottom: '12px'
                }}>
                  {item.title}
                </div>
                <p style={{ margin: 0, fontSize: 'clamp(14px, 1.6vw, 16px)', lineHeight: 1.65, color: '#6B7A8E' }}>
                  {item.desc}
                </p>
              </div>
              <div style={{ borderTop: '1px solid #D5DBE3', paddingTop: '16px', marginTop: '24px' }}>
                <span style={{ fontSize: '12px', fontWeight: 500, color: '#1F7A6E' }}>TriCube Digital Solutions</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
