const prisma = require('../config/prisma');
const { success } = require('../utils/response');

async function summary(req, res, next) {
  try {
    const [total, byStatus, recent] = await Promise.all([
      prisma.contactEnquiry.count(),
      prisma.contactEnquiry.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
      prisma.contactEnquiry.findMany({
        orderBy: { submittedAt: 'desc' },
        take: 5,
        select: { id: true, fullName: true, enquiryType: true, status: true, submittedAt: true },
      }),
    ]);

    const statusMap = {};
    byStatus.forEach(({ status, _count }) => {
      statusMap[status] = _count.status;
    });

    return success(res, {
      total,
      byStatus: {
        New: statusMap['New'] || 0,
        Contacted: statusMap['Contacted'] || 0,
        'In Progress': statusMap['In Progress'] || 0,
        Converted: statusMap['Converted'] || 0,
        Closed: statusMap['Closed'] || 0,
      },
      recentEnquiries: recent,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { summary };
