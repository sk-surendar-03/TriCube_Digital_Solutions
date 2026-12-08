require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

module.exports = {
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  SESSION_SECRET: process.env.SESSION_SECRET || 'change-me-in-production',
  SESSION_MAX_AGE_MS: parseInt(process.env.SESSION_MAX_AGE_MS || '28800000', 10),
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
  SMTP_HOST: process.env.SMTP_HOST || null,
  SMTP_PORT: parseInt(process.env.SMTP_PORT || '587', 10),
  SMTP_SECURE: process.env.SMTP_SECURE === 'true',
  SMTP_USER: process.env.SMTP_USER || null,
  SMTP_PASS: process.env.SMTP_PASS || null,
  EMAIL_FROM: process.env.EMAIL_FROM || 'noreply@tricubedigitalsolutions.com',
  EMAIL_TO: process.env.EMAIL_TO || 'contact@tricubedigitalsolutions.com',
  EMAIL_REPLY_TO: process.env.EMAIL_REPLY_TO || null,
  INBOUND_WEBHOOK_SECRET: process.env.INBOUND_WEBHOOK_SECRET || null,
  // IMAP — defaults to same host/user/pass as SMTP (MilesWeb: same mailbox)
  IMAP_HOST: process.env.IMAP_HOST || process.env.SMTP_HOST || null,
  IMAP_PORT: parseInt(process.env.IMAP_PORT || '993', 10),
  IMAP_SECURE: process.env.IMAP_SECURE !== undefined ? process.env.IMAP_SECURE === 'true' : true,
  IMAP_USER: process.env.IMAP_USER || process.env.SMTP_USER || null,
  IMAP_PASS: process.env.IMAP_PASS || process.env.SMTP_PASS || null,
};
