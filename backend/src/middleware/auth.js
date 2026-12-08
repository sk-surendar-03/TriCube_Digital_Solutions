const prisma = require('../config/prisma');
const { sessionCookieOptions } = require('../config/sessionStore');
const { error } = require('../utils/response');

async function requireAuth(req, res, next) {
  try {
    if (!req.session || !req.session.adminId) {
      return error(res, 'Unauthorized', 401);
    }

    const admin = await prisma.adminUser.findUnique({
      where: { id: req.session.adminId },
      select: { id: true, username: true, email: true, fullName: true, role: true, isActive: true, createdAt: true },
    });

    if (!admin || !admin.isActive) {
      req.session.destroy(() => {});
      res.clearCookie('tricube.admin.sid', sessionCookieOptions);
      return error(res, 'Unauthorized', 401);
    }

    req.admin = admin;
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { requireAuth };
