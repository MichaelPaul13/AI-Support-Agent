// services/groqService.js
const Groq = require('groq-sdk');
require('dotenv').config();

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function generateResponse(userMessage, { tenantId = 'default' } = {}) {
  const completion = await client.chat.completions.create({
    model: 'llama-3.1-8b-instant', // fast & cheap
    messages: [
      {
        role: 'system',
        content:
          `You are a helpful, concise support bot for tenant "${tenantId}".` +
          ` If you give instructions, use short steps.`
      },
      { role: 'user', content: userMessage }
    ],
    temperature: 0.2
  });
  return completion.choices[0].message.content;
}

module.exports = { generateResponse };
