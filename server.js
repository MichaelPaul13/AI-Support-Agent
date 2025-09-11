// ===== imports (top of file) =====
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const pino = require('pino');
const path = require('path');
require('dotenv').config();

// ===== app creation =====
const app = express();
const port = process.env.PORT || 5000;
const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

// ===== security & middleware (before routes) =====
app.use(helmet());

// CORS: allow Local dev + optional prod frontend via env FRONTEND_ORIGIN
const allowedOrigins = new Set(
  [
    'http://localhost:5000',
    'http://127.0.0.1:5000',
    process.env.FRONTEND_ORIGIN // e.g. https://support.yourdomain.com
  ].filter(Boolean)
);

// If no FRONTEND_ORIGIN set, default to permissive for local testing.
app.use(
  cors((req, cb) => {
    const o = req.header('Origin');
    if (!o) return cb(null, true);
    if (allowedOrigins.has(o)) return cb(null, true);
    return cb(null, true); // <- relax during dev. Tighten to: cb(new Error('Not allowed by CORS'))
  })
);

// rate limit: protect /api/* endpoints (tune to your needs)
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60,             // 60 requests / minute / IP
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api/', apiLimiter);

// JSON body parser
app.use(express.json());

// serve the static UI in /public (public/index.html)
app.use(express.static(path.join(__dirname, 'public')));

// ===== MongoDB connect =====
mongoose
  .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
  .then(() => logger.info('✅ Connected to MongoDB Atlas'))
  .catch((err) => {
    logger.error({ err }, '❌ MongoDB connection error');
    process.exit(1);
  });

// ===== simple health check =====
// When you visit http://localhost:5000/, this will render public/index.html automatically.
// This route just confirms the backend is alive if you want plain text:
app.get('/health', (_req, res) => {
  res.send('AI Support Bot backend is running');
});

// ===== routes =====
const chatbotRoutes = require('./routes/chatbot');
app.use('/api/chatbot', chatbotRoutes);

// Chat history (GET /api/history?threadId=xyz) — newest last
const Message = require('./models/message');
app.get('/api/history', async (req, res) => {
  try {
    const threadId = (req.query.threadId || 'default').toString();
    const docs = await Message.find({ threadId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json(docs.reverse());
  } catch (err) {
    logger.error({ err }, 'history error');
    res.status(500).json({ error: 'Failed to load history' });
  }
});

// Feedback (thumbs up/down on a message)
app.post('/api/feedback', async (req, res) => {
  try {
    const { id, rating } = req.body || {};
    if (!id || !['up', 'down', null].includes(rating))
      return res.status(400).json({ error: 'Bad input' });
    await Message.findByIdAndUpdate(id, { rating });
    res.json({ ok: true });
  } catch (err) {
    logger.error({ err }, 'feedback error');
    res.status(500).json({ error: 'Failed to save feedback' });
  }
});

// Daily metrics
app.get('/api/metrics/daily', async (_req, res) => {
  try {
    const r = await Message.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          msgs: { $sum: 1 },
          downs: {
            $sum: { $cond: [{ $eq: ['$rating', 'down'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    res.json(r);
  } catch (err) {
    logger.error({ err }, 'metrics error');
    res.status(500).json({ error: 'Failed to fetch metrics' });
  }
});

// ===== start =====
app.listen(port, () => {
  logger.info(`🚀 Server running on http://localhost:${port}`);
});
