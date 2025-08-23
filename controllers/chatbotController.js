// controllers/chatbotController.js
const { generateResponse } = require('../services/groqService'); // or openaiService
const Message = require('../models/message');

async function handleChat(req, res) {
  try {
    const { message } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    const reply = await generateResponse(message);

    // Save to Mongo
    await Message.create({ text: message, reply });

    res.json({ reply });
  } catch (err) {
    console.error('chatbot error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}

module.exports = { handleChat };

