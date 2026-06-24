const OpenAI = require('openai');
const Groq = require('groq-sdk');
const Anthropic = require('@anthropic-ai/sdk');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize each AI client with its API key.
// If a key is missing, the client is still created but calls to it will fail
// gracefully inside streamFromProvider's try/catch below.
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || 'missing-key' });
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || 'missing-key' });
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY || 'missing-key' });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'missing-key');

// Main gateway function — takes provider name, messages, and a write stream
const streamFromProvider = async (provider, messages, res) => {
  // Set headers so browser knows to expect a stream
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  // Flush headers immediately so the client starts listening for events
  if (typeof res.flushHeaders === 'function') res.flushHeaders();

  try {
    if (provider === 'openai') {
      // Create a streaming chat completion
      const stream = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages,
        stream: true, // Enable streaming
      });

      // For each chunk received, send it to the frontend
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || '';
        if (text) {
          // SSE format: "data: {text}\n\n"
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }
    } else if (provider === 'groq') {
      const stream = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages,
        stream: true,
      });

      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || '';
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }
    } else if (provider === 'claude') {
      const stream = await anthropic.messages.stream({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        messages,
      });

      for await (const chunk of stream) {
        // Claude uses a different event structure
        if (chunk.type === 'content_block_delta') {
          const text = chunk.delta?.text || '';
          if (text) {
            res.write(`data: ${JSON.stringify({ text })}\n\n`);
          }
        }
      }
    } else if (provider === 'gemini') {
      const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
      });

      // Convert messages to Gemini format
      const geminiMessages = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const result = await model.generateContentStream({
        contents: geminiMessages,
      });

      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }
    } else {
      // If provider not found
      res.write(`data: ${JSON.stringify({ text: 'Provider not supported.' })}\n\n`);
    }

    // Tell the frontend the stream is done
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    // Send error to frontend as a stream event
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.end();
  }
};

module.exports = { streamFromProvider };
