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

const ROUTE_META = {
  '/': {
    description: 'Software development and IT training company in Salem, Tamil Nadu. Custom software, web applications, enterprise solutions, cloud, AI, and professional technology courses.',
    canonical: 'https://tricubedigitalsolutions.com/',
  },
  '/about': {
    description: 'Learn about TriCube Digital Solutions — a Salem-based technology company offering software development services and IT training programmes across Tamil Nadu.',
    canonical: 'https://tricubedigitalsolutions.com/about',
  },
  '/contact': {
    description: 'Contact TriCube Digital Solutions in Salem, Tamil Nadu. Submit an enquiry for software development, web application development, IT training, or corporate technology training.',
    canonical: 'https://tricubedigitalsolutions.com/contact',
  },
  '/privacy-policy': {
    description: 'Privacy Policy for TriCube Digital Solutions. Read how we collect, use and protect your personal data.',
    canonical: 'https://tricubedigitalsolutions.com/privacy-policy',
  },
};

export default function App() {
  const location = useLocation();

  useEffect(() => {
    const title = ROUTE_TITLES[location.pathname] || 'TriCube Digital Solutions | Software Development & IT Training';
    document.title = title;
  }, [location.pathname]);

  useEffect(() => {
    const meta = ROUTE_META[location.pathname];
    if (!meta) return;

    // Update or create <meta name="description"> — never duplicates
    let descEl = document.querySelector('meta[name="description"]');
    if (!descEl) {
      descEl = document.createElement('meta');
      descEl.setAttribute('name', 'description');
      document.head.appendChild(descEl);
    }
    descEl.setAttribute('content', meta.description);

    // Update or create <link rel="canonical"> — never duplicates
    let canonEl = document.querySelector('link[rel="canonical"]');
    if (!canonEl) {
      canonEl = document.createElement('link');
      canonEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonEl);
    }
    canonEl.setAttribute('href', meta.canonical);
  }, [location.pathname]);

  useEffect(() => {
    const ORG_ID = 'https://tricubedigitalsolutions.com/#organization';

    const orgSchema = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': ORG_ID,
      name: 'TriCube Digital Solutions',
      url: 'https://tricubedigitalsolutions.com',
      logo: 'https://tricubedigitalsolutions.com/assets/logo.png',
      email: 'contact@tricubedigitalsolutions.com',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Salem',
        addressRegion: 'Tamil Nadu',
        addressCountry: 'IN',
      },
    };

    const siteSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': 'https://tricubedigitalsolutions.com/#website',
      name: 'TriCube Digital Solutions',
      url: 'https://tricubedigitalsolutions.com',
      publisher: { '@id': ORG_ID },
    };

    const isPublicRoute = !location.pathname.startsWith('/admin');

    // Organisation block — all public routes
    let orgEl = document.querySelector('script[data-schema="organization"]');
    if (isPublicRoute) {
      if (!orgEl) {
        orgEl = document.createElement('script');
        orgEl.setAttribute('type', 'application/ld+json');
        orgEl.setAttribute('data-schema', 'organization');
        document.head.appendChild(orgEl);
      }
      orgEl.textContent = JSON.stringify(orgSchema);
    } else if (orgEl) {
      orgEl.remove();
    }

    // WebSite block — homepage only
    let siteEl = document.querySelector('script[data-schema="website"]');
    if (isPublicRoute && location.pathname === '/') {
      if (!siteEl) {
        siteEl = document.createElement('script');
        siteEl.setAttribute('type', 'application/ld+json');
        siteEl.setAttribute('data-schema', 'website');
        document.head.appendChild(siteEl);
      }
      siteEl.textContent = JSON.stringify(siteSchema);
    } else if (siteEl) {
      siteEl.remove();
    }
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
