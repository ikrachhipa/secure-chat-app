const Message = require('../models/Message');
const User = require('../models/User');
const Chat = require('../models/Chat');
const { encrypt, decrypt } = require('../utils/encryption');
const { getReceiverSocketId, getIo } = require('../utils/socket');

const sendMessage = async (req, res) => {
    const { content, chatId, fileUrl, fileType, selfDestructIn } = req.body;

    if ((!content && !fileUrl) || !chatId) {
        return res.status(400).json({ message: 'Invalid data passed into request' });
    }

    // Encrypt the content if present
    let encryptedContent = content ? encrypt(content) : '';

    let selfDestructAt = null;
    if (selfDestructIn) {
        selfDestructAt = new Date(Date.now() + selfDestructIn * 1000); // selfDestructIn should be in seconds
    }

    var newMessage = {
        sender: req.user._id,
        content: encryptedContent,
        fileUrl,
        fileType,
        chat: chatId,
        selfDestructAt
    };

    try {
        let message = await Message.create(newMessage);

        message = await message.populate('sender', 'username avatar');
        message = await message.populate('chat');
        message = await User.populate(message, {
            path: 'chat.users',
            select: 'username avatar blockedUsers',
        });

        await Chat.findByIdAndUpdate(req.body.chatId, { latestMessage: message });

        // Decrypt the message content before sending to users in real-time
        const responseMessage = message.toObject();
        if (responseMessage.content) {
            responseMessage.content = decrypt(responseMessage.content);
        }

        const io = getIo();

        // Real time notification
        message.chat.users.forEach(user => {
            if (user._id.toString() !== req.user._id.toString()) {
                const socketId = getReceiverSocketId(user._id.toString());
                if (socketId) {
                    io.to(socketId).emit('newMessage', responseMessage);

                    // Set message as delivered conceptually (could be separate db hit)
                    // io.to(socketId).emit('messageDelivered') ...
                }
            }
        });

        res.json(responseMessage);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const allMessages = async (req, res) => {
    try {
        const messages = await Message.find({ chat: req.params.chatId })
            .populate('sender', 'username avatar email')
            .populate('chat');

        // Filter out self-destructed messages and decrypt
        const now = new Date();
        const validMessages = messages.filter(m => !m.selfDestructAt || m.selfDestructAt > now).map(m => {
            let obj = m.toObject();
            if (obj.content) {
                try {
                    obj.content = decrypt(obj.content);
                } catch (e) {
                    obj.content = '*(Message decryption failed)*';
                }
            }
            return obj;
        });

        res.json(validMessages);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const deleteMessage = async (req, res) => {
    try {
        await Message.findByIdAndDelete(req.params.messageId);
        res.json({ message: 'Message deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const markMessagesAsRead = async (req, res) => {
    try {
        const { chatId } = req.params;
        
        await Message.updateMany(
            { 
                chat: chatId, 
                sender: { $ne: req.user._id },
                readBy: { $ne: req.user._id } 
            },
            { 
                $push: { readBy: req.user._id },
                $set: { status: 'read' }
            }
        );

        const chat = await Chat.findById(chatId);
        if (chat) {
            const io = getIo();
            chat.users.forEach(userId => {
                if (userId.toString() !== req.user._id.toString()) {
                    const socketId = getReceiverSocketId(userId.toString());
                    if (socketId) {
                        io.to(socketId).emit('messagesRead', { chatId, readByUserId: req.user._id });
                    }
                }
            });
        }

        res.json({ message: 'Messages marked as read' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { sendMessage, allMessages, deleteMessage, markMessagesAsRead };
