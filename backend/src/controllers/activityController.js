const prisma = require('../config/prisma');
const { success } = require('../utils/response');

async function list(req, res, next) {
  try {
    const { page = '1', limit = '30', action } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10));
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * pageSize;

    const where = {};
    if (action) where.action = action;

    const [total, items] = await Promise.all([
      prisma.adminActivityLog.count({ where }),
      prisma.adminActivityLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
        include: { admin: { select: { fullName: true, username: true } } },
      }),
    ]);

    return success(res, {
      items,
      pagination: { page: pageNum, limit: pageSize, total, totalPages: Math.ceil(total / pageSize) },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { list };
