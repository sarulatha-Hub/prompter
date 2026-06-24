const Chat = require('../models/Chat');
const Message = require('../models/Message');
const { streamFromProvider } = require('../providers');

// SEND MESSAGE & STREAM RESPONSE: POST /api/chat/send
const sendMessage = async (req, res) => {
  try {
    const { chatId, message, provider = 'openai' } = req.body;
    const userId = req.user.id;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Message content is required' });
    }

    let chat;

    // If chatId given, load existing chat. Otherwise create new one.
    if (chatId) {
      chat = await Chat.findByPk(chatId);
      if (!chat || chat.userId !== userId) {
        return res.status(404).json({ message: 'Chat not found' });
      }
    } else {
      chat = await Chat.create({
        userId,
        provider,
        title: message.slice(0, 50), // Use first 50 chars as title
      });
    }

    // Add user's message to chat history (its own row now, not an embedded array)
    await Message.create({ chatId: chat.id, role: 'user', content: message });

    // Load full message history for this chat, oldest first, to send to the AI
    const history = await Message.findAll({
      where: { chatId: chat.id },
      order: [['createdAt', 'ASC']],
    });

    // Format messages for AI providers (they all want this format)
    const formattedMessages = history.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // Let the frontend know which chat this stream belongs to
    // (useful when a brand-new chat was just created)
    res.setHeader('X-Chat-Id', chat.id.toString());

    // Start streaming from the selected AI provider
    // This function handles sending the stream to res (response)
    await streamFromProvider(provider, formattedMessages, res);

    // NOTE: We can't easily save the assistant response here
    // because it's streamed. We handle that in the frontend
    // via a separate "save message" API call after streaming.
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// SAVE ASSISTANT RESPONSE: POST /api/chat/save-response
const saveResponse = async (req, res) => {
  try {
    const { chatId, content } = req.body;

    if (!chatId || !content) {
      return res.status(400).json({ message: 'chatId and content are required' });
    }

    // Find the chat and confirm it belongs to this user
    const chat = await Chat.findByPk(chatId);
    if (!chat || chat.userId !== req.user.id) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Add the AI's response as its own message row
    await Message.create({ chatId: chat.id, role: 'assistant', content });

    // Touch the chat's updatedAt so it sorts to the top of "recent chats"
    await chat.update({ updatedAt: new Date() });

    res.status(200).json({ success: true, chat });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL CHATS FOR USER: GET /api/chat
const getChats = async (req, res) => {
  try {
    // Find all chats belonging to this user, newest first
    const chats = await Chat.findAll({
      where: { userId: req.user.id },
      order: [['updatedAt', 'DESC']],
      attributes: ['id', 'title', 'provider', 'isFavorite', 'updatedAt'], // Only return these fields
    });

    res.status(200).json({ success: true, chats });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE CHAT: GET /api/chat/:id
const getChat = async (req, res) => {
  try {
    // Include the chat's messages, oldest first, in one query
    const chat = await Chat.findByPk(req.params.id, {
      include: [{ model: Message, separate: true, order: [['createdAt', 'ASC']] }],
    });

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Make sure this chat belongs to the logged-in user
    if (chat.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.status(200).json({ success: true, chat });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// TOGGLE FAVORITE: PATCH /api/chat/:id/favorite
const toggleFavorite = async (req, res) => {
  try {
    const chat = await Chat.findByPk(req.params.id);

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    if (chat.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    chat.isFavorite = !chat.isFavorite;
    await chat.save();

    res.status(200).json({ success: true, chat });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE CHAT: DELETE /api/chat/:id
const deleteChat = async (req, res) => {
  try {
    const chat = await Chat.findByPk(req.params.id);

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    if (chat.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // onDelete: 'CASCADE' on the Message association takes care of
    // deleting all of this chat's messages automatically.
    await chat.destroy();

    res.status(200).json({ success: true, message: 'Chat deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  sendMessage,
  saveResponse,
  getChats,
  getChat,
  toggleFavorite,
  deleteChat,
};
