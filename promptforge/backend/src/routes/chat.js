const express = require('express');
const router = express.Router();
const {
  sendMessage,
  saveResponse,
  getChats,
  getChat,
  toggleFavorite,
  deleteChat,
} = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

// All chat routes require login
router.use(protect);

router.get('/', getChats);
router.get('/:id', getChat);
router.post('/send', sendMessage);
router.post('/save-response', saveResponse);
router.patch('/:id/favorite', toggleFavorite);
router.delete('/:id', deleteChat);

module.exports = router;
