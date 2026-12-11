'use strict';
const path = require('path');
const fs = require('fs');
const prisma = require('../config/prisma');
const { success, error } = require('../utils/response');
const { logActivity } = require('../services/activityLog');

const CLIENT_UPLOAD_DIR = path.join(__dirname, '../../uploads/clients');
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
const ALLOWED_IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];

if (!fs.existsSync(CLIENT_UPLOAD_DIR)) {
  fs.mkdirSync(CLIENT_UPLOAD_DIR, { recursive: true });
}

function safeDeleteFile(fileUrl) {
  if (!fileUrl || !fileUrl.startsWith('/uploads/clients/')) return;
  const filename = path.basename(fileUrl);
  const filepath = path.join(CLIENT_UPLOAD_DIR, filename);
  try {
    if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
  } catch (_) {}
}

function validateClientPayload(body) {
  const { name, logoUrl, websiteUrl } = body || {};

  if (typeof name !== 'string' || !name.trim()) {
    return { err: 'Company name is required' };
  }
  if (name.trim().length > 150) {
    return { err: 'Company name must be 150 characters or fewer' };
  }
  if (typeof logoUrl !== 'string' || !logoUrl.trim()) {
    return { err: 'Logo URL or uploaded image is required' };
  }
  if (logoUrl.trim().length > 500) {
    return { err: 'Logo URL must be 500 characters or fewer' };
  }
  if (websiteUrl && typeof websiteUrl === 'string' && websiteUrl.trim()) {
    try {
      const parsed = new URL(websiteUrl.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return { err: 'Website URL must start with http:// or https://' };
      }
    } catch {
      return { err: 'Website URL is not a valid URL' };
    }
  }
  return {};
}

// GET /api/clients/public
async function getPublic(req, res, next) {
  try {
    const clients = await prisma.clientLogo.findMany({
      where: { isEnabled: true },
      orderBy: { sortOrder: 'asc' },
      select: { id: true, name: true, logoUrl: true, websiteUrl: true, altText: true },
    });
    return success(res, clients);
  } catch (err) {
    return next(err);
  }
}

// GET /api/clients
async function list(req, res, next) {
  try {
    const clients = await prisma.clientLogo.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    return success(res, clients);
  } catch (err) {
    return next(err);
  }
}

// POST /api/clients
async function create(req, res, next) {
  const { err } = validateClientPayload(req.body);
  if (err) return error(res, err, 400);
  try {
    const { name, logoUrl, websiteUrl, altText, isEnabled, sortOrder } = req.body;
    const maxOrder = await prisma.clientLogo.aggregate({ _max: { sortOrder: true } });
    const nextOrder = typeof sortOrder === 'number' ? sortOrder : (maxOrder._max.sortOrder ?? 0) + 1;
    const client = await prisma.clientLogo.create({
      data: {
        name: name.trim(),
        logoUrl: logoUrl.trim(),
        websiteUrl: websiteUrl?.trim() || null,
        altText: altText?.trim() || null,
        isEnabled: isEnabled !== false,
        sortOrder: nextOrder,
      },
    });
    await logActivity(req.session.adminId, 'CLIENT_CREATE', `Created client: ${client.name}`, req.ip);
    return success(res, client, 'Client created', 201);
  } catch (err) {
    return next(err);
  }
}

// PUT /api/clients/:id
async function updateOne(req, res, next) {
  const id = parseInt(req.params.id, 10);
  if (!id) return error(res, 'Invalid ID', 400);
  const { err } = validateClientPayload(req.body);
  if (err) return error(res, err, 400);
  try {
    const existing = await prisma.clientLogo.findUnique({ where: { id } });
    if (!existing) return error(res, 'Client not found', 404);

    const { name, logoUrl, websiteUrl, altText, isEnabled, sortOrder } = req.body;

    // If logo URL changed and old one was an upload, delete old file
    if (existing.logoUrl !== logoUrl.trim() && existing.logoUrl.startsWith('/uploads/clients/')) {
      safeDeleteFile(existing.logoUrl);
    }

    const updated = await prisma.clientLogo.update({
      where: { id },
      data: {
        name: name.trim(),
        logoUrl: logoUrl.trim(),
        websiteUrl: websiteUrl?.trim() || null,
        altText: altText?.trim() || null,
        isEnabled: isEnabled !== false,
        sortOrder: typeof sortOrder === 'number' ? sortOrder : existing.sortOrder,
      },
    });
    await logActivity(req.session.adminId, 'CLIENT_UPDATE', `Updated client: ${updated.name}`, req.ip);
    return success(res, updated);
  } catch (err) {
    return next(err);
  }
}

// PATCH /api/clients/:id/status
async function toggleStatus(req, res, next) {
  const id = parseInt(req.params.id, 10);
  if (!id) return error(res, 'Invalid ID', 400);
  try {
    const existing = await prisma.clientLogo.findUnique({ where: { id } });
    if (!existing) return error(res, 'Client not found', 404);
    const updated = await prisma.clientLogo.update({
      where: { id },
      data: { isEnabled: !existing.isEnabled },
    });
    await logActivity(req.session.adminId, 'CLIENT_STATUS', `${updated.isEnabled ? 'Enabled' : 'Disabled'} client: ${updated.name}`, req.ip);
    return success(res, updated);
  } catch (err) {
    return next(err);
  }
}

// PUT /api/clients/reorder
async function reorder(req, res, next) {
  const items = req.body;
  if (!Array.isArray(items)) return error(res, 'Expected array of {id, sortOrder}', 400);
  try {
    await Promise.all(
      items.map(({ id, sortOrder }) =>
        prisma.clientLogo.update({ where: { id: parseInt(id, 10) }, data: { sortOrder } })
      )
    );
    await logActivity(req.session.adminId, 'CLIENT_REORDER', `Reordered ${items.length} clients`, req.ip);
    return success(res, { ok: true });
  } catch (err) {
    return next(err);
  }
}

// POST /api/clients/upload
async function uploadImage(req, res) {
  if (!req.file) return error(res, 'No file uploaded', 400);
  const url = `/uploads/clients/${req.file.filename}`;
  return success(res, { url });
}

// DELETE /api/clients/:id
async function remove(req, res, next) {
  const id = parseInt(req.params.id, 10);
  if (!id) return error(res, 'Invalid ID', 400);
  try {
    const existing = await prisma.clientLogo.findUnique({ where: { id } });
    if (!existing) return error(res, 'Client not found', 404);
    await prisma.clientLogo.delete({ where: { id } });
    safeDeleteFile(existing.logoUrl);
    await logActivity(req.session.adminId, 'CLIENT_DELETE', `Deleted client: ${existing.name}`, req.ip);
    return success(res, { ok: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getPublic,
  list,
  create,
  updateOne,
  toggleStatus,
  reorder,
  uploadImage,
  remove,
  CLIENT_UPLOAD_DIR,
  ALLOWED_IMAGE_MIME,
  ALLOWED_IMAGE_EXT,
  MAX_IMAGE_SIZE,
};
