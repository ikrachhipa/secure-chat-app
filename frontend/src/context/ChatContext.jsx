import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import api from '../services/api';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
    const { user } = useAuth();
    const [socket, setSocket] = useState(null);
    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [onlineUsers, setOnlineUsers] = useState(new Set());
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        if (user) {
            const newSocket = io('https://secure-chat-api.onrender.com', {
                auth: {
                    token: user.token
                }
            });

            newSocket.on('connect', () => {
                console.log('Connected to socket', newSocket.id);
            });

            newSocket.on('userOnline', (userId) => {
                setOnlineUsers(prev => new Set(prev).add(userId));
            });

            newSocket.on('userOffline', (userId) => {
                setOnlineUsers(prev => {
                    const next = new Set(prev);
                    next.delete(userId);
                    return next;
                });
            });

            setSocket(newSocket);
            return () => newSocket.close();
        } else {
            setSocket(null);
        }
    }, [user]);

    const fetchChats = useCallback(async () => {
        try {
            const { data } = await api.get('/chats');
            setChats(data);
        } catch (error) {
            console.error(error);
        }
    }, []);

    return (
        <ChatContext.Provider value={{
            socket,
            chats,
            setChats,
            selectedChat,
            setSelectedChat,
            onlineUsers,
            fetchChats,
            notifications,
            setNotifications
        }}>
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => useContext(ChatContext);
