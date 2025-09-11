// controllers/chatbotController.js
const { generateResponse } = require('../services/groqService');
const Message = require('../models/message');

async function handleChat(req, res) {
  try {
    const { message } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    const reply = await generateResponse(message);

    await Message.create({ text: message, reply }); // save conversation
    res.json({ reply });
  } catch (err) {
    // PRINT everything useful in terminal, and return readable JSON
    const details = err?.response?.data || err?.stack || String(err);
    console.error('chatbot error:', details);
    res.status(500).json({ error: err?.message || 'Internal Server Error', details });
  }
}

module.exports = { handleChat };
