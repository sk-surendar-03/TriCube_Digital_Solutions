require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const express = require('express');
const fs = require('fs');
const path = require('path');
const session = require('express-session');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');

const env = require('./config/env');
const { PrismaSessionStore, sessionCookieOptions } = require('./config/sessionStore');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const contactRoutes = require('./routes/contact');
const dashboardRoutes = require('./routes/dashboard');
const profileRoutes = require('./routes/profile');
const activityRoutes = require('./routes/activity');
const socialRoutes = require('./routes/social');
const promotionRoutes = require('./routes/promotion');
const clientRoutes = require('./routes/clients');
const { startImapWorker, stopImapWorker } = require('./services/imapWorker');

const app = express();

// Security headers
app.set('trust proxy', 1);
app.use(helmet());
app.use(compression());

// CORS
app.use(cors({
  origin: env.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Accept'],
}));

// Body parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Session
app.use(session({
  name: 'tricube.admin.sid',
  secret: env.SESSION_SECRET,
  store: new PrismaSessionStore(),
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    ...sessionCookieOptions,
    maxAge: env.SESSION_MAX_AGE_MS,
  },
}));

// Serve promotion uploaded images (cross-origin allowed for frontend)
const promoUploadsDir = path.join(__dirname, '../uploads/promotions');
if (!fs.existsSync(promoUploadsDir)) fs.mkdirSync(promoUploadsDir, { recursive: true });
app.use('/uploads/promotions', (req, res, next) => {
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(promoUploadsDir));

// Serve client logo uploaded images
const clientUploadsDir = path.join(__dirname, '../uploads/clients');
if (!fs.existsSync(clientUploadsDir)) fs.mkdirSync(clientUploadsDir, { recursive: true });
app.use('/uploads/clients', (req, res, next) => {
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(clientUploadsDir));

// Routes — Phase 1
app.use('/api/auth', authRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/activity-logs', activityRoutes);

// Routes — Phase 2
app.use('/api/social', socialRoutes);
app.use('/api/promotion', promotionRoutes);
app.use('/api/clients', clientRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ ok: true, env: env.NODE_ENV }));

// 404
app.use((req, res) => res.status(404).json({ ok: false, message: 'Not found' }));

// Error handler
app.use(errorHandler);

// Start
const server = app.listen(env.PORT, () => {
  console.log(`[TriCube API] Running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  startImapWorker();
});

function shutdown(signal) {
  console.log(`[TriCube API] ${signal} received — shutting down`);
  stopImapWorker().then(() => {
    server.close(() => process.exit(0));
  });
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = app;
