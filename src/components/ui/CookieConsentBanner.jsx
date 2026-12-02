import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useCookieConsent } from '../../context/CookieConsentContext';

const NAVY = '#14264F';
const TEAL = '#1F7A6E';
const TEAL_LIGHT = '#E8F5F3';

export default function CookieConsentBanner() {
  const {
    bannerVisible,
    restoreBannerFocus,
    acceptAll,
    rejectOptional,
    openSettings,
    acknowledgeBannerFocusRestored,
  } = useCookieConsent();

  const settingsBtnRef = useRef(null);

  // Restore focus to Cookie Settings trigger only when returning from cancelling the modal
  useEffect(() => {
    if (bannerVisible && restoreBannerFocus) {
      settingsBtnRef.current?.focus();
      acknowledgeBannerFocusRestored();
    }
  }, [bannerVisible, restoreBannerFocus, acknowledgeBannerFocusRestored]);

  if (!bannerVisible) return null;

  return (
    <div
      className="cookie-banner"
      role="dialog"
      aria-modal="false"
      aria-label="Cookie and privacy notice"
      aria-describedby="cookie-banner-desc"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        background: '#FFFFFF',
        borderTop: `3px solid ${TEAL}`,
        boxShadow: '0 -4px 32px rgba(20,38,79,0.14)',
        padding:
          'clamp(16px, 2.5vw, 24px) max(16px, env(safe-area-inset-left, 0px)) max(16px, env(safe-area-inset-bottom, 16px)) max(16px, env(safe-area-inset-right, 0px))',
        boxSizing: 'border-box',
      }}
    >
      <div className="cookie-banner__inner">
        {/* Text */}
        <div className="cookie-banner__copy">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke={TEAL}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              style={{ flexShrink: 0 }}
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <h2
              style={{
                margin: 0,
                fontFamily: "'Fraunces', Georgia, serif",
                fontSize: 'clamp(16px, 2.2vw, 19px)',
                fontWeight: 600,
                color: NAVY,
                lineHeight: 1.2,
              }}
            >
              We value your privacy
            </h2>
          </div>
          <p id="cookie-banner-desc" className="cookie-banner__desc">
            This site currently sets no browser cookies. We store your preference choice in your browser&apos;s local storage so this notice does not reappear on every visit.{' '}
            <Link
              to="/privacy-policy"
              className="cookie-focusable"
              style={{
                color: TEAL,
                fontWeight: 600,
                textDecoration: 'underline',
                textUnderlineOffset: '2px',
                whiteSpace: 'nowrap',
              }}
            >
              Privacy Policy
            </Link>
          </p>
        </div>

        {/* Buttons */}
        <div className="cookie-banner__actions">
          <button
            type="button"
            className="cookie-banner__btn cookie-focusable"
            onClick={rejectOptional}
            style={outlineButtonStyle}
            onMouseEnter={(e) => applyHover(e, true, 'reject')}
            onMouseLeave={(e) => applyHover(e, false, 'reject')}
          >
            Reject Optional
          </button>

          <button
            type="button"
            ref={settingsBtnRef}
            className="cookie-banner__btn cookie-focusable"
            onClick={openSettings}
            style={settingsButtonStyle}
            onMouseEnter={(e) => applyHover(e, true, 'settings')}
            onMouseLeave={(e) => applyHover(e, false, 'settings')}
          >
            Cookie Settings
          </button>

          <button
            type="button"
            className="cookie-banner__btn cookie-banner__btn--primary cookie-focusable"
            onClick={acceptAll}
            style={acceptButtonStyle}
            onMouseEnter={(e) => applyHover(e, true, 'accept')}
            onMouseLeave={(e) => applyHover(e, false, 'accept')}
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}

const baseBtn = {
  padding: '10px 18px',
  fontSize: '14px',
  fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
  fontWeight: 600,
  borderRadius: '6px',
  cursor: 'pointer',
  transition: 'background 0.15s ease, color 0.15s ease, border-color 0.15s ease',
  whiteSpace: 'nowrap',
  boxSizing: 'border-box',
};

const outlineButtonStyle = {
  ...baseBtn,
  background: 'transparent',
  color: NAVY,
  border: '1.5px solid #CBD5E0',
};

const settingsButtonStyle = {
  ...baseBtn,
  background: 'transparent',
  color: TEAL,
  border: `1.5px solid ${TEAL}`,
};

const acceptButtonStyle = {
  ...baseBtn,
  background: TEAL,
  color: '#FFFFFF',
  border: `1.5px solid ${TEAL}`,
};

function applyHover(e, isEnter, variant) {
  const el = e.currentTarget;
  if (variant === 'reject') {
    el.style.background = isEnter ? '#F7FAFC' : 'transparent';
    el.style.borderColor = isEnter ? NAVY : '#CBD5E0';
  } else if (variant === 'settings') {
    el.style.background = isEnter ? TEAL_LIGHT : 'transparent';
  } else if (variant === 'accept') {
    el.style.background = isEnter ? '#165E55' : TEAL;
    el.style.borderColor = isEnter ? '#165E55' : TEAL;
  }
}
