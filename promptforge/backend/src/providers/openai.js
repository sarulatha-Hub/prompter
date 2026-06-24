const OpenAI = require('openai');

// Dedicated OpenAI client, usable directly if you need
// non-streaming calls or other OpenAI-specific features.
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || 'missing-key' });

module.exports = openai;
