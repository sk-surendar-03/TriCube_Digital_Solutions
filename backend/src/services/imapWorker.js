'use strict';
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const env = require('../config/env');
const { matchEnquiry, saveInboundMessage } = require('./inboundProcessor');

const MIN_BACKOFF_MS = 5_000;
const MAX_BACKOFF_MS = 300_000; // 5 minutes

let client = null;
let running = false;
let backoffMs = MIN_BACKOFF_MS;
let reconnectTimer = null;

function isConfigured() {
  return !!(env.IMAP_HOST && env.IMAP_USER && env.IMAP_PASS);
}

async function processUnseen(imap) {
  const uids = await imap.search({ seen: false });
  if (!uids.length) return;

  const { uidValidity } = await imap.mailboxOpen('INBOX');

  for await (const msg of imap.fetch(uids, {
    source: true,
    uid: true,
    envelope: true,
  })) {
    try {
      const parsed = await simpleParser(msg.source);
      const fromAddress = parsed.from?.value?.[0]?.address || '';
      const toAddress = parsed.to?.value?.[0]?.address || '';

      // Skip emails from self (our own outbound)
      if (fromAddress.toLowerCase() === env.IMAP_USER.toLowerCase()) {
        await imap.messageFlagsAdd({ uid: msg.uid }, ['\\Seen'], { uid: true });
        continue;
      }

      const msgId = parsed.messageId || null;
      const inReplyTo = parsed.inReplyTo || null;
      const refsHeader = Array.isArray(parsed.references)
        ? parsed.references.join(' ')
        : parsed.references || null;
      const subject = parsed.subject || '';
      const bodyText = parsed.text || parsed.html?.replace(/<[^>]+>/g, '') || '';

      const match = await matchEnquiry({
        inReplyTo,
        refsHeader,
        fromEmail: fromAddress,
        subject,
      });

      if (!match) {
        console.log(`[IMAP] No enquiry match for UID ${msg.uid} from ${fromAddress} — skipping`);
        await imap.messageFlagsAdd({ uid: msg.uid }, ['\\Seen'], { uid: true });
        continue;
      }

      const result = await saveInboundMessage({
        enquiryId: match.enquiryId,
        fromEmail: fromAddress,
        toEmail: toAddress,
        subject,
        bodyText,
        messageId: msgId,
        inReplyTo,
        refsHeader,
        sentAt: parsed.date || new Date(),
        imapUid: msg.uid,
        imapUidValidity: Number(uidValidity),
      });

      if (result.duplicate) {
        console.log(`[IMAP] Duplicate UID ${msg.uid} (${result.reason}) — marking seen`);
      } else {
        console.log(`[IMAP] Saved inbound message UID ${msg.uid} → enquiry #${match.enquiryId} (matched by ${match.matchedBy})`);
      }

      await imap.messageFlagsAdd({ uid: msg.uid }, ['\\Seen'], { uid: true });
    } catch (err) {
      console.error(`[IMAP] Error processing UID ${msg.uid}:`, err.message);
    }
  }
}

async function runLoop() {
  if (!isConfigured()) {
    console.log('[IMAP] Worker not started: IMAP credentials not configured.');
    return;
  }

  while (running) {
    client = new ImapFlow({
      host: env.IMAP_HOST,
      port: env.IMAP_PORT,
      secure: env.IMAP_SECURE,
      auth: {
        user: env.IMAP_USER,
        pass: env.IMAP_PASS,
      },
      logger: false,
    });

    try {
      await client.connect();
      console.log('[IMAP] Connected to', env.IMAP_HOST);
      backoffMs = MIN_BACKOFF_MS; // reset on successful connection

      const lock = await client.getMailboxLock('INBOX');
      try {
        // Process any unseen messages that arrived before we connected
        await processUnseen(client);

        // IDLE loop — wait for new mail, then process
        while (running) {
          await client.idle();
          if (!running) break;
          await processUnseen(client);
        }
      } finally {
        lock.release();
      }

      await client.logout();
    } catch (err) {
      if (!running) break; // intentional shutdown

      console.error(`[IMAP] Connection error: ${err.message}. Reconnecting in ${backoffMs / 1000}s…`);
      try { await client.logout(); } catch (_) {}

      await new Promise((resolve) => {
        reconnectTimer = setTimeout(resolve, backoffMs);
      });
      reconnectTimer = null;
      backoffMs = Math.min(backoffMs * 2, MAX_BACKOFF_MS);
    }
  }

  console.log('[IMAP] Worker stopped.');
}

function startImapWorker() {
  if (!isConfigured()) {
    console.log('[IMAP] Skipping IMAP worker: IMAP_HOST/IMAP_USER/IMAP_PASS not set.');
    return;
  }
  if (running) return;
  running = true;
  runLoop().catch((err) => console.error('[IMAP] Fatal worker error:', err));
}

async function stopImapWorker() {
  running = false;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (client) {
    try { await client.logout(); } catch (_) {}
    client = null;
  }
  console.log('[IMAP] Shutdown requested.');
}

module.exports = { startImapWorker, stopImapWorker };
