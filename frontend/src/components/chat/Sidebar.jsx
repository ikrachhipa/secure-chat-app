import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import api from '../../services/api';
import { LogOut, Search, PlusCircle } from 'lucide-react';
import GroupChatModal from './GroupChatModal';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const { chats, setChats, selectedChat, setSelectedChat, onlineUsers } = useChat();
    const [search, setSearch] = useState('');
    const [searchResults, setSearchResults] = useState([]);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!search) {
            setSearchResults([]);
            return;
        }

        try {
            const { data } = await api.get(`/users?search=${search}`);
            setSearchResults(data);
        } catch (error) {
            console.error(error);
        }
    };

    const accessChat = async (userId) => {
        try {
            const { data } = await api.post('/chats', { userId });

            if (!chats.find((c) => c._id === data._id)) {
                setChats([data, ...chats]);
            }
            setSelectedChat(data);
            setSearch('');
            setSearchResults([]);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    <img src={user.avatar} alt="avatar" className="avatar" style={{ width: 36, height: 36 }} />
                    <div style={{ fontWeight: '600' }}>{user.username}</div>
                </div>
                <button onClick={logout} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    <LogOut size={20} />
                </button>
            </div>

            <div className="search-bar">
                <form onSubmit={handleSearch}>
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <button type="submit" style={{ display: 'none' }}>Search</button>
                </form>
            </div>

            <div className="chat-list">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 1rem', marginTop: '10px' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'bold' }}>CHATS</div>
                    <GroupChatModal>
                        <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}>
                            <PlusCircle size={20} />
                        </button>
                    </GroupChatModal>
                </div>
                {searchResults.length > 0 ? (
                    <div>
                        {searchResults.map(u => (
                            <div key={u._id} className="chat-item" onClick={() => accessChat(u._id)}>
                                <img src={u.avatar} alt={u.username} className="avatar" />
                                <div className="chat-info">
                                    <div className="chat-name">{u.username}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    chats.map((chat) => {
                        const chatUser = chat.isGroupChat ? null : chat.users.find(u => u._id !== user._id);
                        const isOnline = chatUser && onlineUsers.has(chatUser._id);

                        return (
                            <div
                                key={chat._id}
                                className={`chat-item ${selectedChat?._id === chat._id ? 'active' : ''}`}
                                onClick={() => setSelectedChat(chat)}
                            >
                                <div className="avatar-container">
                                    <img src={chat.isGroupChat ? 'https://ui-avatars.com/api/?name=' + chat.chatName : chatUser?.avatar} alt="" className="avatar" />
                                    {isOnline && <div className="online-indicator"></div>}
                                </div>
                                <div className="chat-info">
                                    <div className="chat-name">{chat.isGroupChat ? chat.chatName : chatUser?.username}</div>
                                    {chat.latestMessage && (
                                        <div className="chat-last-msg">
                                            {chat.latestMessage.content}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default Sidebar;
