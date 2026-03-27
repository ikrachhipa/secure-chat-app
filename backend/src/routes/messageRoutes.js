const express = require('express');
const { sendMessage, allMessages, deleteMessage, markMessagesAsRead } = require('../controllers/messageController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.route('/').post(protect, sendMessage);
router.route('/:chatId').get(protect, allMessages);
router.route('/read/:chatId').put(protect, markMessagesAsRead);
router.route('/:messageId').delete(protect, deleteMessage);

module.exports = router;
