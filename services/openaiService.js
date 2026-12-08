const OpenAI = require('openai');
const { requiredEnv } = require('../config/env');

async function generateWithOpenAI(messages) {
  const client = new OpenAI({ apiKey: requiredEnv('OPENAI_API_KEY') });
  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0.2,
    messages
  });
  return completion.choices[0].message.content.trim();
}

module.exports = { generateWithOpenAI };
