const express = require('express');
const { registerUser, authUser } = require('../controllers/authController');
const { loginLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginLimiter, authUser);

module.exports = router;
