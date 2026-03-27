const User = require('../models/User');

const searchUsers = async (req, res) => {
    try {
        const keyword = req.query.search ? {
            username: { $regex: req.query.search, $options: 'i' },
        } : {};

        const users = await User.find(keyword)
            .find({ _id: { $ne: req.user._id } }) // exclude current user
            .select('-password');

        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const blockUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await User.findById(req.user._id);

        if (user.blockedUsers.includes(userId)) {
            user.blockedUsers = user.blockedUsers.filter(id => id.toString() !== userId);
        } else {
            user.blockedUsers.push(userId);
        }

        await user.save();
        res.json({ message: 'Success', blockedUsers: user.blockedUsers });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { searchUsers, blockUser };
