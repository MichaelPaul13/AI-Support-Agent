// routes/chatbot.js
const express = require('express');
const router = express.Router();
const { handleChat } = require('../controllers/chatbotController');
const Faq = require('../models/faq');
const Message = require('../models/message');
const { usageLimiter } = require('../middleware/usage');
const { requiredEnv } = require('../config/env');

// POST /api/chatbot  (chat) — apply usage limit here
router.post('/', usageLimiter(), handleChat);

// ADMIN: add/update FAQ
router.post('/faq', adminCheck, async (req, res) => {
  try {
    const tenantId = req.tenantKey || 'default';
    const { question, answer, tags = [] } = req.body || {};
    if (!question || !answer) return res.status(400).json({ error: 'question & answer required' });

    const faq = await Faq.create({ tenantId, question, answer, tags });
    res.json({ ok: true, faq });
  } catch (err) {
    console.error('faq add error:', err);
    res.status(500).json({ error: 'Failed to save FAQ' });
  }
});

// ADMIN: list FAQs for a tenant
router.get('/faq/list', adminCheck, async (req, res) => {
  try {
    const tenantId = req.tenantKey || 'default';
    const rows = await Faq.find({ tenantId }).sort({ updatedAt: -1 }).lean();
    res.json(rows);
  } catch (err) {
    console.error('faq list error:', err);
    res.status(500).json({ error: 'Failed to list FAQs' });
  }
});

// ADMIN: delete an FAQ by id
router.delete('/faq/:id', adminCheck, async (req, res) => {
  try {
    const tenantId = req.tenantKey || 'default';
    const { id } = req.params;
    const out = await Faq.deleteOne({ _id: id, tenantId });
    res.json({ ok: true, deleted: out.deletedCount });
  } catch (err) {
    console.error('faq del error:', err);
    res.status(500).json({ error: 'Failed to delete FAQ' });
  }
});

// Chat history remains unchanged
router.get('/history', async (req, res) => {
  try {
    const tenantId = req.tenantKey || 'default';
    const docs = await Message.find({ tenantId })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();
    res.json(docs.reverse());
  } catch (err) {
    console.error('history error:', err);
    res.status(500).json({ error: 'Failed to load history' });
  }
});

function adminCheck(req, res, next) {
  let expected;
  try {
    expected = requiredEnv('ADMIN_API_KEY');
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
  if ((req.headers['x-admin-key'] || '') !== expected) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

module.exports = router;
