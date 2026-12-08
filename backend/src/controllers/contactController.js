'use strict';
const { createHmac, timingSafeEqual } = require('crypto');
const prisma = require('../config/prisma');
const { success, error } = require('../utils/response');
const { logActivity } = require('../services/activityLog');
const {
  sendAcknowledgment,
  sendAdminNotification,
  sendReply,
  makeMessageId,
  escapeHtml,
  brandedHtml,
} = require('../services/email');
const env = require('../config/env');
const { matchEnquiry, saveInboundMessage } = require('../services/inboundProcessor');

const VALID_ENQUIRY_TYPES = [
  'Software Development',
  'Web Application Development',
  'Enterprise Solutions',
  'IT Training',
  'Corporate Training',
  'Internship / Career Enquiry',
  'General Enquiry',
];

const VALID_STATUSES = ['New', 'Contacted', 'In Progress', 'Converted', 'Closed'];

// ── Public: submit enquiry ─────────────────────────────────────────────────────
async function create(req, res, next) {
  try {
    const { fullName, email, phone, organization, enquiryType, subject, message, consent } = req.body;

    if (!consent) return error(res, 'Consent is required', 400);
    if (!VALID_ENQUIRY_TYPES.includes(enquiryType)) return error(res, 'Invalid enquiry type', 400);

    const enquiry = await prisma.contactEnquiry.create({
      data: {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        organization: organization?.trim() || null,
        enquiryType,
        subject: subject.trim(),
        message: message.trim(),
        status: 'New',
        ipAddress: req.ip || null,
      },
    });

    // Fire-and-forget: acknowledgment to customer + notification to admin
    sendAcknowledgment(enquiry).catch((e) => console.error('[Email] Acknowledgment failed:', e.message));
    sendAdminNotification(enquiry).catch((e) => console.error('[Email] Admin notification failed:', e.message));

    return success(res, { id: enquiry.id }, 'Enquiry submitted successfully', 201);
  } catch (err) {
    next(err);
  }
}

// ── Admin: list enquiries ──────────────────────────────────────────────────────
async function list(req, res, next) {
  try {
    const { page = '1', limit = '20', status, enquiryType, search, sortBy = 'submittedAt', sortDir = 'desc' } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * pageSize;

    const where = {};
    if (status) where.status = status;
    if (enquiryType) where.enquiryType = enquiryType;
    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { email: { contains: search } },
        { subject: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    const allowedSort = ['submittedAt', 'updatedAt', 'fullName', 'status', 'enquiryType'];
    const orderField = allowedSort.includes(sortBy) ? sortBy : 'submittedAt';
    const orderDir = sortDir === 'asc' ? 'asc' : 'desc';

    const [total, items] = await Promise.all([
      prisma.contactEnquiry.count({ where }),
      prisma.contactEnquiry.findMany({
        where,
        orderBy: { [orderField]: orderDir },
        skip,
        take: pageSize,
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          organization: true,
          enquiryType: true,
          subject: true,
          status: true,
          submittedAt: true,
          updatedAt: true,
          _count: { select: { messages: { where: { direction: 'INBOUND', isRead: false } } } },
        },
      }),
    ]);

    return success(res, {
      items: items.map((e) => ({ ...e, unreadReplies: e._count.messages, _count: undefined })),
      pagination: { page: pageNum, limit: pageSize, total, totalPages: Math.ceil(total / pageSize) },
    });
  } catch (err) {
    next(err);
  }
}

// ── Admin: get one enquiry with messages and notes ─────────────────────────────
async function getOne(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const enquiry = await prisma.contactEnquiry.findUnique({
      where: { id },
      include: {
        notes: {
          include: { admin: { select: { fullName: true, username: true } } },
          orderBy: { createdAt: 'asc' },
        },
        messages: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            direction: true,
            fromEmail: true,
            toEmail: true,
            subject: true,
            bodyText: true,
            messageId: true,
            inReplyTo: true,
            status: true,
            failureReason: true,
            isRead: true,
            sentAt: true,
            createdAt: true,
            admin: { select: { fullName: true } },
          },
        },
      },
    });
    if (!enquiry) return error(res, 'Enquiry not found', 404);

    // Mark all inbound messages as read
    await prisma.enquiryMessage.updateMany({
      where: { enquiryId: id, direction: 'INBOUND', isRead: false },
      data: { isRead: true },
    });

    return success(res, enquiry);
  } catch (err) {
    next(err);
  }
}

// ── Admin: update status ───────────────────────────────────────────────────────
async function updateStatus(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const { status } = req.body;

    if (!VALID_STATUSES.includes(status)) return error(res, 'Invalid status', 400);

    const enquiry = await prisma.contactEnquiry.update({
      where: { id },
      data: { status },
      select: { id: true, status: true, updatedAt: true },
    });

    logActivity(req.session.adminId, 'ENQUIRY_STATUS_UPDATED', `Enquiry #${id} status changed to ${status}`, req.ip);
    return success(res, enquiry);
  } catch (err) {
    if (err.code === 'P2025') return error(res, 'Enquiry not found', 404);
    next(err);
  }
}

// ── Admin: add internal note ───────────────────────────────────────────────────
async function addNote(req, res, next) {
  try {
    const enquiryId = parseInt(req.params.id, 10);
    const { noteText } = req.body;

    if (!noteText || !noteText.trim()) return error(res, 'Note text is required', 400);

    const note = await prisma.enquiryNote.create({
      data: { enquiryId, adminId: req.session.adminId, noteText: noteText.trim() },
      include: { admin: { select: { fullName: true, username: true } } },
    });
    return success(res, note, 'Note added', 201);
  } catch (err) {
    next(err);
  }
}

// ── Admin: send email reply to customer ───────────────────────────────────────
async function sendEmailReply(req, res, next) {
  try {
    const enquiryId = parseInt(req.params.id, 10);
    const { subject, bodyText } = req.body;

    if (!subject || !subject.trim()) return error(res, 'Subject is required', 400);
    if (!bodyText || !bodyText.trim()) return error(res, 'Message body is required', 400);

    const enquiry = await prisma.contactEnquiry.findUnique({
      where: { id: enquiryId },
      include: { messages: { orderBy: { createdAt: 'asc' }, select: { messageId: true, direction: true } } },
    });
    if (!enquiry) return error(res, 'Enquiry not found', 404);

    // Build threading headers from the first outbound message
    const firstOutbound = enquiry.messages.find((m) => m.direction === 'OUTBOUND' && m.messageId);
    const lastMsgId = enquiry.messages.filter((m) => m.messageId).pop()?.messageId;

    const inReplyTo = lastMsgId || null;
    const refsHeader = firstOutbound?.messageId
      ? [...new Set([firstOutbound.messageId, lastMsgId].filter(Boolean))].join(' ')
      : null;

    const msgId = makeMessageId();
    const bodyHtml = brandedHtml(`
      <div style="color:#33435A;line-height:1.75;white-space:pre-wrap;font-size:15px;">${escapeHtml(bodyText)}</div>
      <hr style="border:none;border-top:1px solid #E2E8F0;margin:28px 0;">
      <p style="margin:0;font-size:12px;color:#94A3B8;">
        Regarding your enquiry ref: TCE-${String(enquiryId).padStart(5, '0')}<br>
        Subject: ${escapeHtml(enquiry.subject)}
      </p>
    `);

    // Create PENDING record first
    const msgRecord = await prisma.enquiryMessage.create({
      data: {
        enquiryId,
        adminId: req.session.adminId,
        direction: 'OUTBOUND',
        fromEmail: env.EMAIL_FROM,
        toEmail: enquiry.email,
        subject: subject.trim(),
        bodyText: bodyText.trim(),
        bodyHtml,
        messageId: msgId,
        inReplyTo,
        refsHeader,
        status: 'PENDING',
        isRead: true,
      },
      include: { admin: { select: { fullName: true } } },
    });

    // Attempt send — throws on SMTP config missing
    try {
      await sendReply(enquiry, msgRecord);
    } catch (sendErr) {
      // Record is already FAILED in DB via sendReply; return the failed record so UI shows it
      const updated = await prisma.enquiryMessage.findUnique({ where: { id: msgRecord.id }, include: { admin: { select: { fullName: true } } } });
      return error(res, sendErr.message, 503, { message: updated });
    }

    logActivity(req.session.adminId, 'ENQUIRY_REPLY_SENT', `Reply sent to ${enquiry.email} for enquiry #${enquiryId}`, req.ip);

    const updated = await prisma.enquiryMessage.findUnique({ where: { id: msgRecord.id }, include: { admin: { select: { fullName: true } } } });
    return success(res, updated, 'Reply sent', 201);
  } catch (err) {
    next(err);
  }
}

// ── Inbound webhook: receive customer reply ────────────────────────────────────
// Supported providers: Brevo (Sendinblue), Mailgun — both POST multipart/JSON
async function inboundWebhook(req, res, next) {
  try {
    // Verify shared secret (passed as ?secret=xxx query param or X-Webhook-Secret header)
    const webhookSecret = env.INBOUND_WEBHOOK_SECRET;
    if (webhookSecret) {
      const supplied = req.query.secret || req.headers['x-webhook-secret'] || '';
      let valid = false;
      try {
        const a = Buffer.from(supplied);
        const b = Buffer.from(webhookSecret);
        if (a.length === b.length) valid = timingSafeEqual(a, b);
      } catch (_) {}
      if (!valid) return error(res, 'Unauthorized', 401);
    }

    // Normalize payload across providers
    const body = req.body;

    // Brevo format: body.items[0] or body itself
    const item = Array.isArray(body.items) ? body.items[0] : body;

    const providerMsgId = item['message-id'] || item.MessageID || item.msgid || item.Id || null;
    const fromEmail = (item.sender || item.from || item.From || '').replace(/.*<(.+)>/, '$1').trim().toLowerCase();
    const toEmail = (item.recipient || item.to || item.To || '').replace(/.*<(.+)>/, '$1').trim().toLowerCase();
    const subject = item.subject || item.Subject || '(no subject)';
    const bodyText = item.text || item.TextBody || item.plain || item.body || '';
    const inReplyTo = item['in-reply-to'] || item.InReplyTo || null;
    const references = item.references || item.References || null;

    if (!fromEmail) {
      return res.status(200).json({ ok: true, message: 'No sender — skipped' });
    }

    // Thread matching + dedup via shared inboundProcessor
    const match = await matchEnquiry({ inReplyTo, refsHeader: references, fromEmail, subject });

    if (!match) {
      console.log(`[Inbound] Could not match email from ${fromEmail} to an enquiry`);
      return res.status(200).json({ ok: true, message: 'No matching enquiry found' });
    }

    const result = await saveInboundMessage({
      enquiryId: match.enquiryId,
      fromEmail,
      toEmail,
      subject,
      bodyText,
      messageId: providerMsgId || null,
      inReplyTo: inReplyTo || null,
      refsHeader: references || null,
      sentAt: new Date(),
    });

    if (result.duplicate) {
      return res.status(200).json({ ok: true, message: 'Duplicate — skipped' });
    }

    console.log(`[Inbound] Message from ${fromEmail} matched to enquiry #${match.enquiryId} (${match.matchedBy})`);
    return res.status(200).json({ ok: true, message: 'Received' });
  } catch (err) {
    next(err);
  }
}

// ── Admin: export CSV ──────────────────────────────────────────────────────────
async function exportCsv(req, res, next) {
  try {
    const { status, enquiryType, search } = req.query;
    const where = {};
    if (status) where.status = status;
    if (enquiryType) where.enquiryType = enquiryType;
    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { email: { contains: search } },
        { subject: { contains: search } },
      ];
    }

    const rows = await prisma.contactEnquiry.findMany({
      where,
      orderBy: { submittedAt: 'desc' },
      select: { id: true, fullName: true, email: true, phone: true, organization: true, enquiryType: true, subject: true, status: true, submittedAt: true },
    });

    const sanitize = (v) => {
      const str = String(v ?? '');
      const safe = /^[=+\-@\t\r]/.test(str) ? "'" + str : str;
      return '"' + safe.replace(/"/g, '""') + '"';
    };

    const headers = ['ID', 'Full Name', 'Email', 'Phone', 'Organization', 'Enquiry Type', 'Subject', 'Status', 'Submitted At'];
    const csvLines = [
      headers.map(sanitize).join(','),
      ...rows.map((r) =>
        [r.id, r.fullName, r.email, r.phone, r.organization, r.enquiryType, r.subject, r.status, r.submittedAt.toISOString()].map(sanitize).join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="tricube-enquiries.csv"');
    res.send('﻿' + csvLines.join('\r\n'));

    logActivity(req.session.adminId, 'CSV_EXPORT', `Exported ${rows.length} enquiries`, req.ip);
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list, getOne, updateStatus, addNote, sendEmailReply, inboundWebhook, exportCsv };
