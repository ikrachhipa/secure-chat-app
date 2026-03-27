const mongoose = require('mongoose');

const messageSchema = mongoose.Schema({
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    content: { type: String, trim: true },
    fileUrl: { type: String, default: null }, // for images/files
    fileType: { type: String, default: null },
    chat: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat' },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    status: { type: String, enum: ['sent', 'delivered', 'read'], default: 'sent' },
    selfDestructAt: { type: Date, default: null }, // For self destructing messages
    isEncrypted: { type: Boolean, default: true }
}, { timestamps: true });

const Message = mongoose.model('Message', messageSchema);
module.exports = Message;
