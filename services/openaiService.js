const OpenAI = require('openai');
require('dotenv').config();

const apiKey = process.env.OPENAI_API_KEY;
const client = apiKey ? new OpenAI({ apiKey }) : null;

async function generateWithOpenAI(messages) {
  if (!client) throw new Error('OPENAI_API_KEY not set');
  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0.2,
    messages
  });
  return completion.choices[0].message.content.trim();
}

module.exports = { generateWithOpenAI };
