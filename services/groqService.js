// services/groqService.js
const Groq = require('groq-sdk');
require('dotenv').config();

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Tiny helper that calls Groq chat completions
async function generateResponse(message) {
  const completion = await client.chat.completions.create({
    // good fast models: 'llama-3.1-8b-instant' or 'llama3-70b-8192'
    model: 'llama-3.1-8b-instant',
    messages: [
      { role: 'system', content: 'You are Compuent Technologies Support Bot. Be concise, helpful and professional.' },
      { role: 'user',   content: message }
    ],
    temperature: 0.3
  });
  return completion.choices[0].message.content;
}

module.exports = { generateResponse };
