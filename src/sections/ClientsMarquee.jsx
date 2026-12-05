import React from 'react';

const clientLogos = [
  {
    id: 'hawklyn-tech',
    name: 'Hawklyn Tech',
    website: 'https://www.hawklyntech.in/',
    ariaLabel: 'Visit Hawklyn Tech official website',
    logo: '/assets/clients/hawklyn-tech-transparent.png',
    alt: 'Hawklyn Tech',
    maxHeight: '56px',
    maxWidth: '150px'
  },
  {
    id: 'skillup',
    name: 'SkillUp',
    website: 'https://www.skillups.co.in/',
    logo: '/assets/clients/skillup.png',
    alt: 'SkillUp',
    maxHeight: '46px',
    maxWidth: '180px'
  },
  {
    id: 'jas-3d-printing',
    name: 'JAS 3D PRINTING',
    website: 'https://jasvel3dmakers.co.in/',
    logo: '/assets/clients/jas-3d-printing.png',
    alt: 'JAS 3D PRINTING',
    maxHeight: '62px',
    maxWidth: '150px'
  }
];

const LogoItem = ({ client, extraStyle }) => (
  <div
    style={{
      flex: '0 0 auto',
      width: '220px',
      marginRight: '72px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      ...extraStyle
    }}
  >
    <a
      href={client.website}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${client.ariaLabel || client.name} (opens in new tab)`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '72px',
        width: '100%',
        padding: '12px 20px',
        background: '#FFFFFF',
        border: '1px solid #D5DBE3',
        boxSizing: 'border-box',
        textDecoration: 'none',
        cursor: 'pointer',
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#1B6F64';
        e.currentTarget.style.boxShadow = '0 4px 14px rgba(27,111,100,0.12)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#D5DBE3';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <img
        src={client.logo}
        alt={client.alt}
        style={{
          maxHeight: client.maxHeight,
          maxWidth: client.maxWidth,
          width: 'auto',
          height: 'auto',
          objectFit: 'contain',
          display: 'block'
        }}
      />
    </a>
  </div>
);

export default function ClientsMarquee() {
  return (
    <section id="clients" style={{ background: '#FFFFFF' }}>
      <div
        data-aos="fade-up"
        style={{
          width: '100%',
          maxWidth: '1320px',
          margin: '0 auto',
          padding: 'clamp(64px, 8vw, 112px) clamp(20px, 4vw, 40px) 0',
          boxSizing: 'border-box',
          textAlign: 'left'
        }}
      >
        <div style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '0.14em', color: '#1F7A6E', marginBottom: '20px' }}>
          OUR SATISFIED CLIENTS
        </div>
        <h2
          style={{
            fontFamily: "'Fraunces', Georgia, serif",
            fontWeight: 600,
            fontSize: 'clamp(28px, 3.5vw + 0.5rem, 44px)',
            lineHeight: 1.15,
            letterSpacing: '-0.015em',
            margin: '0 0 20px 0',
            color: '#14264F',
            maxWidth: '780px',
            textWrap: 'balance'
          }}
        >
          Trusted by businesses. Driven by results.
        </h2>
        <p
          style={{
            margin: '0 0 clamp(32px, 5vw, 64px) 0',
            fontSize: 'clamp(16px, 2.5vw, 19px)',
            lineHeight: 1.6,
            color: '#33435A',
            maxWidth: '620px'
          }}
        >
          We value the businesses that trust TriCube Digital Solutions.
        </p>
      </div>

      <div
        className="marquee"
        role="region"
        aria-label="Client logos"
        style={{
          borderTop: '1px solid #D5DBE3',
          borderBottom: '1px solid #D5DBE3',
          padding: '44px 0',
          marginBottom: 'clamp(64px, 8vw, 112px)',
          background: '#FFFFFF'
        }}
      >
        <div className="mtrack">
          <div style={{ display: 'flex', flex: '0 0 auto' }}>
            {clientLogos.map((client) => (
              <LogoItem key={client.id} client={client} />
            ))}
          </div>
          <div aria-hidden="true" style={{ display: 'flex', flex: '0 0 auto' }}>
            {clientLogos.map((client) => (
              <LogoItem key={`dup-${client.id}`} client={client} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
