import React from 'react';

const stepsData = [
  {
    num: '01',
    title: 'UNDERSTAND',
    desc: 'We understand your business goals, requirements and challenges before recommending a solution.',
    quote: '"The right question is more important than the right answer."'
  },
  {
    num: '02',
    title: 'PLAN',
    desc: 'We define the right strategy, technology, timeline and delivery approach.',
    quote: '"Clarity on paper prevents confusion in production."'
  },
  {
    num: '03',
    title: 'BUILD & DELIVER',
    desc: 'Our team develops, tests and delivers solutions with regular progress updates.',
    quote: '"Shipped with confidence, not just speed."'
  },
  {
    num: '04',
    title: 'SUPPORT & IMPROVE',
    desc: 'We provide ongoing support, maintenance and improvements where agreed.',
    quote: '"The relationship continues after delivery."'
  }
];

export default function Approach() {
  return (
    <section
      id="approach"
      style={{
        background: '#FFFFFF',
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
            How We Work
          </div>
          <h2
            style={{
              fontFamily: "'Fraunces', Georgia, serif",
              fontWeight: 600,
              fontSize: 'clamp(28px, 4vw, 48px)',
              lineHeight: 0.95,
              letterSpacing: '-0.045em',
              margin: '0 0 clamp(32px, 4vw, 56px) 0',
              color: '#14264F'
            }}
          >
            A clear process.<br />Every time.
          </h2>
        </div>

        {/* 4-column testimonial-style step cards */}
        <div
          className="steps"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: '20px'
          }}
        >
          {stepsData.map((step, idx) => (
            <div
              key={step.num}
              className="appcard step"
              data-aos="fade-up"
              data-aos-delay={idx * 80}
            >
              <div>
                {/* Quote mark */}
                <div style={{
                  fontFamily: "'Fraunces', Georgia, serif",
                  fontSize: '2.5rem',
                  color: '#1F7A6E',
                  lineHeight: 1,
                  marginBottom: '8px'
                }}>
                  "
                </div>
                <blockquote style={{
                  margin: '0 0 20px 0',
                  fontFamily: "'Fraunces', Georgia, serif",
                  fontSize: 'clamp(15px, 1.8vw, 18px)',
                  lineHeight: 1.5,
                  letterSpacing: '-0.02em',
                  color: '#14264F',
                  fontStyle: 'normal'
                }}>
                  {step.desc}
                </blockquote>
              </div>
              <div style={{ borderTop: '1px solid #D5DBE3', paddingTop: '16px', marginTop: 'auto' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#14264F' }}>
                  Step {step.num}
                </div>
                <div style={{ fontSize: '12px', color: '#6B7A8E', marginTop: '2px' }}>{step.title}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
