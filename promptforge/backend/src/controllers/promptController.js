const Prompt = require('../models/Prompt');
const OpenAI = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || 'missing-key' });

// System instructions that turn a rough idea into a polished prompt
const OPTIMIZER_SYSTEM_PROMPT = `You are a prompt engineering expert. Given a rough idea from a user
and the AI model they intend to use, rewrite their idea into a clear, detailed,
well-structured prompt that will get the best possible results from that model.
Return ONLY the improved prompt text, with no preamble or explanation.`;

// OPTIMIZE PROMPT: POST /api/prompt/optimize
const optimizePrompt = async (req, res) => {
  try {
    const { idea, targetModel = 'chatgpt' } = req.body;

    if (!idea || !idea.trim()) {
      return res.status(400).json({ message: 'Please provide an idea to optimize' });
    }

    // Ask the AI to turn the rough idea into an optimized prompt
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: OPTIMIZER_SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Target model: ${targetModel}\nRough idea: ${idea}`,
        },
      ],
    });

    const optimizedPrompt = completion.choices[0]?.message?.content?.trim() || '';

    // Save it to the user's history
    const saved = await Prompt.create({
      userId: req.user.id,
      rawIdea: idea,
      optimizedPrompt,
      targetModel,
    });

    res.status(201).json({ success: true, prompt: saved });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL SAVED PROMPTS: GET /api/prompt
const getPrompts = async (req, res) => {
  try {
    const prompts = await Prompt.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
    });
    res.status(200).json({ success: true, prompts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE A SAVED PROMPT: DELETE /api/prompt/:id
const deletePrompt = async (req, res) => {
  try {
    const prompt = await Prompt.findByPk(req.params.id);

    if (!prompt) {
      return res.status(404).json({ message: 'Prompt not found' });
    }

    if (prompt.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await prompt.destroy();
    res.status(200).json({ success: true, message: 'Prompt deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// TOGGLE FAVORITE: PATCH /api/prompt/:id/favorite
const toggleFavorite = async (req, res) => {
  try {
    const prompt = await Prompt.findByPk(req.params.id);

    if (!prompt) {
      return res.status(404).json({ message: 'Prompt not found' });
    }

    if (prompt.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    prompt.isFavorite = !prompt.isFavorite;
    await prompt.save();

    res.status(200).json({ success: true, prompt });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { optimizePrompt, getPrompts, deletePrompt, toggleFavorite };
