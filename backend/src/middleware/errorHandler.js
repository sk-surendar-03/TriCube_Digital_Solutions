const { NODE_ENV } = require('../config/env');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  const message = status < 500 ? err.message : 'Internal server error';

  if (NODE_ENV !== 'test') {
    console.error(`[ERROR] ${req.method} ${req.path} — ${err.message}`);
    if (status >= 500) console.error(err.stack);
  }

  res.status(status).json({ ok: false, message });
}

module.exports = errorHandler;
