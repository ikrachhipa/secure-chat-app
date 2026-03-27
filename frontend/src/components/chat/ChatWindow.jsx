import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import api from '../../services/api';
import { Send, MoreVertical, Image as ImageIcon } from 'lucide-react';
import { format } from 'date-fns';

const ChatWindow = () => {
    const { user } = useAuth();
    const { selectedChat, socket } = useChat();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [typing, setTyping] = useState(false);
    const [isTyping, setIsTyping] = useState(false);

    const [fileUrl, setFileUrl] = useState('');
    const [fileType, setFileType] = useState('');
    const fileInputRef = useRef(null);

    const messagesEndRef = useRef(null);

    const otherUser = selectedChat?.isGroupChat ? null : selectedChat?.users?.find(u => u._id !== user._id);

    const fetchMessages = async () => {
        if (!selectedChat) return;
        try {
            setLoading(true);
            const { data } = await api.get(`/messages/${selectedChat._id}`);
            setMessages(data);
            setLoading(false);
            socket.emit('join chat', selectedChat._id);
            
            api.put(`/messages/read/${selectedChat._id}`).catch(err => console.error(err));
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
    }, [selectedChat]);

    useEffect(() => {
        if (!socket) return;

        socket.on('newMessage', (messageReceived) => {
            if (!selectedChat || selectedChat._id !== messageReceived.chat._id) {
                // give notification
            } else {
                setMessages([...messages, messageReceived]);
                api.put(`/messages/read/${selectedChat._id}`).catch(err => console.error(err));
            }
        });

        socket.on('typing', ({ senderId }) => {
            if (otherUser && senderId === otherUser._id) {
                setIsTyping(true);
            }
        });

        socket.on('stopTyping', ({ senderId }) => {
            if (otherUser && senderId === otherUser._id) {
                setIsTyping(false);
            }
        });

        socket.on('messagesRead', ({ chatId, readByUserId }) => {
            if (selectedChat && selectedChat._id === chatId) {
                setMessages(messages.map(m => {
                    if (m.sender._id !== readByUserId) {
                        return { ...m, status: 'read', readBy: [...(m.readBy || []), readByUserId] };
                    }
                    return m;
                }));
            }
        });

        return () => {
            socket.off('newMessage');
            socket.off('typing');
            socket.off('stopTyping');
            socket.off('messagesRead');
        };
    });

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            setLoading(true);
            const { data } = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFileUrl(data);
            setFileType(file.type);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() && !fileUrl) return;

        socket.emit('stopTyping', { receiverId: otherUser?._id });

        try {
            const { data } = await api.post('/messages', {
                content: newMessage,
                chatId: selectedChat._id,
                fileUrl,
                fileType
            });

            setNewMessage('');
            setFileUrl('');
            setFileType('');
            setMessages([...messages, data]);
        } catch (error) {
            console.error(error);
        }
    };

    const typingHandler = (e) => {
        setNewMessage(e.target.value);

        if (!socket) return;

        if (!typing) {
            setTyping(true);
            socket.emit('typing', { receiverId: otherUser?._id, chatId: selectedChat._id });
        }

        let lastTypingTime = new Date().getTime();
        var timerLength = 3000;
        setTimeout(() => {
            var timeNow = new Date().getTime();
            var timeDiff = timeNow - lastTypingTime;
            if (timeDiff >= timerLength && typing) {
                socket.emit('stopTyping', { receiverId: otherUser?._id, chatId: selectedChat._id });
                setTyping(false);
            }
        }, timerLength);
    };

    return (
        <>
            <div className="chat-header">
                <img src={selectedChat?.isGroupChat ? 'https://ui-avatars.com/api/?name=' + selectedChat?.chatName : otherUser?.avatar} alt="avatar" className="avatar" />
                <div style={{ fontWeight: 600 }}>{selectedChat?.isGroupChat ? selectedChat?.chatName : otherUser?.username}</div>
                <div style={{ marginLeft: 'auto', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    <MoreVertical size={20} />
                </div>
            </div>

            <div className="messages-area">
                {messages.map((m, i) => (
                    <div key={m._id} className={`message ${m.sender._id === user._id ? 'sent' : 'received'}`}>
                        <div className="bubble">
                            {selectedChat?.isGroupChat && m.sender._id !== user._id && (
                                <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary-color)', marginBottom: '4px' }}>
                                    {m.sender.username}
                                </div>
                            )}
                            {m.content}
                            {m.fileUrl && (
                                <div style={{ marginTop: '5px' }}>
                                    {m.fileType?.includes('image') ? (
                                        <img src={`https://secure-chat-api.onrender.com${m.fileUrl}`} alt="attachment" style={{ maxWidth: '100%', borderRadius: '8px', maxHeight: '200px' }} />
                                    ) : (
                                        <a href={`https://secure-chat-api.onrender.com${m.fileUrl}`} target="_blank" rel="noopener noreferrer" style={{ color: 'lightblue', textDecoration: 'underline' }}>
                                            View Attachment
                                        </a>
                                    )}
                                </div>
                            )}
                        </div>
                        <div className="message-info">
                            {format(new Date(m.createdAt), 'HH:mm')}
                            {m.sender._id === user._id && (
                                <span style={{ 
                                    fontSize: '0.65rem', 
                                    marginLeft: '5px',
                                    color: m.status === 'read' || (m.readBy && m.readBy.length > 0) ? '#53bdeb' : 'var(--text-muted)'
                                }}>✓✓</span>
                            )}
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="typing-indicator">
                        {otherUser?.username} is typing...
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <form className="input-area" onSubmit={sendMessage}>
                <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileUpload} />
                <button type="button" onClick={() => fileInputRef.current.click()} style={{ background: fileUrl ? 'var(--primary-color)' : 'none', border: 'none', color: fileUrl ? 'white' : 'var(--text-muted)', cursor: 'pointer', borderRadius: '50%', padding: '5px' }}>
                    <ImageIcon size={24} />
                </button>
                <input
                    type="text"
                    className="msg-input"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={typingHandler}
                />
                <button type="submit" className="send-btn" disabled={!newMessage.trim() && !fileUrl}>
                    <Send size={20} />
                </button>
            </form>
        </>
    );
};

export default ChatWindow;
