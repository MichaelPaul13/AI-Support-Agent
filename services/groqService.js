// services/groqService.js
const Groq = require('groq-sdk');
require('dotenv').config();

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function generateResponse(message) {
  if (!process.env.GROQ_API_KEY) throw new Error('Missing GROQ_API_KEY');

  // Try one of these if your account doesn’t have the other:
  const model = 'llama-3.1-8b-instant'; // alt: 'llama3-8b-8192'

  const completion = await client.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: 'You are the Component Technologies Support Bot. Be concise, helpful and professional.' },
      { role: 'user',   content: message }
    ],
    temperature: 0.3,
  });

  const text = completion.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error('Empty Groq response');
  return text;
}

module.exports = { generateResponse };
