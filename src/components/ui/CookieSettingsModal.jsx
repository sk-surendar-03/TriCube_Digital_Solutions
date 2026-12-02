import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useCookieConsent } from '../../context/CookieConsentContext';

const NAVY = '#14264F';
const TEAL = '#1F7A6E';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function CookieSettingsModal() {
  const {
    choices,
    settingsOpen,
    closeSettings,
    setSettingsOpen,
    acceptAll,
    rejectOptional,
    saveCustomChoices,
  } = useCookieConsent();

  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const modalRef = useRef(null);
  const closeRef = useRef(null);
  const firstFocusRef = useRef(null);
  const triggerRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (settingsOpen && !wasOpenRef.current) {
      triggerRef.current = document.activeElement;
      setAnalytics(choices?.analytics ?? false);
      setMarketing(choices?.marketing ?? false);
      requestAnimationFrame(() => {
        firstFocusRef.current?.focus();
      });
    }
    wasOpenRef.current = settingsOpen;
  }, [settingsOpen, choices]);

  // Lock background scroll while modal is open
  useEffect(() => {
    if (!settingsOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [settingsOpen]);

  const closeModal = useCallback(() => {
    const returnTarget = triggerRef.current;
    closeSettings();
    requestAnimationFrame(() => {
      if (returnTarget && document.contains(returnTarget) && typeof returnTarget.focus === 'function') {
        returnTarget.focus();
      }
    });
  }, [closeSettings]);

  // Escape & strict Tab / Shift+Tab focus trap across the modal
  useEffect(() => {
    if (!settingsOpen) return undefined;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }

      if (e.key !== 'Tab') return;
      const modal = modalRef.current;
      if (!modal) return;

      const focusable = Array.from(modal.querySelectorAll(FOCUSABLE_SELECTOR));
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (e.shiftKey) {
        if (active === first || active === firstFocusRef.current || !modal.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !modal.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [settingsOpen, closeModal]);

  if (!settingsOpen) return null;

  const handleSave = () => saveCustomChoices({ analytics, marketing });

  return (
    <>
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={closeModal}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(20,38,79,0.45)',
          zIndex: 10000,
          backdropFilter: 'blur(2px)',
        }}
      />

      {/* Modal */}
      <div
        ref={modalRef}
        id="cookie-settings-modal"
        className="cookie-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-settings-title"
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 10001,
          background: '#FFFFFF',
          borderRadius: '12px',
          boxShadow: '0 20px 60px rgba(20,38,79,0.22)',
          width: 'min(560px, calc(100vw - 24px))',
          maxHeight: 'calc(100dvh - 32px)',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
        }}
      >
        {/* Header */}
        <div className="cookie-modal__header">
          <div style={{ minWidth: 0 }}>
            <h2
              id="cookie-settings-title"
              ref={firstFocusRef}
              tabIndex={-1}
              style={{
                margin: '0 0 6px',
                fontFamily: "'Fraunces', Georgia, serif",
                fontSize: 'clamp(19px, 3vw, 22px)',
                fontWeight: 600,
                color: NAVY,
                outline: 'none',
              }}
            >
              Cookie Settings
            </h2>
            <p style={{ margin: '0 0 8px', fontSize: '14px', color: '#4A5568', lineHeight: 1.55 }}>
              Manage your privacy preferences. Essential browser local storage cannot be disabled because it records your choices. No browser cookies or tracking scripts are currently active.
            </p>
            <Link
              to="/privacy-policy"
              className="cookie-focusable"
              onClick={() => setSettingsOpen(false)}
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: TEAL,
                textDecoration: 'underline',
                textUnderlineOffset: '2px',
              }}
            >
              Read our Privacy Policy
            </Link>
          </div>
          <button
            type="button"
            ref={closeRef}
            className="cookie-focusable"
            onClick={closeModal}
            aria-label="Close cookie settings"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#4A5568',
              fontSize: '22px',
              lineHeight: 1,
              padding: '6px',
              minWidth: '34px',
              minHeight: '34px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              borderRadius: '4px',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = NAVY)}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#4A5568')}
          >
            ×
          </button>
        </div>

        {/* Categories */}
        <div className="cookie-modal__body">
          <CategoryRow
            label="Essential (Local Storage)"
            description="This site currently sets no browser cookies. We store your privacy preference in browser local storage so this notice does not reappear on every visit. This cannot be disabled as it records your choices."
            enabled={true}
            locked={true}
          />
          <CategoryRow
            label="Analytics Preferences"
            description="Reserved for website usage analytics. No analytics service is currently active — this preference will apply only if an analytics service is introduced in the future."
            enabled={analytics}
            onChange={setAnalytics}
          />
          <CategoryRow
            label="Marketing Preferences"
            description="Reserved for campaign measurement or relevant outreach. No marketing service is currently active — this preference will apply only if one is introduced in the future."
            enabled={marketing}
            onChange={setMarketing}
          />
        </div>

        {/* Footer buttons */}
        <div className="cookie-modal__footer">
          <button
            type="button"
            className="cookie-modal__btn cookie-focusable"
            onClick={rejectOptional}
            style={{
              ...baseBtn,
              background: 'transparent',
              color: '#4A5568',
              border: '1.5px solid #CBD5E0',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = NAVY;
              e.currentTarget.style.color = NAVY;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#CBD5E0';
              e.currentTarget.style.color = '#4A5568';
            }}
          >
            Reject Optional
          </button>

          <button
            type="button"
            className="cookie-modal__btn cookie-focusable"
            onClick={handleSave}
            style={{
              ...baseBtn,
              background: 'transparent',
              color: TEAL,
              border: `1.5px solid ${TEAL}`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#E8F5F3';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            Save Preferences
          </button>

          <button
            type="button"
            className="cookie-modal__btn cookie-modal__btn--primary cookie-focusable"
            onClick={acceptAll}
            style={{
              ...baseBtn,
              background: TEAL,
              color: '#FFFFFF',
              border: `1.5px solid ${TEAL}`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#165E55';
              e.currentTarget.style.borderColor = '#165E55';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = TEAL;
              e.currentTarget.style.borderColor = TEAL;
            }}
          >
            Accept All
          </button>
        </div>
      </div>
    </>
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

function Toggle({ enabled, onChange, id, locked }) {
  const TEAL_HEX = '#1F7A6E';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      id={id}
      onClick={() => !locked && onChange(!enabled)}
      disabled={locked}
      style={{
        position: 'relative',
        width: '44px',
        height: '24px',
        borderRadius: '12px',
        background: enabled ? TEAL_HEX : '#CBD5E0',
        border: 'none',
        cursor: locked ? 'not-allowed' : 'pointer',
        padding: 0,
        flexShrink: 0,
        transition: 'background 0.2s ease',
        outline: 'none',
      }}
      onFocus={(e) => !locked && (e.currentTarget.style.boxShadow = '0 0 0 3px rgba(31,122,110,0.35)')}
      onBlur={(e) => (e.currentTarget.style.boxShadow = 'none')}
    >
      <span
        style={{
          position: 'absolute',
          top: '3px',
          left: enabled ? '23px' : '3px',
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          background: '#FFFFFF',
          transition: 'left 0.2s ease',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
        }}
      />
      <span className="sr-only">{enabled ? 'Enabled' : 'Disabled'}</span>
    </button>
  );
}

function CategoryRow({ label, description, enabled, onChange, locked }) {
  const id = `cookie-toggle-${label.replace(/[^a-z0-9]+/gi, '-').toLowerCase().replace(/^-|-$/g, '')}`;
  return (
    <div
      style={{
        background: '#F7FAFC',
        borderRadius: '8px',
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <label
          htmlFor={id}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '8px',
            fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
            fontSize: '15px',
            fontWeight: 600,
            color: '#1A202C',
            marginBottom: '4px',
            cursor: locked ? 'default' : 'pointer',
          }}
        >
          <span>{label}</span>
          {locked && (
            <span
              style={{
                display: 'inline-block',
                whiteSpace: 'nowrap',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.08em',
                color: '#4A5568',
                background: '#E2E8F0',
                padding: '2px 8px',
                borderRadius: '20px',
                lineHeight: 1.4,
              }}
            >
              ALWAYS ON
            </span>
          )}
        </label>
        <p style={{ margin: 0, fontSize: '13px', color: '#4A5568', lineHeight: 1.55 }}>
          {description}
        </p>
      </div>
      <Toggle enabled={enabled} onChange={onChange} id={id} locked={locked} />
    </div>
  );
}
