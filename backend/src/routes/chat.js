const express = require('express');
const { auth } = require('../middleware/auth');
const { askQuestion, getChatHistory } = require('../controllers/chatController');

const router = express.Router();

router.post('/:documentId', auth, askQuestion);
router.get('/:documentId/history', auth, getChatHistory);

module.exports = router;
