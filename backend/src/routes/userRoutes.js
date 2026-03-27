const express = require('express');
const { protect } = require('../middlewares/authMiddleware');
const { searchUsers, blockUser } = require('../controllers/userController');

const router = express.Router();

router.get('/', protect, searchUsers);
router.post('/block/:userId', protect, blockUser);

module.exports = router;
