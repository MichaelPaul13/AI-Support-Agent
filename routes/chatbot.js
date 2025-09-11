const express = require('express');
const router = express.Router();

const { handleChat } = require('../controllers/chatbotController');

// POST /api/chatbot
router.post('/', handleChat);

module.exports = router;
