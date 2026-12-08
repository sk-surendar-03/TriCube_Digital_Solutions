import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ScrollToTop from './components/common/ScrollToTop';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import NotFoundPage from './pages/NotFoundPage';
import { CookieConsentProvider } from './context/CookieConsentContext';
import { SocialLinksProvider } from './context/SocialLinksContext';
import CookieConsentBanner from './components/ui/CookieConsentBanner';
import CookieSettingsModal from './components/ui/CookieSettingsModal';
import AdminApp from './admin/AdminApp';

const ROUTE_TITLES = {
  '/': 'TriCube Digital Solutions | Software Development & IT Training',
  '/about': 'About Us | TriCube Digital Solutions',
  '/contact': 'Contact Us | TriCube Digital Solutions',
  '/privacy-policy': 'Privacy Policy | TriCube Digital Solutions',
};

export default function App() {
  const location = useLocation();

  useEffect(() => {
    const title = ROUTE_TITLES[location.pathname] || 'TriCube Digital Solutions | Software Development & IT Training';
    document.title = title;
  }, [location.pathname]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      document.documentElement.classList.remove('aos-ready');
      return undefined;
    }

    try {
      document.documentElement.classList.add('aos-ready');
      AOS.init({
        duration: 650,
        easing: 'ease-out-cubic',
        once: true,
        offset: 40,
        disable: () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
      });
    } catch {
      document.documentElement.classList.remove('aos-ready');
    }

    document.fonts?.ready
      ?.then(() => {
        try {
          AOS.refresh();
        } catch {
          // Ignore refresh error if AOS is unavailable
        }
      })
      .catch(() => {});

    return () => {
      document.documentElement.classList.remove('aos-ready');
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const raf = requestAnimationFrame(() => {
      try {
        AOS.refreshHard();
      } catch {
        document.documentElement.classList.remove('aos-ready');
      }
    });

    return () => cancelAnimationFrame(raf);
  }, [location.pathname]);

  // Admin routes bypass public site layout entirely
  if (location.pathname.startsWith('/admin')) {
    return <AdminApp />;
  }

  return (
    <CookieConsentProvider>
      <SocialLinksProvider>
        <div style={{ width: '100%', background: '#FFFFFF' }}>
          <ScrollToTop />
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <Footer />
          <CookieConsentBanner />
          <CookieSettingsModal />
        </div>
      </SocialLinksProvider>
    </CookieConsentProvider>
  );
}
