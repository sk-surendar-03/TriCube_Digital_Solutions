const session = require('express-session');
const prisma = require('./prisma');
const env = require('./env');

const sessionCookieOptions = {
  path: '/',
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: env.NODE_ENV === 'production' ? 'strict' : 'lax',
};

/**
 * Express-session store backed by the MariaDB `admin_sessions` table via Prisma.
 * Persists authenticated admin sessions across backend restarts.
 */
class PrismaSessionStore extends session.Store {
  constructor(options = {}) {
    super(options);
    const cleanupMs = options.cleanupIntervalMs || 15 * 60 * 1000;
    this._cleanupTimer = setInterval(() => {
      prisma.adminSession
        .deleteMany({ where: { expiresAt: { lt: new Date() } } })
        .catch(() => {});
    }, cleanupMs);
    if (typeof this._cleanupTimer.unref === 'function') {
      this._cleanupTimer.unref();
    }
  }

  _getExpiresAt(sess) {
    if (sess?.cookie?.expires) {
      return new Date(sess.cookie.expires);
    }
    const maxAge = typeof sess?.cookie?.maxAge === 'number'
      ? sess.cookie.maxAge
      : env.SESSION_MAX_AGE_MS;
    return new Date(Date.now() + maxAge);
  }

  get(sid, callback) {
    prisma.adminSession
      .findUnique({ where: { id: sid } })
      .then((row) => {
        if (!row) return callback(null, null);
        if (row.expiresAt <= new Date()) {
          return prisma.adminSession
            .deleteMany({ where: { id: sid } })
            .then(() => callback(null, null))
            .catch(() => callback(null, null));
        }
        try {
          const parsed = JSON.parse(row.data);
          return callback(null, parsed);
        } catch (parseErr) {
          return callback(parseErr);
        }
      })
      .catch((err) => callback(err));
  }

  set(sid, sess, callback = () => {}) {
    const adminId = sess?.adminId;
    if (!adminId) {
      return callback(null);
    }
    const expiresAt = this._getExpiresAt(sess);
    const data = JSON.stringify(sess);

    prisma.adminSession
      .upsert({
        where: { id: sid },
        update: { adminId, data, expiresAt },
        create: { id: sid, adminId, data, expiresAt },
      })
      .then(() => callback(null))
      .catch((err) => callback(err));
  }

  destroy(sid, callback = () => {}) {
    prisma.adminSession
      .deleteMany({ where: { id: sid } })
      .then(() => callback(null))
      .catch((err) => callback(err));
  }

  touch(sid, sess, callback = () => {}) {
    const adminId = sess?.adminId;
    if (!adminId) {
      return callback(null);
    }
    const expiresAt = this._getExpiresAt(sess);
    const data = JSON.stringify(sess);

    prisma.adminSession
      .updateMany({
        where: { id: sid },
        data: { expiresAt, data },
      })
      .then(() => callback(null))
      .catch((err) => callback(err));
  }
}

module.exports = { PrismaSessionStore, sessionCookieOptions };
