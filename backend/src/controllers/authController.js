const User = require('../models/User');
const LoginAttempt = require('../models/LoginAttempt');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

const registerUser = async (req, res) => {
    try {
        const { username, password, avatar } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Please provide required fields' });
        }

        const userExists = await User.findOne({ username });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({ username, password, avatar });

        if (user) {
            res.status(201).json({
                _id: user._id,
                username: user.username,
                avatar: user.avatar,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const authUser = async (req, res) => {
    try {
        const { username, password } = req.body;
        const ipAddress = req.ip || req.connection.remoteAddress;

        const user = await User.findOne({ username });

        if (user && (await user.matchPassword(password))) {
            await LoginAttempt.create({ username, ipAddress, success: true });
            res.json({
                _id: user._id,
                username: user.username,
                avatar: user.avatar,
                token: generateToken(user._id),
            });
        } else {
            await LoginAttempt.create({ username, ipAddress, success: false });
            res.status(401).json({ message: 'Invalid username or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { registerUser, authUser };
