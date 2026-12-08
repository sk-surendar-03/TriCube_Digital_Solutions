const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const prisma = require('../config/prisma');
const { success, error } = require('../utils/response');
const { logActivity } = require('../services/activityLog');

const PROMO_UPLOAD_DIR = path.join(__dirname, '../../uploads/promotions');
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
const ALLOWED_IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];

if (!fs.existsSync(PROMO_UPLOAD_DIR)) {
  fs.mkdirSync(PROMO_UPLOAD_DIR, { recursive: true });
}

function validateLogoUrl(rawUrl) {
  if (!rawUrl || !rawUrl.trim()) return null;
  const val = rawUrl.trim();
  if (val.startsWith('/assets/') || val.startsWith('/uploads/')) return null;
  try {
    const parsed = new URL(val);
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname) {
      return null;
    }
  } catch {}
  return 'Logo URL must be a valid https:// URL or a site/uploaded path (/uploads/... or /assets/...)';
}

function validatePromotionPayload(body) {
  const { isEnabled, heading, description, ctaLabel, ctaUrl, logoUrl, badgeText, scrollThreshold } = body || {};

  if (typeof heading !== 'string' || !heading.trim()) {
    return { err: 'Heading / Title is required' };
  }
  if (heading.trim().length > 200) {
    return { err: 'Heading must be 200 characters or fewer' };
  }
  if (typeof ctaLabel !== 'string' || !ctaLabel.trim()) {
    return { err: 'CTA button label is required' };
  }
  if (typeof ctaUrl !== 'string' || !ctaUrl.trim()) {
    return { err: 'Destination CTA URL is required' };
  }

  try {
    const parsedCta = new URL(ctaUrl.trim());
    if ((parsedCta.protocol !== 'http:' && parsedCta.protocol !== 'https:') || !parsedCta.hostname) {
      return { err: 'Destination CTA URL must start with https:// or http://' };
    }
  } catch {
    return { err: 'Invalid destination CTA URL (include https://)' };
  }

  const logoErr = validateLogoUrl(typeof logoUrl === 'string' ? logoUrl : '');
  if (logoErr) return { err: logoErr };

  const parsedThreshold = Number.parseInt(scrollThreshold ?? 300, 10);
  const safeThreshold = Number.isNaN(parsedThreshold) ? 300 : Math.max(0, parsedThreshold);

  return {
    data: {
      isEnabled: Boolean(isEnabled),
      heading: heading.trim(),
      description: typeof description === 'string' ? description.trim().slice(0, 500) : '',
      ctaLabel: ctaLabel.trim().slice(0, 100),
      ctaUrl: ctaUrl.trim().slice(0, 500),
      logoUrl: typeof logoUrl === 'string' && logoUrl.trim() ? logoUrl.trim().slice(0, 500) : null,
      badgeText: typeof badgeText === 'string' && badgeText.trim() ? badgeText.trim().slice(0, 50) : 'Featured',
      scrollThreshold: safeThreshold,
    },
  };
}

function makeSlug(rawSlug, heading) {
  const base = (rawSlug || heading || 'promo')
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'promo';
  return base;
}

async function ensureUniqueSlug(desiredSlug) {
  const existing = await prisma.promotion.findUnique({ where: { slug: desiredSlug } });
  if (!existing) return desiredSlug;
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${desiredSlug.slice(0, 90)}-${suffix}`;
}

async function cleanupOrphanPromoFile(logoUrl) {
  if (!logoUrl || !logoUrl.startsWith('/uploads/promotions/')) return;
  const filename = path.basename(logoUrl);
  const other = await prisma.promotion.findFirst({ where: { logoUrl } });
  if (other) return;
  const target = path.join(PROMO_UPLOAD_DIR, filename);
  if (fs.existsSync(target)) {
    fs.unlinkSync(target);
  }
}

async function list(req, res, next) {
  try {
    const promos = await prisma.promotion.findMany({ orderBy: { id: 'asc' } });
    return success(res, promos);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    // Support updating existing record if id is passed via POST /api/promotion
    if (req.body?.id) {
      req.params.id = String(req.body.id);
      return updateOne(req, res, next);
    }

    const { err, data } = validatePromotionPayload(req.body);
    if (err) return error(res, err, 400);

    const slug = await ensureUniqueSlug(makeSlug(req.body?.slug, data.heading));

    const promo = await prisma.promotion.create({
      data: { slug, ...data },
    });

    await logActivity(req.session.adminId, 'PROMOTION_CREATED', `Created promotion "${promo.heading}"`, req.ip);
    return success(res, promo, 'Promotion created', 201);
  } catch (err) {
    next(err);
  }
}

async function updateOne(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return error(res, 'Invalid promotion ID', 400);
    }

    const existing = await prisma.promotion.findUnique({ where: { id } });
    if (!existing) {
      return error(res, 'Promotion not found', 404);
    }

    const { err, data } = validatePromotionPayload(req.body);
    if (err) return error(res, err, 400);

    const updated = await prisma.promotion.update({
      where: { id },
      data,
    });

    if (existing.logoUrl && existing.logoUrl !== updated.logoUrl) {
      await cleanupOrphanPromoFile(existing.logoUrl).catch(() => {});
    }

    await logActivity(req.session.adminId, 'PROMOTION_UPDATED', `Updated promotion "${updated.heading}"`, req.ip);
    return success(res, updated, 'Promotion updated');
  } catch (err) {
    next(err);
  }
}

async function toggleStatus(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return error(res, 'Invalid promotion ID', 400);
    }

    const existing = await prisma.promotion.findUnique({ where: { id } });
    if (!existing) {
      return error(res, 'Promotion not found', 404);
    }

    const isEnabled = req.body?.isEnabled !== undefined ? Boolean(req.body.isEnabled) : !existing.isEnabled;
    const updated = await prisma.promotion.update({
      where: { id },
      data: { isEnabled },
    });

    await logActivity(
      req.session.adminId,
      'PROMOTION_UPDATED',
      `${isEnabled ? 'Enabled' : 'Disabled'} promotion "${updated.heading}"`,
      req.ip
    );
    return success(res, updated, `Promotion ${isEnabled ? 'enabled' : 'disabled'}`);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return error(res, 'Invalid promotion ID', 400);
    }

    const existing = await prisma.promotion.findUnique({ where: { id } });
    if (!existing) {
      return error(res, 'Promotion not found', 404);
    }

    await prisma.promotion.delete({ where: { id } });
    await cleanupOrphanPromoFile(existing.logoUrl).catch(() => {});

    await logActivity(req.session.adminId, 'PROMOTION_DELETED', `Deleted promotion "${existing.heading}"`, req.ip);
    return success(res, null, 'Promotion deleted');
  } catch (err) {
    next(err);
  }
}

async function uploadImage(req, res, next) {
  try {
    if (!req.file) {
      return error(res, 'No image file uploaded', 400);
    }
    const url = `/uploads/promotions/${req.file.filename}`;
    await logActivity(req.session.adminId, 'PROMOTION_IMAGE_UPLOADED', `Uploaded promotion image: ${req.file.originalname}`, req.ip);
    return success(res, {
      url,
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
    }, 'Image uploaded', 201);
  } catch (err) {
    next(err);
  }
}

async function trackEvent(req, res, next) {
  try {
    const { slug, id, event } = req.body || {};
    const eventMap = {
      impression: 'impressions',
      impressions: 'impressions',
      click: 'clicks',
      clicks: 'clicks',
      dismissal: 'dismissals',
      dismissals: 'dismissals',
    };
    const field = eventMap[event];
    if (!field) {
      return error(res, 'Invalid event', 400);
    }

    let where = null;
    if (id !== undefined && id !== null && Number.isInteger(Number(id))) {
      where = { id: Number(id) };
    } else if (typeof slug === 'string' && slug.trim()) {
      where = { slug: slug.trim() };
    } else {
      where = { slug: 'skillup' };
    }

    const result = await prisma.promotion.updateMany({
      where,
      data: { [field]: { increment: 1 } },
    });

    if (result.count === 0) {
      return error(res, 'Promotion not found', 404);
    }

    return success(res, null, 'Event tracked');
  } catch (err) {
    next(err);
  }
}

async function getPublic(req, res, next) {
  try {
    const promos = await prisma.promotion.findMany({
      where: { isEnabled: true },
      orderBy: { id: 'asc' },
    });
    return success(res, promos);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  list,
  create,
  updateOne,
  toggleStatus,
  remove,
  uploadImage,
  trackEvent,
  getPublic,
  PROMO_UPLOAD_DIR,
  ALLOWED_IMAGE_MIME,
  ALLOWED_IMAGE_EXT,
  MAX_IMAGE_SIZE,
};
