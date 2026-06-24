const Groq = require('groq-sdk');

// Dedicated Groq client (fast Llama inference)
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || 'missing-key' });

module.exports = groq;
