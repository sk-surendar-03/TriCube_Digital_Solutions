const prisma = require('../config/prisma');
const { success, error } = require('../utils/response');
const { logActivity } = require('../services/activityLog');

const VALID_PLATFORMS = ['whatsapp', 'instagram', 'linkedin', 'facebook', 'youtube', 'x', 'github', 'threads'];

function normalizePlatform(raw) {
  const p = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  return p === 'twitter' ? 'x' : p;
}

function validateUrl(platform, rawUrl) {
  const url = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!url) return 'URL is required';

  if (platform === 'whatsapp') {
    const digitsOnly = url.replace(/[\s()-]/g, '').replace(/^\+/, '');
    if (/^\d{7,15}$/.test(digitsOnly)) {
      return null;
    }
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        return 'WhatsApp: use a valid https://wa.me/PHONENUMBER link or phone number';
      }
      if (parsed.hostname === 'wa.me' && /^\/\d{7,15}$/.test(parsed.pathname)) {
        return null;
      }
      if (parsed.hostname === 'api.whatsapp.com' && /^\d{7,15}$/.test(parsed.searchParams.get('phone') || '')) {
        return null;
      }
      return 'WhatsApp: use https://wa.me/PHONENUMBER format or 7–15 digit phone number';
    } catch {
      return 'WhatsApp: use https://wa.me/PHONENUMBER format or 7–15 digit phone number';
    }
  }

  try {
    const parsed = new URL(url);
    if ((parsed.protocol !== 'https:' && parsed.protocol !== 'http:') || !parsed.hostname) {
      return 'URL must start with https:// or http://';
    }
  } catch {
    return 'Invalid URL (include https://)';
  }
  return null;
}

async function getAll(req, res, next) {
  try {
    const links = await prisma.socialLink.findMany({ orderBy: { sortOrder: 'asc' } });
    return success(res, links);
  } catch (err) {
    next(err);
  }
}

async function upsertAll(req, res, next) {
  try {
    const { links } = req.body || {};
    if (!Array.isArray(links)) {
      return error(res, 'links array required', 400);
    }

    const seen = new Set();
    const sanitized = [];

    for (let i = 0; i < links.length; i += 1) {
      const link = links[i];
      if (!link || typeof link !== 'object') {
        return error(res, 'Invalid link item', 400);
      }
      const platform = normalizePlatform(link.platform);
      if (!VALID_PLATFORMS.includes(platform)) {
        return error(res, `Invalid platform: ${link.platform}`, 400);
      }
      if (seen.has(platform)) {
        return error(res, `Duplicate platform: ${platform}`, 400);
      }
      seen.add(platform);

      const url = typeof link.url === 'string' ? link.url.trim() : '';
      const isEnabled = Boolean(link.isEnabled);

      if (isEnabled || url) {
        const urlErr = validateUrl(platform, url);
        if (urlErr) return error(res, `${platform}: ${urlErr}`, 400);
      }

      sanitized.push({ platform, url, isEnabled, sortOrder: i });
    }

    const ops = sanitized.map((item) =>
      prisma.socialLink.upsert({
        where: { platform: item.platform },
        update: { url: item.url, isEnabled: item.isEnabled, sortOrder: item.sortOrder },
        create: item,
      })
    );
    if (ops.length > 0) {
      await prisma.$transaction(ops);
    }

    await logActivity(req.session.adminId, 'SOCIAL_LINKS_UPDATED', 'Social links updated', req.ip);

    const updated = await prisma.socialLink.findMany({ orderBy: { sortOrder: 'asc' } });
    return success(res, updated, 'Social links saved');
  } catch (err) {
    next(err);
  }
}

async function createOne(req, res, next) {
  try {
    const platform = normalizePlatform(req.body?.platform);
    const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    const isEnabled = req.body?.isEnabled === undefined ? true : Boolean(req.body.isEnabled);

    if (!VALID_PLATFORMS.includes(platform)) {
      return error(res, `Invalid platform. Supported: ${VALID_PLATFORMS.join(', ')}`, 400);
    }

    const existing = await prisma.socialLink.findUnique({ where: { platform } });
    if (existing) {
      return error(res, `${platform} already exists. Edit the existing entry instead.`, 409);
    }

    const urlErr = validateUrl(platform, url);
    if (urlErr) {
      return error(res, urlErr, 400);
    }

    const maxOrder = await prisma.socialLink.aggregate({ _max: { sortOrder: true } });
    const nextOrder = (maxOrder._max.sortOrder ?? -1) + 1;

    const created = await prisma.socialLink.create({
      data: { platform, url, isEnabled, sortOrder: nextOrder },
    });

    await logActivity(req.session.adminId, 'SOCIAL_LINK_ADDED', `Added social link: ${platform}`, req.ip);
    return success(res, created, 'Social media link added', 201);
  } catch (err) {
    next(err);
  }
}

async function updateOne(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return error(res, 'Invalid social link ID', 400);
    }

    const existing = await prisma.socialLink.findUnique({ where: { id } });
    if (!existing) {
      return error(res, 'Social link not found', 404);
    }

    const platform = req.body?.platform !== undefined ? normalizePlatform(req.body.platform) : existing.platform;
    if (!VALID_PLATFORMS.includes(platform)) {
      return error(res, `Invalid platform. Supported: ${VALID_PLATFORMS.join(', ')}`, 400);
    }

    if (platform !== existing.platform) {
      const collision = await prisma.socialLink.findUnique({ where: { platform } });
      if (collision) {
        return error(res, `${platform} already exists`, 409);
      }
    }

    const url = req.body?.url !== undefined ? (typeof req.body.url === 'string' ? req.body.url.trim() : '') : existing.url;
    const isEnabled = req.body?.isEnabled !== undefined ? Boolean(req.body.isEnabled) : existing.isEnabled;

    if (isEnabled || url) {
      const urlErr = validateUrl(platform, url);
      if (urlErr) return error(res, urlErr, 400);
    }

    const updated = await prisma.socialLink.update({
      where: { id },
      data: { platform, url, isEnabled },
    });

    await logActivity(req.session.adminId, 'SOCIAL_LINK_UPDATED', `Updated social link: ${platform}`, req.ip);
    return success(res, updated, 'Social media link updated');
  } catch (err) {
    next(err);
  }
}

async function removeOne(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return error(res, 'Invalid social link ID', 400);
    }

    const existing = await prisma.socialLink.findUnique({ where: { id } });
    if (!existing) {
      return error(res, 'Social link not found', 404);
    }

    await prisma.socialLink.delete({ where: { id } });
    await logActivity(req.session.adminId, 'SOCIAL_LINK_DELETED', `Deleted social link: ${existing.platform}`, req.ip);
    return success(res, null, 'Social media link deleted');
  } catch (err) {
    next(err);
  }
}

async function getPublic(req, res, next) {
  try {
    const links = await prisma.socialLink.findMany({
      where: { isEnabled: true },
      orderBy: { sortOrder: 'asc' },
      select: { id: true, platform: true, url: true, isEnabled: true, sortOrder: true },
    });
    return success(res, links.filter((l) => Boolean(l.url && l.url.trim())));
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, upsertAll, createOne, updateOne, removeOne, getPublic };
