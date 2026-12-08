const argon2 = require('argon2');
const prisma = require('../config/prisma');
const { sessionCookieOptions } = require('../config/sessionStore');
const { success, error } = require('../utils/response');
const { logActivity } = require('../services/activityLog');

async function login(req, res, next) {
  try {
    const { username, password } = req.body || {};

    if (typeof username !== 'string' || typeof password !== 'string') {
      return error(res, 'Username and password are required', 400);
    }

    const identifier = username.trim();
    if (!identifier || !password) {
      return error(res, 'Username and password are required', 400);
    }

    const admin = await prisma.adminUser.findFirst({
      where: {
        OR: [{ username: identifier }, { email: identifier.toLowerCase() }],
        isActive: true,
      },
    });

    if (!admin) {
      await logActivity(null, 'LOGIN_FAILED', `Failed login attempt: ${identifier.slice(0, 100)}`, req.ip);
      return error(res, 'Invalid credentials', 401);
    }

    const valid = await argon2.verify(admin.passwordHash, password);
    if (!valid) {
      await logActivity(admin.id, 'LOGIN_FAILED', 'Invalid password', req.ip);
      return error(res, 'Invalid credentials', 401);
    }

    req.session.regenerate((err) => {
      if (err) return next(err);

      req.session.adminId = admin.id;
      req.session.adminUsername = admin.username;

      req.session.save(async (saveErr) => {
        if (saveErr) return next(saveErr);

        await logActivity(admin.id, 'LOGIN', 'Admin logged in', req.ip);

        return success(res, {
          id: admin.id,
          username: admin.username,
          email: admin.email,
          fullName: admin.fullName,
          role: admin.role,
        }, 'Login successful');
      });
    });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  const adminId = req.session?.adminId || null;
  if (!req.session) {
    res.clearCookie('tricube.admin.sid', sessionCookieOptions);
    return success(res, null, 'Logged out');
  }

  req.session.destroy(async (err) => {
    if (err) return next(err);
    res.clearCookie('tricube.admin.sid', sessionCookieOptions);
    if (adminId) {
      await logActivity(adminId, 'LOGOUT', 'Admin logged out', req.ip);
    }
    return success(res, null, 'Logged out');
  });
}

async function me(req, res, next) {
  try {
    const admin = await prisma.adminUser.findFirst({
      where: { id: req.session.adminId, isActive: true },
      select: { id: true, username: true, email: true, fullName: true, role: true, createdAt: true },
    });
    if (!admin) return error(res, 'Unauthorized', 401);
    return success(res, admin);
  } catch (err) {
    next(err);
  }
}

module.exports = { login, logout, me };
