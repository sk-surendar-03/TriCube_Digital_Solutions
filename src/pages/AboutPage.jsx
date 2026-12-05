import React from 'react';
import { aboutData } from '../data/about';

export default function AboutPage() {
  const { hero, whoWeAre, whatWeDo, missionVision, approach, coreValues, whyChooseUs, cta } = aboutData;

  return (
    <main className="page-cards-main">
      {/* 1. Hero Section — matches Homepage hero layout */}
      <section
        id="about-top"
        style={{
          position: 'relative',
          backgroundImage: 'url(/assets/about-hero.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          color: '#FFFFFF',
          overflow: 'hidden',
          isolation: 'isolate',
          borderRadius: '1.5rem',
          height: 'calc(100svh - 16px)',
          minHeight: '600px',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box'
        }}
      >
        {/* Gradient overlay — matches Homepage hero */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to bottom, rgba(15,47,99,0.65), rgba(15,47,99,0.35), rgba(15,47,99,0.75))',
            pointerEvents: 'none',
            zIndex: 0
          }}
        />

        {/* Spacer for navbar height */}
        <div style={{ height: '80px', flexShrink: 0 }} aria-hidden="true" />

        {/* Content — pushed to bottom like Homepage hero */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            padding: 'clamp(32px, 4vw, 56px) clamp(20px, 3vw, 40px) clamp(40px, 5vw, 64px)',
            boxSizing: 'border-box',
            maxWidth: '1240px',
            margin: '0 auto',
            width: '100%',
            position: 'relative',
            zIndex: 1
          }}
        >
          {/* Badge */}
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
            {hero.badge}
          </div>

          {/* Main Title */}
          <h1
            data-aos="fade-up"
            data-aos-delay="80"
            style={{
              fontFamily: "'Fraunces', Georgia, serif",
              fontWeight: 600,
              fontSize: 'clamp(36px, 6.5vw, 68px)',
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              margin: '0 0 28px',
              maxWidth: '860px',
              textWrap: 'balance'
            }}
          >
            {hero.headline}
          </h1>

          {/* Lead Text */}
          <p
            data-aos="fade-up"
            data-aos-delay="140"
            style={{
              fontSize: 'clamp(16px, 2vw, 20px)',
              lineHeight: 1.6,
              color: 'rgba(255,255,255,0.75)',
              maxWidth: '680px',
              margin: '0 0 16px'
            }}
          >
            {hero.lead}
          </p>

          {hero.sublead && (
            <p
              data-aos="fade-up"
              data-aos-delay="180"
              style={{
                fontSize: 'clamp(14px, 1.6vw, 17px)',
                lineHeight: 1.65,
                color: 'rgba(255,255,255,0.55)',
                maxWidth: '640px',
                margin: 0
              }}
            >
              {hero.sublead}
            </p>
          )}
        </div>
      </section>

      {/* 2. Who We Are */}
      <section style={{ background: '#FFFFFF', overflowX: 'clip' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: 'clamp(64px, 8vw, 112px) clamp(20px, 4vw, 40px)', boxSizing: 'border-box' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '48px 80px',
              alignItems: 'flex-start'
            }}
          >
            {/* Left Header */}
            <div data-aos="fade-right" style={{ flex: '1 1 380px', minWidth: 0 }}>
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  color: '#1F7A6E',
                  marginBottom: '20px'
                }}
              >
                {whoWeAre.tag}
              </div>
              <h2
                style={{
                  fontFamily: "'Fraunces', Georgia, serif",
                  fontWeight: 600,
                  fontSize: 'clamp(28px, 3.5vw + 0.5rem, 40px)',
                  lineHeight: 1.2,
                  letterSpacing: '-0.015em',
                  color: '#14264F',
                  margin: 0,
                  maxWidth: '480px',
                  textWrap: 'balance'
                }}
              >
                {whoWeAre.title}
              </h2>
            </div>

            {/* Right Narrative */}
            <div data-aos="fade-left" data-aos-delay="80" style={{ flex: '1 1 480px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {whoWeAre.paragraphs.map((p, i) => (
                <p
                  key={i}
                  style={{
                    margin: 0,
                    fontSize: 'clamp(16px, 2vw, 18px)',
                    lineHeight: 1.7,
                    color: i === 0 ? '#14264F' : '#33435A',
                    fontWeight: i === 0 ? 500 : 400
                  }}
                >
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. What We Do (Two Core Areas) */}
      <section style={{ background: '#F3F5F9', borderTop: '1px solid #D5DBE3', borderBottom: '1px solid #D5DBE3', overflowX: 'clip' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: 'clamp(64px, 8vw, 112px) clamp(20px, 4vw, 40px)', boxSizing: 'border-box' }}>
          <div data-aos="fade-up">
            <div
              style={{
                fontSize: '13px',
                fontWeight: 600,
                letterSpacing: '0.14em',
                color: '#1F7A6E',
                marginBottom: '20px'
              }}
            >
              {whatWeDo.tag}
            </div>

            <h2
              style={{
                fontFamily: "'Fraunces', Georgia, serif",
                fontWeight: 600,
                fontSize: 'clamp(28px, 3.5vw + 0.5rem, 42px)',
                lineHeight: 1.2,
                letterSpacing: '-0.015em',
                margin: '0 0 clamp(36px, 5vw, 72px) 0',
                maxWidth: '780px',
                color: '#14264F',
                textWrap: 'balance'
              }}
            >
              {whatWeDo.subtitle}
            </h2>
          </div>

          <div className="coregrid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            {whatWeDo.areas.map((area, idx) => {
              const isFirst = idx === 0;
              return (
                <div
                  key={area.num}
                  data-aos={isFirst ? 'fade-right' : 'fade-left'}
                  data-aos-delay={idx * 80}
                  className={`core ${isFirst ? 'core-a' : 'core-b'}`}
                  style={{
                    padding: isFirst ? '0 56px 0 0' : '0 0 0 56px',
                    minWidth: 0,
                    boxSizing: 'border-box'
                  }}
                >
                  <div
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      letterSpacing: '0.14em',
                      color: '#1F7A6E',
                      marginBottom: '20px'
                    }}
                  >
                    {area.num} &nbsp;{area.title.toUpperCase()}
                  </div>

                  <h3
                    style={{
                      fontFamily: "'Fraunces', Georgia, serif",
                      fontWeight: 600,
                      fontSize: 'clamp(22px, 3vw, 26px)',
                      lineHeight: 1.25,
                      letterSpacing: '-0.01em',
                      color: '#14264F',
                      margin: '0 0 20px 0',
                      maxWidth: '480px',
                      textWrap: 'balance'
                    }}
                  >
                    {area.desc}
                  </h3>

                  {/* Bullet points */}
                  <div style={{ borderTop: '1px solid #14264F', maxWidth: '480px', marginBottom: '24px' }}>
                    {area.items.map((item) => (
                      <div
                        key={item}
                        style={{
                          padding: '14px 0',
                          borderBottom: '1px solid #C4CAD6',
                          fontSize: '16px',
                          fontWeight: 500,
                          color: '#14264F',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px'
                        }}
                      >
                        <span style={{ color: '#1F7A6E', fontWeight: 600 }}>•</span>
                        {item}
                      </div>
                    ))}
                  </div>

                  {/* Objective note */}
                  <p
                    style={{
                      fontSize: '15px',
                      lineHeight: 1.6,
                      color: '#4A5A6E',
                      maxWidth: '480px',
                      margin: 0,
                      fontStyle: 'italic'
                    }}
                  >
                    {area.objective}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Mission & Vision */}
      <section style={{ background: '#FFFFFF', overflowX: 'clip' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: 'clamp(64px, 8vw, 112px) clamp(20px, 4vw, 40px)', boxSizing: 'border-box' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '40px'
            }}
          >
            {/* Mission Card */}
            <div
              data-aos="fade-right"
              style={{
                background: '#F4F4F4',
                borderRadius: '1.5rem',
                padding: 'clamp(32px, 5vw, 48px) clamp(20px, 5vw, 40px)',
                boxSizing: 'border-box',
                transition: 'transform 0.3s ease',
                minHeight: '18rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-8px)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  color: '#C98A1B',
                  marginBottom: '16px'
                }}
              >
                {missionVision.mission.tag}
              </div>
              <p
                style={{
                  fontFamily: "'Fraunces', Georgia, serif",
                  fontSize: 'clamp(19px, 3vw, 24px)',
                  lineHeight: 1.4,
                  color: '#14264F',
                  fontWeight: 600,
                  margin: 0
                }}
              >
                "{missionVision.mission.text}"
              </p>
            </div>

            {/* Vision Card */}
            <div
              data-aos="fade-left"
              data-aos-delay="100"
              style={{
                background: '#F4F4F4',
                borderRadius: '1.5rem',
                padding: 'clamp(32px, 5vw, 48px) clamp(20px, 5vw, 40px)',
                boxSizing: 'border-box',
                transition: 'transform 0.3s ease',
                minHeight: '18rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-8px)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  color: '#1B6F64',
                  marginBottom: '16px'
                }}
              >
                {missionVision.vision.tag}
              </div>
              <p
                style={{
                  fontFamily: "'Fraunces', Georgia, serif",
                  fontSize: 'clamp(19px, 3vw, 24px)',
                  lineHeight: 1.4,
                  color: '#14264F',
                  fontWeight: 600,
                  margin: 0
                }}
              >
                "{missionVision.vision.text}"
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Our Approach */}
      <section style={{ background: '#F3F5F9', borderTop: '1px solid #D5DBE3' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: 'clamp(64px, 8vw, 112px) clamp(20px, 4vw, 40px)', boxSizing: 'border-box' }}>
          <div data-aos="fade-up">
            <div
              style={{
                fontSize: '13px',
                fontWeight: 600,
                letterSpacing: '0.14em',
                color: '#1B6F64',
                marginBottom: '20px'
              }}
            >
              {approach.tag}
            </div>

            <h2
              style={{
                fontFamily: "'Fraunces', Georgia, serif",
                fontWeight: 600,
                fontSize: 'clamp(28px, 3.5vw + 0.5rem, 42px)',
                lineHeight: 1.2,
                letterSpacing: '-0.015em',
                margin: '0 0 clamp(36px, 5vw, 72px) 0',
                maxWidth: '780px',
                color: '#14264F',
                textWrap: 'balance'
              }}
            >
              {approach.title}
            </h2>
          </div>

          <div
            className="steps"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              columnGap: '40px',
              rowGap: '56px'
            }}
          >
            {approach.steps.map((step, idx) => {
              const hasLine = idx < approach.steps.length - 1;
              return (
                <div key={step.num} className="step" data-aos="fade-up" data-aos-delay={idx * 90} style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '28px' }}>
                    <span
                      style={{
                        fontFamily: "'Fraunces', Georgia, serif",
                        fontWeight: 600,
                        fontSize: 'clamp(32px, 4vw, 40px)',
                        lineHeight: 1,
                        letterSpacing: '-0.01em',
                        color: '#1F7A6E'
                      }}
                    >
                      {step.num}
                    </span>
                    {hasLine && (
                      <span
                        aria-hidden="true"
                        className="stepline"
                        style={{ flex: '1 1 auto', height: '1px', background: '#C4CAD6', marginRight: '-40px' }}
                      />
                    )}
                  </div>

                  <div
                    style={{
                      fontSize: '15px',
                      fontWeight: 600,
                      letterSpacing: '0.12em',
                      color: '#14264F',
                      marginBottom: '14px'
                    }}
                  >
                    {step.title.toUpperCase()}
                  </div>

                  <p style={{ margin: 0, fontSize: 'clamp(14.5px, 2vw, 16px)', lineHeight: 1.65, color: '#33435A', maxWidth: '280px' }}>
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Our Core Values */}
      <section style={{ background: '#FFFFFF', borderTop: '1px solid #D5DBE3' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: 'clamp(64px, 8vw, 112px) clamp(20px, 4vw, 40px)', boxSizing: 'border-box' }}>
          <div data-aos="fade-up">
            <div
              style={{
                fontSize: '13px',
                fontWeight: 600,
                letterSpacing: '0.14em',
                color: '#1F7A6E',
                marginBottom: '20px'
              }}
            >
              OUR CORE VALUES
            </div>

            <h2
              style={{
                fontFamily: "'Fraunces', Georgia, serif",
                fontWeight: 600,
                fontSize: 'clamp(28px, 3.5vw + 0.5rem, 42px)',
                lineHeight: 1.2,
                letterSpacing: '-0.015em',
                margin: '0 0 clamp(36px, 5vw, 72px) 0',
                maxWidth: '780px',
                color: '#14264F',
                textWrap: 'balance'
              }}
            >
              Principles that guide every solution and learning path.
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              columnGap: '48px',
              rowGap: '56px'
            }}
          >
            {coreValues.map((val, idx) => (
              <div
                key={val.title}
                data-aos="fade-up"
                data-aos-delay={(idx % 3) * 80}
                style={{
                  borderTop: '1px solid #14264F',
                  paddingTop: '28px',
                  minWidth: 0
                }}
              >
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 600,
                    letterSpacing: '0.14em',
                    color: '#1F7A6E',
                    marginBottom: '14px'
                  }}
                >
                  {val.title.toUpperCase()}
                </div>
                <p style={{ margin: 0, fontSize: 'clamp(14.5px, 2vw, 17px)', lineHeight: 1.6, color: '#33435A', maxWidth: '320px' }}>
                  {val.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Why Choose TriCube Digital Solutions? */}
      <section style={{ background: '#14264F', color: '#FFFFFF', borderRadius: '1.5rem', marginTop: '12px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: 'clamp(64px, 8vw, 112px) clamp(20px, 4vw, 40px)', boxSizing: 'border-box' }}>
          <div data-aos="fade-up">
            <div
              style={{
                fontSize: '13px',
                fontWeight: 600,
                letterSpacing: '0.14em',
                color: '#9DB8D9',
                marginBottom: '20px'
              }}
            >
              WHY CHOOSE TRICUBE
            </div>

            <h2
              style={{
                fontFamily: "'Fraunces', Georgia, serif",
                fontWeight: 600,
                fontSize: 'clamp(28px, 3.5vw + 0.5rem, 42px)',
                lineHeight: 1.2,
                letterSpacing: '-0.015em',
                margin: '0 0 clamp(36px, 5vw, 64px) 0',
                maxWidth: '780px',
                textWrap: 'balance'
              }}
            >
              Built for transformation, designed for scale.
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '880px' }}>
            {whyChooseUs.map((reason, idx) => (
              <div
                key={idx}
                data-aos="fade-up"
                data-aos-delay={idx * 70}
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '20px',
                  padding: 'clamp(18px, 3vw, 24px) clamp(16px, 3vw, 28px)',
                  background: 'rgba(255, 255, 255, 0.04)',
                  borderLeft: '3px solid #1B6F64',
                  boxSizing: 'border-box'
                }}
              >
                <span
                  style={{
                    fontFamily: "'Fraunces', Georgia, serif",
                    fontWeight: 600,
                    fontSize: 'clamp(18px, 2.5vw, 20px)',
                    color: '#8FD8CB'
                  }}
                >
                  0{idx + 1}
                </span>
                <span style={{ fontSize: 'clamp(15px, 2.5vw, 18px)', lineHeight: 1.6, color: '#E3E9F1', fontWeight: 400 }}>
                  {reason}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Let's Build What's Next (CTA) */}
      <section
        id="contact"
        style={{
          background: '#1B6F64',
          color: '#FFFFFF',
          overflowX: 'clip',
          borderRadius: '1.5rem',
          marginTop: '12px'
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            padding: 'clamp(56px, 8vw, 88px) clamp(20px, 4vw, 40px)',
            boxSizing: 'border-box',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '40px',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div data-aos="fade-right" style={{ flex: '1 1 480px', minWidth: 0, maxWidth: '720px' }}>
            <h2
              style={{
                fontFamily: "'Fraunces', Georgia, serif",
                fontWeight: 600,
                fontSize: 'clamp(28px, 3.5vw + 0.5rem, 42px)',
                lineHeight: 1.2,
                letterSpacing: '-0.015em',
                margin: '0 0 16px 0',
                color: '#FFFFFF',
                textWrap: 'balance'
              }}
            >
              {cta.title}
            </h2>
            <p style={{ fontSize: 'clamp(16px, 2.5vw, 18px)', lineHeight: 1.6, margin: 0, maxWidth: '600px', color: '#EAF1FA' }}>
              {cta.text}
            </p>
          </div>

          <div data-aos="fade-left" data-aos-delay="100">
            <a
              className="btnlight"
              href="/contact"
              style={{
                background: '#FFFFFF',
                color: '#14264F',
                fontWeight: 600,
                fontSize: '16px',
                padding: '0 32px',
                minHeight: '56px',
                borderRadius: '100px',
                display: 'inline-flex',
                alignItems: 'center',
                textDecoration: 'none'
              }}
            >
              {cta.buttonText}
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
