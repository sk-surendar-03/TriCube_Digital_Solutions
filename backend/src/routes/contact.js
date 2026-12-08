'use strict';
const express = require('express');
const rateLimit = require('express-rate-limit');
const { create, list, getOne, updateStatus, addNote, sendEmailReply, inboundWebhook, exportCsv } = require('../controllers/contactController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const submitLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: { ok: false, message: 'Too many submissions. Please wait 10 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Public — submit enquiry
router.post('/', submitLimiter, create);

// Public — inbound email webhook (unauthenticated but secret-verified)
router.post('/inbound-webhook', express.json({ limit: '2mb' }), inboundWebhook);

// Admin — protected
router.get('/', requireAuth, list);
router.get('/export/csv', requireAuth, exportCsv);
router.get('/:id', requireAuth, getOne);
router.patch('/:id/status', requireAuth, updateStatus);
router.post('/:id/notes', requireAuth, addNote);
router.post('/:id/reply', requireAuth, sendEmailReply);

module.exports = router;
