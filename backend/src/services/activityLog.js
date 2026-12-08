const prisma = require('../config/prisma');

async function logActivity(adminId, action, description = null, ipAddress = null) {
  try {
    await prisma.adminActivityLog.create({
      data: {
        adminId: adminId || null,
        action,
        description,
        ipAddress,
      },
    });
  } catch (err) {
    console.error('[ActivityLog] Failed to write log:', err.message);
  }
}

module.exports = { logActivity };
