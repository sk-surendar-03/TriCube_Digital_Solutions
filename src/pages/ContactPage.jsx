import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSocialLinks, SocialPlatformIcon } from '../context/SocialLinksContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ENQUIRY_CATEGORIES = [
  'Software Development',
  'Web Application Development',
  'Enterprise Solutions',
  'IT Training',
  'Corporate Training',
  'Internship / Career Enquiry',
  'General Enquiry'
];

export default function ContactPage() {
  const { social, socialItems } = useSocialLinks();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    organization: '',
    enquiryType: '',
    subject: '',
    message: '',
    consent: false
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submittedState, setSubmittedState] = useState(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiSuccess, setApiSuccess] = useState(false);

  // Validation function
  const validateField = (name, value) => {
    switch (name) {
      case 'fullName':
        if (!value || !value.trim()) return 'Full Name is required.';
        if (value.trim().length < 2) return 'Full Name must be at least 2 characters.';
        return '';

      case 'email':
        if (!value || !value.trim()) return 'Email Address is required.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
          return 'Please enter a valid email address (e.g. name@example.com).';
        }
        return '';

      case 'phone': {
        if (!value || !value.trim()) return 'Phone Number is required.';
        const digitsOnly = value.replace(/\D/g, '');
        if (digitsOnly.length < 7 || digitsOnly.length > 15) {
          return 'Please enter a valid phone number (7 to 15 digits).';
        }
        return '';
      }

      case 'enquiryType':
        if (!value || !value.trim()) return 'Please select an enquiry type.';
        if (!ENQUIRY_CATEGORIES.includes(value)) return 'Please select a valid enquiry type.';
        return '';

      case 'subject':
        if (!value || !value.trim()) return 'Subject is required.';
        if (value.trim().length < 3) return 'Subject must be at least 3 characters.';
        return '';

      case 'message':
        if (!value || !value.trim()) return 'Message is required.';
        if (value.trim().length < 10) return 'Message must be at least 10 characters.';
        return '';

      case 'consent':
        if (!value) return 'You must consent to proceed with this enquiry.';
        return '';

      default:
        return '';
    }
  };

  const validateAll = () => {
    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      const err = validateField(key, formData[key]);
      if (err) newErrors[key] = err;
    });
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;

    setFormData((prev) => ({
      ...prev,
      [name]: fieldValue
    }));

    if (touched[name]) {
      const fieldError = validateField(name, fieldValue);
      setErrors((prev) => ({
        ...prev,
        [name]: fieldError
      }));
    }
  };

  const handleBlur = (e) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;

    setTouched((prev) => ({ ...prev, [name]: true }));
    const fieldError = validateField(name, fieldValue);
    setErrors((prev) => ({
      ...prev,
      [name]: fieldError
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Mark all as touched
    const allTouched = {};
    Object.keys(formData).forEach((key) => {
      allTouched[key] = true;
    });
    setTouched(allTouched);

    const validationErrors = validateAll();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      // Focus first error field
      const firstErrorField = Object.keys(validationErrors)[0];
      const el = document.getElementById(firstErrorField);
      if (el) {
        el.focus();
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // Format email content (kept as fallback)
    const emailSubject = `[${formData.enquiryType}] ${formData.subject.trim()}`;
    const emailBody = [
      'TRICUBE DIGITAL SOLUTIONS - ENQUIRY DETAILS',
      '==========================================',
      `Full Name:     ${formData.fullName.trim()}`,
      `Email Address: ${formData.email.trim()}`,
      `Phone Number:  ${formData.phone.trim()}`,
      formData.organization.trim() ? `Organization:  ${formData.organization.trim()}` : null,
      `Enquiry Type:  ${formData.enquiryType}`,
      `Subject:       ${formData.subject.trim()}`,
      '',
      'MESSAGE:',
      '--------',
      formData.message.trim(),
      '',
      '==========================================',
      'Consent: Privacy Policy accepted by visitor.'
    ]
      .filter((line) => line !== null)
      .join('\n');

    const mailtoUrl = `mailto:contact@tricubedigitalsolutions.com?subject=${encodeURIComponent(
      emailSubject
    )}&body=${encodeURIComponent(emailBody)}`;

    // Try API submission first, fall back to mailto
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          organization: formData.organization.trim() || null,
          enquiryType: formData.enquiryType,
          subject: formData.subject.trim(),
          message: formData.message.trim(),
          consent: formData.consent,
        }),
      });
      if (res.ok) {
        setApiSuccess(true);
        setSubmitting(false);
        setTimeout(() => {
          const banner = document.getElementById('submission-status-banner');
          if (banner) banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
        return;
      }
    } catch {
      // API unavailable — fall through to mailto
    }
    setSubmitting(false);

    // Mailto fallback
    try {
      window.location.href = mailtoUrl;
    } catch (err) {
      console.warn('Could not automatically invoke mailto:', err);
    }

    setSubmittedState({
      mailtoUrl,
      subject: emailSubject,
      body: emailBody
    });
    setCopySuccess(false);

    // Scroll to status banner
    setTimeout(() => {
      const banner = document.getElementById('submission-status-banner');
      if (banner) {
        banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  const handleCopyDetails = () => {
    if (!submittedState) return;
    const textToCopy = `To: contact@tricubedigitalsolutions.com\nSubject: ${submittedState.subject}\n\n${submittedState.body}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textToCopy).then(() => {
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 4000);
      });
    }
  };

  return (
    <main className="page-cards-main">
      {/* 1. Contact Hero — matches Homepage hero layout */}
      <section
        id="contact-hero"
        style={{
          position: 'relative',
          backgroundImage: 'url(/assets/contact-hero.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          color: '#FFFFFF',
          overflow: 'hidden',
          isolation: 'isolate',
          borderRadius: '1.5rem',
          height: 'calc(100svh - 16px)',
          minHeight: '600px',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box'
        }}
      >
        {/* Gradient overlay — matches Homepage hero */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to bottom, rgba(15,47,99,0.65), rgba(15,47,99,0.35), rgba(15,47,99,0.75))',
            pointerEvents: 'none',
            zIndex: 0
          }}
        />

        {/* Spacer for navbar height */}
        <div style={{ height: '80px', flexShrink: 0 }} aria-hidden="true" />

        {/* Content — pushed to bottom like Homepage hero */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            padding: 'clamp(32px, 4vw, 56px) clamp(20px, 3vw, 40px) clamp(40px, 5vw, 64px)',
            boxSizing: 'border-box',
            maxWidth: '1240px',
            margin: '0 auto',
            width: '100%',
            position: 'relative',
            zIndex: 1
          }}
        >
          {/* Badge */}
          <div data-aos="fade-up" style={{
            fontSize: 'clamp(11px, 1.3vw, 13px)',
            fontWeight: 600,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.7)',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#8FD8CB', display: 'inline-block', flexShrink: 0 }} />
            Contact TriCube Digital Solutions
          </div>

          {/* Heading */}
          <h1
            data-aos="fade-up"
            data-aos-delay="80"
            style={{
              fontFamily: "'Fraunces', Georgia, serif",
              fontWeight: 600,
              fontSize: 'clamp(36px, 6.5vw, 68px)',
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              margin: '0 0 28px',
              maxWidth: '860px',
              textWrap: 'balance'
            }}
          >
            Let's Start a Conversation
          </h1>

          {/* Description */}
          <p
            data-aos="fade-up"
            data-aos-delay="140"
            style={{
              fontSize: 'clamp(16px, 2vw, 20px)',
              lineHeight: 1.6,
              color: 'rgba(255,255,255,0.75)',
              maxWidth: '680px',
              margin: 0,
              fontWeight: 400
            }}
          >
            Whether you are looking for reliable software development services or industry-focused IT training, our team
            is ready to understand your requirements.
          </p>
        </div>
      </section>

      {/* 2. Main Content: Contact Information + Form */}
      <section
        id="contact-main"
        style={{
          background: '#F8FAFC',
          padding: 'clamp(56px, 8vw, 96px) clamp(20px, 4vw, 40px) clamp(64px, 8vw, 112px)',
          boxSizing: 'border-box',
          overflowX: 'clip'
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 'clamp(32px, 5vw, 48px)',
            alignItems: 'start'
          }}
        >
          {/* Left Column: Contact Information */}
          <div
            data-aos="fade-right"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '32px'
            }}
          >
            {/* Primary Contact Card */}
            <div
              style={{
                background: '#F4F4F4',
                borderRadius: '1.5rem',
                padding: 'clamp(28px, 5vw, 40px) clamp(20px, 5vw, 36px)',
                boxSizing: 'border-box'
              }}
            >
              {/* Gold Accent */}
              <div style={{ width: '36px', height: '3px', background: '#C98A1B', marginBottom: '20px' }} />

              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  color: '#1F7A6E',
                  marginBottom: '12px'
                }}
              >
                CONNECT DIRECTLY
              </div>

              <h2
                style={{
                  fontFamily: "'Fraunces', Georgia, serif",
                  fontWeight: 600,
                  fontSize: '28px',
                  lineHeight: 1.25,
                  color: '#14264F',
                  margin: '0 0 8px'
                }}
              >
                TRICUBE DIGITAL SOLUTIONS
              </h2>

              <p
                style={{
                  fontSize: '15px',
                  lineHeight: 1.6,
                  color: '#55657D',
                  margin: '0 0 28px'
                }}
              >
                Enterprise Software Development &amp; Professional IT Training Services
              </p>

              {/* Email Address */}
              <div
                style={{
                  borderTop: '1px solid #E2E8F0',
                  paddingTop: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}
              >
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    letterSpacing: '0.12em',
                    color: '#64748B'
                  }}
                >
                  OFFICIAL EMAIL
                </span>
                <a
                  href="mailto:contact@tricubedigitalsolutions.com"
                  style={{
                    fontSize: 'clamp(15px, 2.8vw, 18px)',
                    fontWeight: 600,
                    color: '#1F7A6E',
                    textDecoration: 'none',
                    wordBreak: 'break-all',
                    transition: 'color 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#14264F';
                    e.currentTarget.style.textDecoration = 'underline';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#1F7A6E';
                    e.currentTarget.style.textDecoration = 'none';
                  }}
                >
                  contact@tricubedigitalsolutions.com
                </a>
              </div>

              {/* WhatsApp enquiry */}
              {social.whatsapp && (
              <div
                style={{
                  borderTop: '1px solid #E2E8F0',
                  marginTop: '24px',
                  paddingTop: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}
              >
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    letterSpacing: '0.12em',
                    color: '#64748B'
                  }}
                >
                  WHATSAPP ENQUIRY
                </span>
                <a
                  href={social.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat with TriCube Digital Solutions on WhatsApp"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '11px 18px',
                    background: '#25D366',
                    color: '#FFFFFF',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    fontSize: '14px',
                    fontWeight: 600,
                    letterSpacing: '0.01em',
                    transition: 'background 0.2s ease',
                    alignSelf: 'flex-start'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#1EBE5B')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = '#25D366')}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.122 1.533 5.854L.054 23.5a.5.5 0 0 0 .613.613l5.647-1.479A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.655-.49-5.19-1.348l-.372-.214-3.853 1.009 1.011-3.763-.234-.388A9.955 9.955 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
                  </svg>
                  Chat with TriCube
                </a>
                <p style={{ margin: 0, fontSize: '12px', color: '#94A3B8', lineHeight: 1.4 }}>
                  Opens WhatsApp with a prefilled message.
                </p>
              </div>
              )}
            </div>

            {/* Social Media Card */}
            {socialItems.length > 0 && (
            <div
              style={{
                background: '#F4F4F4',
                borderRadius: '1.5rem',
                padding: 'clamp(24px, 5vw, 36px) clamp(20px, 5vw, 36px)',
                boxSizing: 'border-box'
              }}
            >
              <div style={{ width: '36px', height: '3px', background: '#1F7A6E', marginBottom: '20px' }} />
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  color: '#1F7A6E',
                  marginBottom: '12px'
                }}
              >
                CONNECT ON SOCIAL
              </div>
              <h3
                style={{
                  fontFamily: "'Fraunces', Georgia, serif",
                  fontWeight: 600,
                  fontSize: '20px',
                  lineHeight: 1.3,
                  color: '#14264F',
                  margin: '0 0 20px'
                }}
              >
                Follow &amp; Connect
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {socialItems.map((item) => (
                  <a
                    key={item.platform}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${item.ariaLabel} — opens in new tab`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      padding: '14px 18px',
                      background: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                      textDecoration: 'none',
                      transition: 'border-color 0.2s ease, box-shadow 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = item.hoverColor;
                      e.currentTarget.style.boxShadow = `0 2px 12px ${item.hoverColor}26`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#E2E8F0';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <span style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      width: '40px', height: '40px', borderRadius: '50%',
                      background: item.badgeBg, color: '#FFFFFF', flexShrink: 0
                    }}>
                      <SocialPlatformIcon platform={item.platform} size={20} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#14264F', lineHeight: 1.3 }}>{item.label}</div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>{item.actionText}</div>
                    </div>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 'auto', flexShrink: 0 }} aria-hidden="true">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/>
                    </svg>
                  </a>
                ))}
              </div>
            </div>
            )}

            {/* What to Expect Card */}
            <div
              style={{
                background: '#F4F4F4',
                borderRadius: '1.5rem',
                padding: 'clamp(24px, 5vw, 36px) clamp(20px, 5vw, 36px)',
                boxSizing: 'border-box'
              }}
            >
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  color: '#1F7A6E',
                  marginBottom: '16px'
                }}
              >
                OUR COMMITMENT
              </div>
              <h3
                style={{
                  fontFamily: "'Fraunces', Georgia, serif",
                  fontWeight: 600,
                  fontSize: '20px',
                  lineHeight: 1.3,
                  color: '#14264F',
                  margin: '0 0 20px'
                }}
              >
                Structured &amp; Timely Engagement
              </h3>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  fontSize: '15px',
                  lineHeight: 1.6,
                  color: '#33435A'
                }}
              >
                <li>
                  <strong>Prompt Response:</strong> We aim to review and respond to all enquiries within 24 to 48 business hours.
                </li>
                <li>
                  <strong>Requirements Analysis:</strong> Initial consultations focus on practical operational needs and clear project scoping.
                </li>
                <li>
                  <strong>Data Privacy:</strong> Your contact details and project descriptions are treated with complete confidentiality.
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div
            data-aos="fade-left"
            data-aos-delay="100"
            style={{
              background: '#FFFFFF',
              borderRadius: '1.5rem',
              boxShadow: '0 25px 90px rgba(0,0,0,0.12)',
              padding: 'clamp(28px, 5vw, 44px) clamp(20px, 5vw, 40px)',
              boxSizing: 'border-box'
            }}
          >
            <div style={{ marginBottom: '32px' }}>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  color: '#1F7A6E',
                  marginBottom: '8px'
                }}
              >
                ENQUIRY FORM
              </div>
              <h2
                style={{
                  fontFamily: "'Fraunces', Georgia, serif",
                  fontWeight: 600,
                  fontSize: 'clamp(24px, 4vw, 30px)',
                  lineHeight: 1.2,
                  color: '#14264F',
                  margin: '0 0 12px'
                }}
              >
                Submit Your Enquiry
              </h2>
              <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.6, color: '#55657D' }}>
                Complete the form below. On submission, an email will be prepared in your email client addressed to{' '}
                <strong>contact@tricubedigitalsolutions.com</strong> with all your information prefilled.
              </p>
            </div>

            {/* API Success Banner */}
            {apiSuccess && (
              <div
                id="submission-status-banner"
                role="status"
                style={{
                  background: '#F0FDF4',
                  border: '1px solid #86EFAC',
                  borderLeft: '4px solid #16A34A',
                  padding: '20px 24px',
                  marginBottom: '32px',
                  boxSizing: 'border-box'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <span style={{ color: '#16A34A', fontSize: '20px', lineHeight: 1 }}>✔</span>
                  <strong style={{ fontSize: '16px', color: '#14532D' }}>Enquiry Submitted Successfully</strong>
                </div>
                <p style={{ margin: 0, fontSize: '14.5px', lineHeight: 1.6, color: '#166534' }}>
                  Thank you! Your enquiry has been received and saved. Our team will review it and respond within 24–48 business hours.
                </p>
              </div>
            )}

            {/* Submission Status Banner */}
            {submittedState && (
              <div
                id="submission-status-banner"
                role="status"
                style={{
                  background: '#F0FDF4',
                  border: '1px solid #86EFAC',
                  borderLeft: '4px solid #16A34A',
                  padding: '20px 24px',
                  marginBottom: '32px',
                  boxSizing: 'border-box'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <span style={{ color: '#16A34A', fontSize: '20px', lineHeight: 1 }}>✔</span>
                  <strong style={{ fontSize: '16px', color: '#14532D' }}>
                    Email Client Launched
                  </strong>
                </div>
                <p style={{ margin: '0 0 16px', fontSize: '14.5px', lineHeight: 1.6, color: '#166534' }}>
                  Your default email application has been opened with your enquiry prefilled.
                  <br />
                  <strong>Important:</strong> You must click <strong>Send</strong> inside your email client to deliver your message to{' '}
                  <span style={{ textDecoration: 'underline' }}>contact@tricubedigitalsolutions.com</span>.
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                  <a
                    href={submittedState.mailtoUrl}
                    style={{
                      background: '#1F7A6E',
                      color: '#FFFFFF',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      padding: '8px 16px',
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center'
                    }}
                  >
                    Reopen Email Client
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyDetails}
                    style={{
                      background: '#FFFFFF',
                      color: '#14264F',
                      border: '1px solid #D5DBE3',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      padding: '8px 16px',
                      cursor: 'pointer'
                    }}
                  >
                    {copySuccess ? 'Copied to Clipboard!' : 'Copy Enquiry Details'}
                  </button>
                </div>
              </div>
            )}

            {/* Form */}
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                {/* Row 1: Full Name and Email Address */}
                <div className="contact-form-row">
                  {/* 1. Full Name */}
                  <div>
                    <label
                      htmlFor="fullName"
                      style={{
                        display: 'block',
                        fontSize: '14px',
                        fontWeight: 600,
                        color: '#14264F',
                        marginBottom: '8px'
                      }}
                    >
                      Full Name <span style={{ color: '#DC2626' }}>*</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      value={formData.fullName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Enter your full name"
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        minHeight: '48px',
                        padding: '10px 14px',
                        fontSize: '15px',
                        fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
                        border: `1px solid ${errors.fullName && touched.fullName ? '#DC2626' : '#D5DBE3'}`,
                        background: '#FFFFFF',
                        color: '#14264F',
                        outline: 'none'
                      }}
                    />
                    {errors.fullName && touched.fullName && (
                      <div id="fullName-error" style={{ color: '#DC2626', fontSize: '13px', marginTop: '6px' }}>
                        {errors.fullName}
                      </div>
                    )}
                  </div>

                  {/* 2. Email Address */}
                  <div>
                    <label
                      htmlFor="email"
                      style={{
                        display: 'block',
                        fontSize: '14px',
                        fontWeight: 600,
                        color: '#14264F',
                        marginBottom: '8px'
                      }}
                    >
                      Email Address <span style={{ color: '#DC2626' }}>*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="you@company.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        minHeight: '48px',
                        padding: '10px 14px',
                        fontSize: '15px',
                        fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
                        border: `1px solid ${errors.email && touched.email ? '#DC2626' : '#D5DBE3'}`,
                        background: '#FFFFFF',
                        color: '#14264F',
                        outline: 'none'
                      }}
                    />
                    {errors.email && touched.email && (
                      <div id="email-error" style={{ color: '#DC2626', fontSize: '13px', marginTop: '6px' }}>
                        {errors.email}
                      </div>
                    )}
                  </div>
                </div>

                {/* Row 2: Phone Number and Organization */}
                <div className="contact-form-row">
                  {/* 3. Phone Number */}
                  <div>
                    <label
                      htmlFor="phone"
                      style={{
                        display: 'block',
                        fontSize: '14px',
                        fontWeight: 600,
                        color: '#14264F',
                        marginBottom: '8px'
                      }}
                    >
                      Phone Number <span style={{ color: '#DC2626' }}>*</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="+91 98765 43210"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'phone-error' : undefined}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        minHeight: '48px',
                        padding: '10px 14px',
                        fontSize: '15px',
                        fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
                        border: `1px solid ${errors.phone && touched.phone ? '#DC2626' : '#D5DBE3'}`,
                        background: '#FFFFFF',
                        color: '#14264F',
                        outline: 'none'
                      }}
                    />
                    {errors.phone && touched.phone && (
                      <div id="phone-error" style={{ color: '#DC2626', fontSize: '13px', marginTop: '6px' }}>
                        {errors.phone}
                      </div>
                    )}
                  </div>

                  {/* 4. Organization (Optional) */}
                  <div>
                    <label
                      htmlFor="organization"
                      style={{
                        display: 'block',
                        fontSize: '14px',
                        fontWeight: 600,
                        color: '#14264F',
                        marginBottom: '8px'
                      }}
                    >
                      Organization / Company{' '}
                      <span style={{ color: '#64748B', fontWeight: 400, fontSize: '13px' }}>(Optional)</span>
                    </label>
                    <input
                      id="organization"
                      name="organization"
                      type="text"
                      value={formData.organization}
                      onChange={handleChange}
                      placeholder="Company, Institute or Organization name"
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        minHeight: '48px',
                        padding: '10px 14px',
                        fontSize: '15px',
                        fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
                        border: '1px solid #D5DBE3',
                        background: '#FFFFFF',
                        color: '#14264F',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>

                {/* 5. Enquiry Type (Dropdown) */}
                <div>
                  <label
                    htmlFor="enquiryType"
                    style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#14264F',
                      marginBottom: '8px'
                    }}
                  >
                    Enquiry Type <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <select
                    id="enquiryType"
                    name="enquiryType"
                    value={formData.enquiryType}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(errors.enquiryType)}
                    aria-describedby={errors.enquiryType ? 'enquiryType-error' : undefined}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      minHeight: '48px',
                      padding: '10px 14px',
                      fontSize: '15px',
                      fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
                      border: `1px solid ${errors.enquiryType && touched.enquiryType ? '#DC2626' : '#D5DBE3'}`,
                      background: '#FFFFFF',
                      color: formData.enquiryType ? '#14264F' : '#64748B',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="" disabled>
                      Select an enquiry type...
                    </option>
                    {ENQUIRY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} style={{ color: '#14264F' }}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  {errors.enquiryType && touched.enquiryType && (
                    <div id="enquiryType-error" style={{ color: '#DC2626', fontSize: '13px', marginTop: '6px' }}>
                      {errors.enquiryType}
                    </div>
                  )}
                </div>

                {/* 6. Subject */}
                <div>
                  <label
                    htmlFor="subject"
                    style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#14264F',
                      marginBottom: '8px'
                    }}
                  >
                    Subject <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    value={formData.subject}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Brief summary of your enquiry"
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={errors.subject ? 'subject-error' : undefined}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      minHeight: '48px',
                      padding: '10px 14px',
                      fontSize: '15px',
                      fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
                      border: `1px solid ${errors.subject && touched.subject ? '#DC2626' : '#D5DBE3'}`,
                      background: '#FFFFFF',
                      color: '#14264F',
                      outline: 'none'
                    }}
                  />
                  {errors.subject && touched.subject && (
                    <div id="subject-error" style={{ color: '#DC2626', fontSize: '13px', marginTop: '6px' }}>
                      {errors.subject}
                    </div>
                  )}
                </div>

                {/* 7. Message */}
                <div>
                  <label
                    htmlFor="message"
                    style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#14264F',
                      marginBottom: '8px'
                    }}
                  >
                    Message <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Please describe your project, technical goals, training needs or timeline..."
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'message-error' : undefined}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '12px 14px',
                      fontSize: '15px',
                      lineHeight: 1.6,
                      fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
                      border: `1px solid ${errors.message && touched.message ? '#DC2626' : '#D5DBE3'}`,
                      background: '#FFFFFF',
                      color: '#14264F',
                      outline: 'none',
                      resize: 'vertical'
                    }}
                  />
                  {errors.message && touched.message && (
                    <div id="message-error" style={{ color: '#DC2626', fontSize: '13px', marginTop: '6px' }}>
                      {errors.message}
                    </div>
                  )}
                </div>

                {/* 8. Privacy Policy Consent Checkbox */}
                <div>
                  <label
                    htmlFor="consent"
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      lineHeight: 1.5,
                      color: '#33435A'
                    }}
                  >
                    <input
                      id="consent"
                      name="consent"
                      type="checkbox"
                      checked={formData.consent}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={Boolean(errors.consent)}
                      aria-describedby={errors.consent ? 'consent-error' : undefined}
                      style={{
                        marginTop: '3px',
                        width: '18px',
                        height: '18px',
                        flexShrink: 0,
                        cursor: 'pointer',
                        accentColor: '#1F7A6E'
                      }}
                    />
                    <span>
                      I consent to TriCube Digital Solutions processing my submitted details in accordance with its{' '}
                      <Link
                        to="/privacy-policy"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          color: '#1F7A6E',
                          fontWeight: 600,
                          textDecoration: 'underline',
                          textUnderlineOffset: '2px',
                        }}
                      >
                        Privacy Policy
                      </Link>{' '}
                      to respond to this enquiry.{' '}
                      <span style={{ color: '#DC2626' }}>*</span>
                    </span>
                  </label>
                  {errors.consent && touched.consent && (
                    <div id="consent-error" style={{ color: '#DC2626', fontSize: '13px', marginTop: '6px', marginLeft: '30px' }}>
                      {errors.consent}
                    </div>
                  )}
                </div>

                {/* Submit Action */}
                <div style={{ marginTop: '8px' }}>
                  <button
                    type="submit"
                    disabled={submitting}
                    style={{
                      width: '100%',
                      minHeight: '54px',
                      background: '#1F7A6E',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '100px',
                      fontSize: '16px',
                      fontWeight: 600,
                      letterSpacing: '0.02em',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '10px',
                      padding: '14px 36px',
                      transition: 'background-color 0.2s ease, transform 0.1s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#1B6F64';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#1F7A6E';
                    }}
                  >
                    <span>{submitting ? 'Submitting…' : 'Submit Enquiry'}</span>
                    {!submitting && <span style={{ fontSize: '18px' }}>&rarr;</span>}
                  </button>

                  <p
                    style={{
                      margin: '14px 0 0',
                      fontSize: '12.5px',
                      lineHeight: 1.5,
                      color: '#64748B',
                      textAlign: 'center'
                    }}
                  >
                    Your enquiry will be saved directly. If that fails, your default email client will open as a backup.
                  </p>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
