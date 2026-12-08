const argon2 = require('argon2');
const prisma = require('../config/prisma');
const { success, error } = require('../utils/response');
const { logActivity } = require('../services/activityLog');

async function getProfile(req, res, next) {
  try {
    const admin = await prisma.adminUser.findUnique({
      where: { id: req.session.adminId },
      select: { id: true, username: true, email: true, fullName: true, role: true, createdAt: true, updatedAt: true },
    });
    if (!admin) return error(res, 'Not found', 404);
    return success(res, admin);
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { fullName, email } = req.body;
    if (!fullName || !fullName.trim()) return error(res, 'Full name is required', 400);
    if (!email || !email.trim()) return error(res, 'Email is required', 400);

    const existing = await prisma.adminUser.findFirst({
      where: { email: email.trim().toLowerCase(), NOT: { id: req.session.adminId } },
    });
    if (existing) return error(res, 'Email already in use', 409);

    const admin = await prisma.adminUser.update({
      where: { id: req.session.adminId },
      data: { fullName: fullName.trim(), email: email.trim().toLowerCase() },
      select: { id: true, username: true, email: true, fullName: true, role: true },
    });

    logActivity(req.session.adminId, 'PROFILE_UPDATED', 'Admin profile updated', req.ip);
    return success(res, admin, 'Profile updated');
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return error(res, 'Both passwords are required', 400);
    if (newPassword.length < 8) return error(res, 'New password must be at least 8 characters', 400);

    const admin = await prisma.adminUser.findUnique({ where: { id: req.session.adminId } });
    if (!admin) return error(res, 'Not found', 404);

    const valid = await argon2.verify(admin.passwordHash, currentPassword);
    if (!valid) return error(res, 'Current password is incorrect', 401);

    const passwordHash = await argon2.hash(newPassword, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });

    await prisma.adminUser.update({
      where: { id: req.session.adminId },
      data: { passwordHash },
    });

    logActivity(req.session.adminId, 'PASSWORD_CHANGED', 'Admin changed password', req.ip);

    // Invalidate current session so other sessions (if any) are unaffected — regenerate
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.adminId = admin.id;
      req.session.adminUsername = admin.username;
      return success(res, null, 'Password changed successfully');
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile, updateProfile, changePassword };
