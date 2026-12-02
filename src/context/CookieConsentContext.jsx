import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

export const STORAGE_KEY = 'tricube_cookie_consent';
export const CONSENT_VERSION = '1';
export const EXPIRY_MS = 365 * 24 * 60 * 60 * 1000;

export const DEFAULT_CHOICES = Object.freeze({
  essential: true,
  analytics: false,
  marketing: false,
});

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function removeStoredConsent() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

export function validateConsentRecord(data, now = Date.now()) {
  if (!isPlainObject(data)) return null;
  if (data.version !== CONSENT_VERSION) return null;
  if (typeof data.timestamp !== 'number' || !Number.isFinite(data.timestamp)) return null;
  if (data.timestamp > now) return null;
  if (now - data.timestamp > EXPIRY_MS) return null;

  const { choices } = data;
  if (!isPlainObject(choices)) return null;
  if (choices.essential !== true) return null;
  if (typeof choices.analytics !== 'boolean' || typeof choices.marketing !== 'boolean') return null;

  return {
    essential: true,
    analytics: choices.analytics,
    marketing: choices.marketing,
  };
}

function loadConsent() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    const validated = validateConsentRecord(data);
    if (!validated) {
      removeStoredConsent();
      return null;
    }
    return validated;
  } catch {
    removeStoredConsent();
    return null;
  }
}

function persistConsent(choices) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: CONSENT_VERSION,
        timestamp: Date.now(),
        choices: {
          essential: true,
          analytics: Boolean(choices?.analytics),
          marketing: Boolean(choices?.marketing),
        },
      })
    );
  } catch {
    // Ignore storage write errors in private/restricted browsing modes
  }
}

const CookieConsentContext = createContext(null);

export function CookieConsentProvider({ children }) {
  const [choices, setChoices] = useState(null);
  const [bannerVisible, setBannerVisible] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [restoreBannerFocus, setRestoreBannerFocus] = useState(false);
  const openedFromBannerRef = useRef(false);

  useEffect(() => {
    const saved = loadConsent();
    if (saved) {
      setChoices(saved);
      setBannerVisible(false);
    } else {
      setBannerVisible(true);
    }
  }, []);

  const acceptAll = useCallback(() => {
    const c = { essential: true, analytics: true, marketing: true };
    setChoices(c);
    persistConsent(c);
    openedFromBannerRef.current = false;
    setRestoreBannerFocus(false);
    setBannerVisible(false);
    setSettingsOpen(false);
  }, []);

  const rejectOptional = useCallback(() => {
    const c = { ...DEFAULT_CHOICES };
    setChoices(c);
    persistConsent(c);
    openedFromBannerRef.current = false;
    setRestoreBannerFocus(false);
    setBannerVisible(false);
    setSettingsOpen(false);
  }, []);

  const saveCustomChoices = useCallback((custom) => {
    const c = {
      essential: true,
      analytics: Boolean(custom?.analytics),
      marketing: Boolean(custom?.marketing),
    };
    setChoices(c);
    persistConsent(c);
    openedFromBannerRef.current = false;
    setRestoreBannerFocus(false);
    setBannerVisible(false);
    setSettingsOpen(false);
  }, []);

  const openSettings = useCallback(() => {
    openedFromBannerRef.current = true;
    setRestoreBannerFocus(false);
    setSettingsOpen(true);
    setBannerVisible(false);
  }, []);

  const reopenSettings = useCallback(() => {
    openedFromBannerRef.current = false;
    setRestoreBannerFocus(false);
    setSettingsOpen(true);
  }, []);

  const closeSettings = useCallback(() => {
    setSettingsOpen(false);
    if (openedFromBannerRef.current) {
      openedFromBannerRef.current = false;
      setBannerVisible(true);
      setRestoreBannerFocus(true);
    }
  }, []);

  const acknowledgeBannerFocusRestored = useCallback(() => {
    setRestoreBannerFocus(false);
  }, []);

  return (
    <CookieConsentContext.Provider
      value={{
        choices,
        bannerVisible,
        settingsOpen,
        restoreBannerFocus,
        acceptAll,
        rejectOptional,
        saveCustomChoices,
        openSettings,
        reopenSettings,
        closeSettings,
        setSettingsOpen,
        acknowledgeBannerFocusRestored,
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent() {
  return useContext(CookieConsentContext);
}
