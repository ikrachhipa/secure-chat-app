const Chat = require('../models/Chat');
const User = require('../models/User');

const accessChat = async (req, res) => {
    const { userId } = req.body;

    if (!userId) {
        return res.status(400).json({ message: 'UserId param absent' });
    }

    try {
        let isChat = await Chat.find({
            isGroupChat: false,
            $and: [
                { users: { $elemMatch: { $eq: req.user._id } } },
                { users: { $elemMatch: { $eq: userId } } },
            ],
        }).populate('users', '-password').populate('latestMessage');

        isChat = await User.populate(isChat, {
            path: 'latestMessage.sender',
            select: 'username avatar',
        });

        if (isChat.length > 0) {
            res.json(isChat[0]);
        } else {
            var chatData = {
                isGroupChat: false,
                users: [req.user._id, userId],
            };

            const createdChat = await Chat.create(chatData);
            const FullChat = await Chat.findOne({ _id: createdChat._id }).populate('users', '-password');
            res.status(200).json(FullChat);
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const fetchChats = async (req, res) => {
    try {
        let chats = await Chat.find({ users: { $elemMatch: { $eq: req.user._id } } })
            .populate('users', '-password')
            .populate('latestMessage')
            .sort({ updatedAt: -1 });

        chats = await User.populate(chats, {
            path: 'latestMessage.sender',
            select: 'username avatar',
        });

        res.status(200).json(chats);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const createGroupChat = async (req, res) => {
    if (!req.body.users || !req.body.name) {
        return res.status(400).send({ message: "Please Fill all the fields" });
    }

    var users = [];
    try {
        users = JSON.parse(req.body.users);
    } catch(e) {
        return res.status(400).send({ message: "Invalid users format" });
    }

    if (users.length < 2) {
        return res.status(400).send({ message: "More than 2 users are required to form a group chat" });
    }

    users.push(req.user._id);

    try {
        const groupChat = await Chat.create({
            chatName: req.body.name,
            users: users,
            isGroupChat: true,
            groupAdmin: req.user._id,
        });

        const fullGroupChat = await Chat.findOne({ _id: groupChat._id })
            .populate("users", "-password")
            .populate("groupAdmin", "-password");

        res.status(200).json(fullGroupChat);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const renameGroup = async (req, res) => {
    const { chatId, chatName } = req.body;

    const updatedChat = await Chat.findByIdAndUpdate(
        chatId,
        { chatName: chatName },
        { new: true }
    )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

    if (!updatedChat) {
        return res.status(404).json({ message: "Chat Not Found" });
    } else {
        res.json(updatedChat);
    }
};

const addToGroup = async (req, res) => {
    const { chatId, userId } = req.body;

    const added = await Chat.findByIdAndUpdate(
        chatId,
        { $push: { users: userId } },
        { new: true }
    )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

    if (!added) {
        return res.status(404).json({ message: "Chat Not Found" });
    } else {
        res.json(added);
    }
};

const removeFromGroup = async (req, res) => {
    const { chatId, userId } = req.body;

    const removed = await Chat.findByIdAndUpdate(
        chatId,
        { $pull: { users: userId } },
        { new: true }
    )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

    if (!removed) {
        return res.status(404).json({ message: "Chat Not Found" });
    } else {
        res.json(removed);
    }
};

module.exports = { accessChat, fetchChats, createGroupChat, renameGroup, addToGroup, removeFromGroup };
