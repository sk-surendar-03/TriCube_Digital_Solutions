import React from 'react';
import { Link } from 'react-router-dom';
import { useCookieConsent } from '../context/CookieConsentContext';

const NAVY = '#14264F';
const TEAL = '#1F7A6E';

const LAST_UPDATED = '2 December 2026';

export default function PrivacyPolicyPage() {
  const { reopenSettings } = useCookieConsent();

  return (
    <main style={{ background: '#FFFFFF', minHeight: '100vh' }}>
      {/* Header band */}
      <div style={{ background: NAVY, padding: 'clamp(56px, 8vw, 80px) max(20px, 4vw) clamp(40px, 6vw, 56px)' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <Link
            to="/"
            style={{
              display: 'inline-block',
              marginBottom: '28px',
              fontSize: '13px',
              color: '#8FD8CB',
              textDecoration: 'none',
              letterSpacing: '0.04em',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#8FD8CB')}
          >
            ← Back to home
          </Link>
          <h1
            style={{
              margin: '0 0 12px',
              fontFamily: "'Fraunces', Georgia, serif",
              fontSize: 'clamp(28px, 5vw, 42px)',
              fontWeight: 600,
              color: '#FFFFFF',
              lineHeight: 1.15,
            }}
          >
            Privacy Policy
          </h1>
          <p style={{ margin: 0, fontSize: '15px', color: '#C9D2DE', lineHeight: 1.6 }}>
            TriCube Digital Solutions &mdash; Last updated {LAST_UPDATED}
          </p>
        </div>
      </div>

      {/* Content */}
      <div
        style={{
          maxWidth: '800px',
          margin: '0 auto',
          padding: 'clamp(40px, 6vw, 64px) max(20px, 4vw) clamp(56px, 8vw, 80px)',
        }}
      >
        <Section title="1. Who We Are">
          <p>
            This website is operated by <strong>TriCube Digital Solutions</strong>, based in Salem, Tamil Nadu, India. We provide software development, technology consulting and IT training services.
          </p>
          <p>
            For any privacy-related enquiry, please contact us at:{' '}
            <a
              href="mailto:contact@tricubedigitalsolutions.com"
              style={{ color: TEAL, textDecoration: 'underline', wordBreak: 'break-word' }}
            >
              contact@tricubedigitalsolutions.com
            </a>
          </p>
        </Section>

        <Section title="2. What Data We Collect">
          <Subheading>Contact form and email enquiries</Subheading>
          <p>
            When you use the contact form on this website, your details (such as your full name, email address, phone number, optional organization, enquiry type, subject and message) are validated locally in your browser. The website does <strong>not</strong> transmit or store form submissions in a website backend server or database.
          </p>
          <p>
            Instead, submitting the form prepares a prefilled message in your default email application addressed to{' '}
            <a href="mailto:contact@tricubedigitalsolutions.com" style={{ color: TEAL, textDecoration: 'underline' }}>
              contact@tricubedigitalsolutions.com
            </a>{' '}
            (or lets you copy the formatted enquiry details to your clipboard). Your information is sent to us only if you choose to send that email from your email client, and we use it solely to respond to your enquiry. We do not sell or share your details for marketing purposes.
          </p>

          <Subheading>Technical connection data</Subheading>
          <p>
            When you visit this website, your browser automatically transmits standard technical request information such as your IP address, browser type, operating system and requested URLs. This data is processed by our static website hosting infrastructure strictly as part of normal web delivery and security operations.
          </p>
        </Section>

        <Section title="3. Browser Cookies and Local Storage">
          <Subheading>Browser cookies</Subheading>
          <p>
            <strong>This website currently sets no browser HTTP cookies of its own.</strong> We do not set session cookies, tracking cookies, analytics cookies or advertising cookies.
          </p>

          <Subheading>Browser local storage (distinct from cookies)</Subheading>
          <p>
            Unlike HTTP cookies—which are sent to web servers with page requests—we use your browser&apos;s <code>localStorage</code> solely to save a single preference record under the key <code>tricube_cookie_consent</code> so the privacy notice does not reappear on every visit.
          </p>
          <p>
            This record stores only the preference schema version, the timestamp when your choices were saved, and boolean preference flags (<code>essential: true</code>, plus your <code>analytics</code> and <code>marketing</code> choices, both defaulting to disabled unless enabled by you). It contains <strong>no personal information</strong>, expires after <strong>365 days</strong>, and can be cleared at any time through your browser settings.
          </p>
          <p>
            You can review or change your preferences at any time:
          </p>
          <button
            type="button"
            onClick={reopenSettings}
            style={{
              display: 'inline-block',
              alignSelf: 'flex-start',
              marginTop: '4px',
              padding: '10px 20px',
              background: 'transparent',
              border: `1.5px solid ${TEAL}`,
              borderRadius: '6px',
              color: TEAL,
              fontSize: '14px',
              fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
              fontWeight: 600,
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#E8F5F3')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            Open Cookie Settings
          </button>

          <Subheading>Third-party resources</Subheading>
          <p>
            This website loads typography assets from <strong>Google Fonts</strong> (fonts.googleapis.com / fonts.gstatic.com). When your browser fetches these font files, Google receives your IP address and browser user-agent as part of a standard HTTPS request, governed by Google&apos;s privacy policy (<span style={{ color: TEAL }}>policies.google.com/privacy</span>).
          </p>
        </Section>

        <Section title="4. Analytics and Marketing">
          <p>
            <strong>This website does not currently load analytics scripts, advertising pixels or third-party behavioural tracking services.</strong>
          </p>
          <p>
            If optional analytics or marketing services are introduced in the future, this policy will be updated and any optional scripts will load only after you grant explicit consent via the Cookie Settings interface.
          </p>
        </Section>

        <Section title="5. How We Use Your Information">
          <ul style={{ paddingLeft: '20px', lineHeight: 1.9, margin: '4px 0' }}>
            <li>To review and reply to enquiries that you choose to email to us from the contact workflow.</li>
            <li>To remember your privacy preferences in browser local storage so we do not prompt you on every visit.</li>
            <li>To deliver website pages and maintain operational security.</li>
          </ul>
          <p>We do not use your information for automated decision-making or profiling.</p>
        </Section>

        <Section title="6. Data Sharing">
          <p>
            We do not sell personal data. Information may be processed only in the following limited circumstances:
          </p>
          <ul style={{ paddingLeft: '20px', lineHeight: 1.9, margin: '4px 0' }}>
            <li>By infrastructure providers supporting static hosting and email delivery strictly for operating this website and responding to your emails.</li>
            <li>When required to comply with applicable law or valid legal process.</li>
          </ul>
        </Section>

        <Section title="7. Your Rights and Choices">
          <p>
            You may contact us at any time regarding personal details you have sent to us by email, including requests to:
          </p>
          <ul style={{ paddingLeft: '20px', lineHeight: 1.9, margin: '4px 0' }}>
            <li>Access or receive a copy of email enquiry details we hold.</li>
            <li>Correct inaccurate contact information.</li>
            <li>Request deletion of your email enquiry correspondence, subject to legal obligations.</li>
            <li>Withdraw or adjust optional analytics and marketing preferences at any time via Cookie Settings or by clearing browser local storage.</li>
          </ul>
          <p>
            To submit a privacy request, please email{' '}
            <a href="mailto:contact@tricubedigitalsolutions.com" style={{ color: TEAL, textDecoration: 'underline' }}>
              contact@tricubedigitalsolutions.com
            </a>.
          </p>
        </Section>

        <Section title="8. Data Retention">
          <p>
            Your privacy preferences stored in browser <code>localStorage</code> expire automatically after <strong>365 days</strong> or immediately when you clear your browser site data.
          </p>
          <p>
            Because the contact form prepares an email client draft without storing submissions on a website database, only email messages that you send directly to us are held in our email correspondence and kept only as long as reasonably necessary to address your enquiry and follow-up business communications.
          </p>
        </Section>

        <Section title="9. Children">
          <p>
            This website is intended for business clients, professionals and learners, and is not directed at children under the age of 16. We do not knowingly collect personal data from children.
          </p>
        </Section>

        <Section title="10. Changes to This Policy">
          <p>
            We may update this Privacy Policy from time to time to reflect operational or legal updates. When material changes are made, we will update the date at the top of this page and, where applicable, request renewed consent through the Cookie Settings interface.
          </p>
        </Section>

        <Section title="11. Contact">
          <p>
            If you have any questions about this Privacy Policy or how we handle your data, please contact us:
          </p>
          <div
            style={{
              background: '#F7FAFC',
              borderRadius: '8px',
              padding: '20px 24px',
              marginTop: '8px',
              fontSize: '15px',
              lineHeight: 1.8,
            }}
          >
            <strong>TriCube Digital Solutions</strong>
            <br />
            Salem, Tamil Nadu, India
            <br />
            <a href="mailto:contact@tricubedigitalsolutions.com" style={{ color: TEAL, textDecoration: 'underline' }}>
              contact@tricubedigitalsolutions.com
            </a>
          </div>
        </Section>
      </div>
    </main>
  );
}

function Section({ title, children }) {
  return (
    <section style={{ marginBottom: '40px' }}>
      <h2
        style={{
          fontFamily: "'Fraunces', Georgia, serif",
          fontSize: 'clamp(18px, 2.5vw, 22px)',
          fontWeight: 600,
          color: NAVY,
          margin: '0 0 16px',
          paddingBottom: '10px',
          borderBottom: '1px solid #E2E8F0',
        }}
      >
        {title}
      </h2>
      <div
        style={{
          fontSize: '15px',
          lineHeight: 1.75,
          color: '#2D3748',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        {children}
      </div>
    </section>
  );
}

function Subheading({ children }) {
  return (
    <h3
      style={{
        fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
        fontSize: '15px',
        fontWeight: 700,
        color: NAVY,
        margin: '8px 0 0',
        letterSpacing: '0.01em',
      }}
    >
      {children}
    </h3>
  );
}
