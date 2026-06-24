const express = require('express');
const router = express.Router();
const {
  optimizePrompt,
  getPrompts,
  deletePrompt,
  toggleFavorite,
} = require('../controllers/promptController');
const { protect } = require('../middleware/auth');

// All prompt routes require login
router.use(protect);

router.get('/', getPrompts);
router.post('/optimize', optimizePrompt);
router.patch('/:id/favorite', toggleFavorite);
router.delete('/:id', deletePrompt);

module.exports = router;
