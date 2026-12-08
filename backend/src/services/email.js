'use strict';
const nodemailer = require('nodemailer');
const { randomUUID } = require('crypto');
const env = require('../config/env');
const prisma = require('../config/prisma');

function isConfigured() {
  return !!(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

function createTransporter() {
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
}

function makeMessageId() {
  return `<${randomUUID()}@tricubedigitalsolutions.com>`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Branding wrapper for all outbound emails
function brandedHtml(bodyContent) {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F0F4F9;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F0F4F9;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#14264F 0%,#1F4080 60%,#1F7A6E 100%);padding:28px 32px;">
            <div style="font-size:22px;font-weight:800;color:#ffffff;letter-spacing:-0.02em;">TriCube Digital Solutions</div>
            <div style="font-size:13px;color:rgba(255,255,255,0.65);margin-top:4px;">Innovative Technology. Measurable Results.</div>
          </td>
        </tr>
        <!-- Body -->
        <tr><td style="padding:32px 32px 24px;">${bodyContent}</td></tr>
        <!-- Footer -->
        <tr>
          <td style="background:#F8FAFC;border-top:1px solid #E2E8F0;padding:20px 32px;">
            <p style="margin:0;font-size:12px;color:#94A3B8;line-height:1.6;">
              TriCube Digital Solutions · contact@tricubedigitalsolutions.com<br>
              This email was sent regarding your enquiry. Do not reply to this email directly — reply to the email from our team.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

// ── Send customer acknowledgment ───────────────────────────────────────────────
async function sendAcknowledgment(enquiry) {
  const refNum = `TCE-${String(enquiry.id).padStart(5, '0')}`;
  const msgId = makeMessageId();
  const subject = `We received your enquiry — ${refNum}`;

  const bodyHtml = brandedHtml(`
    <h2 style="color:#14264F;font-size:20px;margin:0 0 16px;">Thank you, ${escapeHtml(enquiry.fullName)}!</h2>
    <p style="color:#33435A;line-height:1.7;margin:0 0 16px;">
      We have received your enquiry and our team will get back to you within <strong>24–48 business hours</strong>.
    </p>
    <div style="background:#F0F4F9;border-left:4px solid #1F7A6E;border-radius:0 8px 8px 0;padding:16px 20px;margin:0 0 24px;">
      <div style="font-size:12px;font-weight:600;color:#1F7A6E;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:6px;">Enquiry Reference</div>
      <div style="font-size:22px;font-weight:800;color:#14264F;letter-spacing:0.04em;">${escapeHtml(refNum)}</div>
    </div>
    <table cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:24px;">
      <tr><td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:13px;color:#64748B;width:120px;font-weight:600;">Type</td><td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:14px;color:#14264F;">${escapeHtml(enquiry.enquiryType)}</td></tr>
      <tr><td style="padding:8px 0;font-size:13px;color:#64748B;font-weight:600;">Subject</td><td style="padding:8px 0;font-size:14px;color:#14264F;">${escapeHtml(enquiry.subject)}</td></tr>
    </table>
    <p style="color:#33435A;line-height:1.7;margin:0;">
      If you have any urgent questions, you can reach us at
      <a href="mailto:contact@tricubedigitalsolutions.com" style="color:#1F7A6E;">contact@tricubedigitalsolutions.com</a>.
    </p>
  `);

  const bodyText = `Hello ${enquiry.fullName},\n\nThank you for contacting TriCube Digital Solutions.\n\nYour enquiry reference: ${refNum}\nEnquiry type: ${enquiry.enquiryType}\nSubject: ${enquiry.subject}\n\nOur team will get back to you within 24–48 business hours.\n\nTriCube Digital Solutions\ncontact@tricubedigitalsolutions.com`;

  // Create the message record first (PENDING status)
  const msgRecord = await prisma.enquiryMessage.create({
    data: {
      enquiryId: enquiry.id,
      direction: 'OUTBOUND',
      fromEmail: env.EMAIL_FROM,
      toEmail: enquiry.email,
      subject,
      bodyText,
      bodyHtml,
      messageId: msgId,
      status: 'PENDING',
      isRead: true,
    },
  });

  if (!isConfigured()) {
    console.log(`[Email] SMTP not configured — skipping acknowledgment for enquiry #${enquiry.id}`);
    await prisma.enquiryMessage.update({
      where: { id: msgRecord.id },
      data: { status: 'FAILED', failureReason: 'SMTP not configured' },
    });
    return;
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"TriCube Digital Solutions" <${env.EMAIL_FROM}>`,
      to: enquiry.email,
      replyTo: env.EMAIL_REPLY_TO || env.EMAIL_TO,
      subject,
      text: bodyText,
      html: bodyHtml,
      messageId: msgId,
    });
    await prisma.enquiryMessage.update({
      where: { id: msgRecord.id },
      data: { status: 'SENT', sentAt: new Date() },
    });
    console.log(`[Email] Acknowledgment sent to ${enquiry.email} for enquiry #${enquiry.id}`);
  } catch (err) {
    await prisma.enquiryMessage.update({
      where: { id: msgRecord.id },
      data: { status: 'FAILED', failureReason: err.message },
    });
    console.error(`[Email] Acknowledgment failed for enquiry #${enquiry.id}:`, err.message);
  }
}

// ── Send business notification to admin ────────────────────────────────────────
async function sendAdminNotification(enquiry) {
  const refNum = `TCE-${String(enquiry.id).padStart(5, '0')}`;

  const bodyHtml = brandedHtml(`
    <h2 style="color:#14264F;font-size:20px;margin:0 0 16px;">📬 New Contact Enquiry — ${escapeHtml(refNum)}</h2>
    <p style="color:#33435A;margin:0 0 20px;">A new enquiry was submitted on the TriCube website.</p>
    <table cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:24px;">
      <tr><td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:13px;color:#64748B;width:120px;font-weight:600;">Name</td><td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:14px;color:#14264F;">${escapeHtml(enquiry.fullName)}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:13px;color:#64748B;font-weight:600;">Email</td><td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:14px;color:#14264F;">${escapeHtml(enquiry.email)}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:13px;color:#64748B;font-weight:600;">Phone</td><td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:14px;color:#14264F;">${escapeHtml(enquiry.phone)}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:13px;color:#64748B;font-weight:600;">Organization</td><td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:14px;color:#14264F;">${escapeHtml(enquiry.organization || '—')}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:13px;color:#64748B;font-weight:600;">Type</td><td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:14px;color:#14264F;">${escapeHtml(enquiry.enquiryType)}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:13px;color:#64748B;font-weight:600;">Subject</td><td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:14px;color:#14264F;">${escapeHtml(enquiry.subject)}</td></tr>
      <tr><td style="padding:8px 0;font-size:13px;color:#64748B;font-weight:600;vertical-align:top;padding-top:12px;">Message</td><td style="padding:8px 0;font-size:14px;color:#14264F;white-space:pre-wrap;padding-top:12px;">${escapeHtml(enquiry.message)}</td></tr>
    </table>
  `);

  if (!isConfigured()) {
    console.log(`[Email] SMTP not configured — skipping admin notification for enquiry #${enquiry.id}`);
    return;
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"TriCube Enquiries" <${env.EMAIL_FROM}>`,
      to: env.EMAIL_TO,
      subject: `[${refNum}] New ${enquiry.enquiryType} enquiry — ${enquiry.subject}`,
      html: bodyHtml,
    });
    console.log(`[Email] Admin notification sent for enquiry #${enquiry.id}`);
  } catch (err) {
    console.error(`[Email] Admin notification failed for enquiry #${enquiry.id}:`, err.message);
  }
}

// ── Send admin reply to customer ───────────────────────────────────────────────
async function sendReply(enquiry, messageRecord) {
  if (!isConfigured()) {
    await prisma.enquiryMessage.update({
      where: { id: messageRecord.id },
      data: { status: 'FAILED', failureReason: 'SMTP not configured' },
    });
    throw new Error('SMTP not configured. Add SMTP credentials to .env to enable email sending.');
  }

  try {
    const transporter = createTransporter();
    const mailOptions = {
      from: `"TriCube Digital Solutions" <${env.EMAIL_FROM}>`,
      to: enquiry.email,
      replyTo: env.EMAIL_REPLY_TO || env.EMAIL_FROM,
      subject: messageRecord.subject,
      text: messageRecord.bodyText,
      html: messageRecord.bodyHtml || undefined,
      messageId: messageRecord.messageId,
    };
    if (messageRecord.inReplyTo) mailOptions.inReplyTo = messageRecord.inReplyTo;
    if (messageRecord.refsHeader) mailOptions.references = messageRecord.refsHeader;

    await transporter.sendMail(mailOptions);
    await prisma.enquiryMessage.update({
      where: { id: messageRecord.id },
      data: { status: 'SENT', sentAt: new Date() },
    });
    console.log(`[Email] Reply sent to ${enquiry.email} for enquiry #${enquiry.id}`);
  } catch (err) {
    await prisma.enquiryMessage.update({
      where: { id: messageRecord.id },
      data: { status: 'FAILED', failureReason: err.message },
    });
    throw err;
  }
}

// Keep old export name for backward compatibility
async function sendEnquiryNotification(enquiry) {
  return sendAdminNotification(enquiry);
}

module.exports = {
  sendEnquiryNotification,
  sendAcknowledgment,
  sendAdminNotification,
  sendReply,
  isConfigured,
  makeMessageId,
  escapeHtml,
  brandedHtml,
};
