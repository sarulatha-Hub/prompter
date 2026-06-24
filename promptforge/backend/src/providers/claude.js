const Anthropic = require('@anthropic-ai/sdk');

// Dedicated Anthropic (Claude) client
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY || 'missing-key' });

module.exports = anthropic;
