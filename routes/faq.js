// routes/faq.js
const express = require('express');
const router = express.Router();
const Faq = require('../models/faq');
const { requiredEnv } = require('../config/env');

function adminAuth(req,res,next){
  let expected;
  try {
    expected = requiredEnv('ADMIN_API_KEY');
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
  const k = req.header('X-Admin-Key') || req.header('x-admin-key');
  if (!k || k !== expected) {
    return res.status(401).json({ error: 'Admin auth required' });
  }
  next();
}

// List (tenant-scoped)
router.get('/', async (req,res) => {
  const tenantId = req.tenant?.key || 'public';
  const docs = await Faq.find({ tenantId }).sort({ createdAt: -1 }).lean();
  res.json(docs);
});

// Create (admin)
router.post('/', adminAuth, async (req,res) => {
  const tenantId = req.tenant?.key || 'public';
  const { question, answer, tags = [] } = req.body || {};
  if (!question || !answer) return res.status(400).json({ error: 'question and answer required' });
  const doc = await Faq.create({ tenantId, question, answer, tags });
  res.json(doc);
});

// Delete (admin)
router.delete('/:id', adminAuth, async (req,res) => {
  const tenantId = req.tenant?.key || 'public';
  await Faq.deleteOne({ _id: req.params.id, tenantId });
  res.json({ ok:true });
});

module.exports = router;
