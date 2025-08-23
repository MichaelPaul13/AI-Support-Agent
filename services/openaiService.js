const OpenAI = require('openai');
require('dotenv').config();

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function generateResponse(message) {
  // Optional: quick mock for testing without hitting the API
  if (process.env.MOCK_AI === 'true') {
    return `MOCK REPLY to: "${message}"`;
  }

  try {
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',          // small, cheaper model
      temperature: 0.3,
      messages: [
        { role: 'system', content: 'You are Computech Technologies Support Bot. Be concise, helpful and professional.' },
        { role: 'user', content: message }
      ],
    });

    return completion.choices[0].message.content;
  } catch (err) {
    // Log details to the server for debugging
    console.error('OpenAI error:', err.status, err.message, err.response?.data);
    // Return a friendly message to the client
    return 'Sorry, I could not reach the AI service right now. Please try again later.';
  }
}

module.exports = { generateResponse };

