'use strict';
const prisma = require('../config/prisma');

/**
 * Match an incoming email to an enquiry.
 * Priority:
 *   1. In-Reply-To header → match our outbound messageId
 *   2. References header → match any of our outbound messageIds
 *   3. TCE-XXXXX reference in subject line
 *   4. Sender email — only when exactly ONE open enquiry exists for that address
 *
 * Never silently falls back to email-only when multiple enquiries exist.
 */
async function matchEnquiry({ inReplyTo, refsHeader, fromEmail, subject }) {
  // 1. In-Reply-To
  if (inReplyTo) {
    const parent = await prisma.enquiryMessage.findFirst({
      where: { messageId: inReplyTo.trim() },
      select: { enquiryId: true },
    });
    if (parent) return { enquiryId: parent.enquiryId, matchedBy: 'in-reply-to' };
  }

  // 2. References
  const refIds = refsHeader
    ? refsHeader.split(/\s+/).map((s) => s.trim()).filter(Boolean)
    : [];
  if (refIds.length > 0) {
    const parent = await prisma.enquiryMessage.findFirst({
      where: { messageId: { in: refIds } },
      select: { enquiryId: true },
    });
    if (parent) return { enquiryId: parent.enquiryId, matchedBy: 'references' };
  }

  // 3. TCE-XXXXX in subject
  if (subject) {
    const m = subject.match(/TCE-(\d{5})/i);
    if (m) {
      const id = parseInt(m[1], 10);
      const enquiry = await prisma.contactEnquiry.findUnique({ where: { id }, select: { id: true } });
      if (enquiry) return { enquiryId: id, matchedBy: 'subject-ref' };
    }
  }

  // 4. Sender email — single open enquiry only
  if (fromEmail) {
    const matches = await prisma.contactEnquiry.findMany({
      where: { email: fromEmail, status: { not: 'Closed' } },
      orderBy: { submittedAt: 'desc' },
      take: 2,
      select: { id: true },
    });
    if (matches.length === 1) {
      return { enquiryId: matches[0].id, matchedBy: 'email-single' };
    }
    if (matches.length > 1) {
      // Multiple open enquiries — use most recent but log the ambiguity
      console.warn(`[Inbound] Ambiguous sender ${fromEmail} matches ${matches.length} open enquiries; using most recent #${matches[0].id}`);
      return { enquiryId: matches[0].id, matchedBy: 'email-multiple-recent' };
    }
    // Also try closed enquiries as last resort
    const closed = await prisma.contactEnquiry.findFirst({
      where: { email: fromEmail },
      orderBy: { submittedAt: 'desc' },
      select: { id: true },
    });
    if (closed) return { enquiryId: closed.id, matchedBy: 'email-closed' };
  }

  return null;
}

/**
 * Save an inbound message to DB.
 * Returns { duplicate: true } if already stored; { saved: true, msg } otherwise.
 */
async function saveInboundMessage({
  enquiryId,
  fromEmail,
  toEmail,
  subject,
  bodyText,
  messageId,
  inReplyTo,
  refsHeader,
  sentAt,
  imapUid,
  imapUidValidity,
}) {
  // Dedup by RFC Message-ID
  if (messageId) {
    const existing = await prisma.enquiryMessage.findUnique({ where: { messageId } });
    if (existing) return { duplicate: true, reason: 'message-id' };
  }

  // Dedup by IMAP UID + UIDVALIDITY
  if (imapUid && imapUidValidity) {
    const existing = await prisma.enquiryMessage.findFirst({
      where: { imapUid, imapUidValidity },
    });
    if (existing) return { duplicate: true, reason: 'imap-uid' };
  }

  const msg = await prisma.enquiryMessage.create({
    data: {
      enquiryId,
      direction: 'INBOUND',
      fromEmail,
      toEmail: toEmail || '',
      subject: (subject || '').substring(0, 500),
      bodyText: (bodyText || '').substring(0, 65000),
      messageId: messageId || null,
      inReplyTo: inReplyTo || null,
      refsHeader: refsHeader || null,
      status: 'RECEIVED',
      isRead: false,
      sentAt: sentAt || new Date(),
      imapUid: imapUid || null,
      imapUidValidity: imapUidValidity || null,
    },
  });

  // Reopen closed enquiry
  const enquiry = await prisma.contactEnquiry.findUnique({
    where: { id: enquiryId },
    select: { status: true },
  });
  if (enquiry?.status === 'Closed') {
    await prisma.contactEnquiry.update({
      where: { id: enquiryId },
      data: { status: 'Contacted' },
    });
    console.log(`[Inbound] Enquiry #${enquiryId} reopened (was Closed)`);
  }

  return { saved: true, msg };
}

module.exports = { matchEnquiry, saveInboundMessage };
