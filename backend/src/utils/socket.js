const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io;
const userSockets = new Map();

const initSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:5173',
            credentials: true
        }
    });

    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth.token;
            if (!token) return next(new Error('Authentication error'));

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.userId = decoded.id;
            next();
        } catch (err) {
            next(new Error('Authentication error'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`User connected: ${socket.userId}`);
        userSockets.set(socket.userId, socket.id);

        // Broadcast user online status
        io.emit('userOnline', socket.userId);

        socket.on('typing', ({ receiverId }) => {
            const receiverSocketId = userSockets.get(receiverId);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit('typing', { senderId: socket.userId });
            }
        });

        socket.on('stopTyping', ({ receiverId }) => {
            const receiverSocketId = userSockets.get(receiverId);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit('stopTyping', { senderId: socket.userId });
            }
        });

        socket.on('disconnect', () => {
            userSockets.delete(socket.userId);
            io.emit('userOffline', socket.userId);
        });
    });
};

const getReceiverSocketId = (receiverId) => userSockets.get(receiverId);

module.exports = { initSocket, getReceiverSocketId, userSockets, getIo: () => io };
