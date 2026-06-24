const { GoogleGenerativeAI } = require('@google/generative-ai');

// Dedicated Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'missing-key');

module.exports = genAI;
