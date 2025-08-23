const express = require('express');
const router = express.Router();

const { handleChat } = require('../controllers/chatbotController');

// POST /api/chatbot
router.post('/', handleChat);

// IMPORTANT: export the router itself (NOT an object, NOT { router })
module.exports = router;
