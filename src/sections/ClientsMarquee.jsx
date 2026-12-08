import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const FALLBACK_LOGOS = [
  {
    id: 'hawklyn-tech',
    name: 'Hawklyn Tech',
    logoUrl: '/assets/clients/hawklyn-tech-transparent.png',
    websiteUrl: 'https://www.hawklyntech.in/',
    altText: 'Hawklyn Tech',
  },
  {
    id: 'skillup',
    name: 'SkillUp',
    logoUrl: '/assets/clients/skillup.png',
    websiteUrl: 'https://www.skillups.co.in/',
    altText: 'SkillUp',
  },
  {
    id: 'jas-3d-printing',
    name: 'JAS 3D Printing',
    logoUrl: '/assets/clients/jas-3d-printing.png',
    websiteUrl: 'https://jasvel3dmakers.co.in/',
    altText: 'JAS 3D Printing',
  },
];

function resolveLogoUrl(url) {
  if (!url) return '';
  if (url.startsWith('/uploads/')) return `${API_BASE}${url}`;
  return url;
}

const LogoItem = ({ client }) => (
  <div
    style={{
      flex: '0 0 auto',
      width: '220px',
      marginRight: '72px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <a
      href={client.websiteUrl || undefined}
      target={client.websiteUrl ? '_blank' : undefined}
      rel={client.websiteUrl ? 'noopener noreferrer' : undefined}
      aria-label={`${client.altText || client.name}${client.websiteUrl ? ' (opens in new tab)' : ''}`}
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
        cursor: client.websiteUrl ? 'pointer' : 'default',
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
      }}
      onMouseEnter={(e) => {
        if (!client.websiteUrl) return;
        e.currentTarget.style.borderColor = '#1B6F64';
        e.currentTarget.style.boxShadow = '0 4px 14px rgba(27,111,100,0.12)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#D5DBE3';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <img
        src={resolveLogoUrl(client.logoUrl)}
        alt={client.altText || client.name}
        style={{
          maxHeight: '56px',
          maxWidth: '160px',
          width: 'auto',
          height: 'auto',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </a>
  </div>
);

export default function ClientsMarquee() {
  const [logos, setLogos] = useState(FALLBACK_LOGOS);

  useEffect(() => {
    fetch(`${API_BASE}/api/clients/public`)
      .then((r) => r.json())
      .then((json) => {
        if (json.ok && Array.isArray(json.data) && json.data.length > 0) {
          setLogos(json.data);
        }
      })
      .catch(() => {});
  }, []);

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
          textAlign: 'left',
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
            textWrap: 'balance',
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
            maxWidth: '620px',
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
          background: '#FFFFFF',
        }}
      >
        <div className="mtrack">
          <div style={{ display: 'flex', flex: '0 0 auto' }}>
            {logos.map((c) => <LogoItem key={c.id || c.name} client={c} />)}
          </div>
          <div aria-hidden="true" style={{ display: 'flex', flex: '0 0 auto' }}>
            {logos.map((c) => <LogoItem key={`dup2-${c.id || c.name}`} client={c} />)}
          </div>
          <div aria-hidden="true" style={{ display: 'flex', flex: '0 0 auto' }}>
            {logos.map((c) => <LogoItem key={`dup3-${c.id || c.name}`} client={c} />)}
          </div>
          <div aria-hidden="true" style={{ display: 'flex', flex: '0 0 auto' }}>
            {logos.map((c) => <LogoItem key={`dup4-${c.id || c.name}`} client={c} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
