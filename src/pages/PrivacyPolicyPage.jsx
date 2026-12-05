import React from 'react';
import { Link } from 'react-router-dom';
import { useCookieConsent } from '../context/CookieConsentContext';

const NAVY = '#14264F';
const TEAL = '#1F7A6E';

const LAST_UPDATED = '2 December 2026';

export default function PrivacyPolicyPage() {
  const { reopenSettings } = useCookieConsent();

  return (
    <main className="page-cards-main">
      {/* Hero card — matches About/Contact hero pattern with absolute navbar */}
      <section
        style={{
          position: 'relative',
          background: NAVY,
          color: '#FFFFFF',
          borderRadius: '1.5rem',
          overflow: 'hidden',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Spacer for absolute navbar height */}
        <div style={{ height: '80px', flexShrink: 0 }} aria-hidden="true" />

        {/* Content */}
        <div style={{
          maxWidth: '1240px',
          margin: '0 auto',
          width: '100%',
          padding: 'clamp(40px, 6vw, 72px) clamp(20px, 3vw, 40px) clamp(48px, 7vw, 80px)',
          boxSizing: 'border-box',
          textAlign: 'center'
        }}>
          {/* Badge */}
          <div style={{
            fontSize: 'clamp(11px, 1.3vw, 13px)',
            fontWeight: 600,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.65)',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#8FD8CB', display: 'inline-block', flexShrink: 0 }} />
            Privacy Policy
          </div>

          <h1
            style={{
              fontFamily: "'Fraunces', Georgia, serif",
              fontWeight: 600,
              fontSize: 'clamp(32px, 5vw, 54px)',
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              margin: '0 auto 20px',
              color: '#FFFFFF'
            }}
          >
            Privacy Policy
          </h1>

          <p style={{
            fontSize: 'clamp(15px, 2vw, 18px)',
            lineHeight: 1.6,
            color: 'rgba(255,255,255,0.65)',
            margin: '0 auto 28px',
            maxWidth: '640px'
          }}>
            How TriCube Digital Solutions collects, uses and protects your personal information.
          </p>

          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.45)', margin: 0 }}>
            TriCube Digital Solutions &mdash; Last updated {LAST_UPDATED}
          </p>
        </div>
      </section>

      {/* Content card */}
      <section
        style={{
          background: '#FFFFFF',
          borderRadius: '1.5rem',
          marginTop: '12px',
          boxSizing: 'border-box'
        }}
      >
        <div
          style={{
            maxWidth: '860px',
            margin: '0 auto',
            padding: 'clamp(48px, 7vw, 80px) clamp(20px, 4vw, 40px) clamp(56px, 8vw, 96px)',
            boxSizing: 'border-box'
          }}
        >
          {/* Back link */}
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '40px',
              fontSize: '13px',
              color: TEAL,
              textDecoration: 'none',
              fontWeight: 600,
              letterSpacing: '0.04em'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = NAVY)}
            onMouseLeave={(e) => (e.currentTarget.style.color = TEAL)}
          >
            ← Back to home
          </Link>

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
                display: 'inline-flex',
                alignItems: 'center',
                alignSelf: 'flex-start',
                marginTop: '4px',
                padding: '12px 24px',
                background: 'transparent',
                border: `1.5px solid ${TEAL}`,
                borderRadius: '100px',
                color: TEAL,
                fontSize: '14px',
                fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'background 0.15s ease'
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
                background: '#F3F5F9',
                borderRadius: '1rem',
                padding: '24px 28px',
                marginTop: '8px',
                fontSize: 'clamp(14px, 2vw, 16px)',
                lineHeight: 1.8,
                border: '1px solid #D5DBE3'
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
      </section>
    </main>
  );
}

function Section({ title, children }) {
  return (
    <section
      style={{
        borderTop: '1px solid #D5DBE3',
        paddingTop: '32px',
        marginTop: '32px'
      }}
    >
      <h2
        style={{
          fontFamily: "'Fraunces', Georgia, serif",
          fontSize: 'clamp(20px, 3vw, 26px)',
          fontWeight: 600,
          color: NAVY,
          margin: '0 0 20px',
          lineHeight: 1.2
        }}
      >
        {title}
      </h2>
      <div
        style={{
          fontSize: 'clamp(15px, 2vw, 17px)',
          lineHeight: 1.75,
          color: '#33435A',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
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
        fontSize: 'clamp(14px, 1.8vw, 16px)',
        fontWeight: 700,
        color: NAVY,
        margin: '8px 0 0',
        letterSpacing: '0.01em'
      }}
    >
      {children}
    </h3>
  );
}
