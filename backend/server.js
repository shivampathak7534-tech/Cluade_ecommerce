require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { getCacheStats, clearCache } = require('./src/middleware/cache');

const searchRouter = require('./src/routes/search');
const dealsRouter = require('./src/routes/deals');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── CORS ────────────────────────────────────────────────────────────────
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return cb(null, true);
    if (allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
}));

app.use(express.json());

// ─── RATE LIMITING ────────────────────────────────────────────────────────
// Global limiter: 100 requests per 15 minutes per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Stricter search limiter: 20 searches per 15 minutes
// (SerpAPI free tier = 100/month, so we're conservative)
const searchLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many searches. Please wait a moment.' },
});

app.use(globalLimiter);

// ─── REQUEST LOGGING ─────────────────────────────────────────────────────
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    const cached = res.getHeader('X-Cache') === 'HIT' ? '(cached)' : '';
    console.log(`${req.method} ${req.path} → ${res.statusCode} ${ms}ms ${cached}`);
  });
  next();
});

// ─── ROUTES ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  const keyConfigured = !!(process.env.SERPAPI_KEY && process.env.SERPAPI_KEY !== 'your_serpapi_key_here');
  res.json({
    status: 'ok',
    apiKeyConfigured: keyConfigured,
    uptime: Math.floor(process.uptime()),
    cache: getCacheStats(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/search', searchLimiter, searchRouter);
app.use('/api/deals', dealsRouter);

// Admin: clear cache (protect this in production)
app.post('/api/admin/clear-cache', (req, res) => {
  clearCache();
  res.json({ message: 'Cache cleared.' });
});

// ─── 404 ─────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found',
    available: [
      'GET /api/health',
      'GET /api/search?q=iphone+15&sort=price_asc',
      'GET /api/deals/trending',
      'GET /api/deals/category/:category',
    ],
  });
});

// ─── GLOBAL ERROR HANDLER ────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

// ─── START ───────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 DealHunter API running on http://localhost:${PORT}`);
  console.log(`🔑 SerpAPI key: ${process.env.SERPAPI_KEY ? 'configured ✅' : 'NOT SET ❌ — add to .env'}`);
  console.log(`🌍 CORS allowed: ${allowedOrigins.join(', ')}\n`);
});

module.exports = app;
