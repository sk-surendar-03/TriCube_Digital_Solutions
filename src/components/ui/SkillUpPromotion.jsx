import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import './SkillUpPromotion.css';

const LEGACY_SKILLUP_KEY = 'skillup_promo_dismissed';
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const DEFAULTS = {
  slug: 'skillup',
  isEnabled: true,
  scrollThreshold: 300,
  logoUrl: '/assets/clients/skillup.png',
  badgeText: 'Partner',
  heading: 'Upgrade Your Skills. Build Your Future.',
  description: 'Explore professional courses and learning opportunities with SkillUp.',
  ctaLabel: 'Explore SkillUp',
  ctaUrl: 'https://www.skillups.co.in/',
};

function getDismissKey(slug) {
  return slug === 'skillup' ? LEGACY_SKILLUP_KEY : `promo_dismissed_${slug}`;
}

function isDismissedInSession(slug) {
  try {
    return sessionStorage.getItem(getDismissKey(slug)) === '1';
  } catch {
    return false;
  }
}

function markDismissedInSession(slug) {
  try {
    sessionStorage.setItem(getDismissKey(slug), '1');
  } catch {}
}

function resolvePromoLogo(logoUrl) {
  if (!logoUrl || !logoUrl.trim()) return '';
  const val = logoUrl.trim();
  return val.startsWith('/uploads/') ? `${API_BASE}${val}` : val;
}

function trackEvent(slug, event) {
  fetch(`${API_BASE}/api/promotion/track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug, event }),
  }).catch(() => {});
}

export default function SkillUpPromotion() {
  const [promos, setPromos] = useState([DEFAULTS]);
  const [dismissedSlugs, setDismissedSlugs] = useState(() => new Set());
  const [maxScrollY, setMaxScrollY] = useState(() => (typeof window !== 'undefined' ? window.scrollY : 0));
  const [activeIndex, setActiveIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const impressionFiredRef = useRef(new Set());

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/promotion/public`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!active || !json?.ok) return;
        const list = Array.isArray(json.data) ? json.data : (json.data ? [json.data] : []);
        setPromos(list.map((p) => ({ ...DEFAULTS, ...p })));
      })
      .catch(() => {
        // Keep static DEFAULTS fallback when API is unavailable
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleScroll = () => {
      setMaxScrollY((prev) => Math.max(prev, window.scrollY));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const readyPromos = useMemo(() => {
    return promos.filter((p) => {
      if (!p?.isEnabled) return false;
      const slug = p.slug || 'skillup';
      if (dismissedSlugs.has(slug) || isDismissedInSession(slug)) return false;
      const threshold = Number(p.scrollThreshold) || 0;
      return maxScrollY >= threshold;
    });
  }, [promos, dismissedSlugs, maxScrollY]);

  useEffect(() => {
    if (readyPromos.length === 0) {
      setVisible(false);
      const t = setTimeout(() => setMounted(false), 450);
      return () => clearTimeout(t);
    }

    if (activeIndex >= readyPromos.length) {
      setActiveIndex(0);
    }

    setMounted(true);
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!prefersReducedMotion) {
      const raf = requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
      return () => cancelAnimationFrame(raf);
    }
    setVisible(true);
    return undefined;
  }, [readyPromos.length, activeIndex]);

  const currentPromo = readyPromos[activeIndex] || readyPromos[0] || null;

  useEffect(() => {
    if (!currentPromo || !mounted) return;
    const slug = currentPromo.slug || 'skillup';
    if (!impressionFiredRef.current.has(slug)) {
      impressionFiredRef.current.add(slug);
      trackEvent(slug, 'impression');
    }
  }, [currentPromo, mounted]);

  const dismiss = useCallback(() => {
    if (!currentPromo) return;
    const slug = currentPromo.slug || 'skillup';
    markDismissedInSession(slug);
    trackEvent(slug, 'dismissal');

    const remainingCount = readyPromos.length - 1;
    if (remainingCount <= 0) {
      setVisible(false);
      setTimeout(() => {
        setDismissedSlugs((prev) => new Set(prev).add(slug));
        setMounted(false);
      }, 450);
    } else {
      setDismissedSlugs((prev) => new Set(prev).add(slug));
      setActiveIndex((idx) => (idx >= remainingCount ? 0 : idx));
    }
  }, [currentPromo, readyPromos.length]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') dismiss();
  }, [dismiss]);

  const handleCtaClick = () => {
    if (!currentPromo) return;
    trackEvent(currentPromo.slug || 'skillup', 'click');
  };

  if (!mounted || !currentPromo) return null;

  const displayUrl = currentPromo.ctaUrl
    ? currentPromo.ctaUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
    : '';
  const logoSrc = resolvePromoLogo(currentPromo.logoUrl);

  return (
    <aside
      className={`skillup-promo${visible ? ' skillup-promo--visible' : ''}`}
      role="complementary"
      aria-label={`${currentPromo.heading || 'Promotional'} advertisement`}
      onKeyDown={handleKeyDown}
    >
      <div className="skillup-promo__strip" aria-hidden="true" />

      <button
        type="button"
        className="skillup-promo__close"
        onClick={dismiss}
        aria-label={`Close ${currentPromo.badgeText || ''} promotion`.trim()}
      >
        ×
      </button>

      <div className="skillup-promo__body">
        {(logoSrc || currentPromo.badgeText) && (
          <div className="skillup-promo__logo-row">
            {logoSrc && (
              <img src={logoSrc} alt={currentPromo.heading || 'Promotion logo'} className="skillup-promo__logo" />
            )}
            {currentPromo.badgeText && (
              <span className="skillup-promo__badge">{currentPromo.badgeText}</span>
            )}
          </div>
        )}

        <h3 className="skillup-promo__heading">{currentPromo.heading}</h3>
        {currentPromo.description && <p className="skillup-promo__desc">{currentPromo.description}</p>}

        <a
          href={currentPromo.ctaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="skillup-promo__cta"
          aria-label={`${currentPromo.ctaLabel} — opens in new tab`}
          onClick={handleCtaClick}
        >
          {currentPromo.ctaLabel}
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
            <path d="M2 11L11 2M11 2H5M11 2V8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </a>

        {displayUrl && <span className="skillup-promo__url" aria-hidden="true">{displayUrl}</span>}

        {readyPromos.length > 1 && (
          <div className="skillup-promo__pager" aria-label="Switch active promotions">
            <button
              type="button"
              className="skillup-promo__pager-btn"
              onClick={() => setActiveIndex((i) => (i - 1 + readyPromos.length) % readyPromos.length)}
              aria-label="Previous promotion"
            >
              ‹
            </button>
            <span className="skillup-promo__pager-count">
              {activeIndex + 1} / {readyPromos.length}
            </span>
            <button
              type="button"
              className="skillup-promo__pager-btn"
              onClick={() => setActiveIndex((i) => (i + 1) % readyPromos.length)}
              aria-label="Next promotion"
            >
              ›
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
