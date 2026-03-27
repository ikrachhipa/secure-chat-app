import React, { useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const GroupChatModal = ({ children }) => {
    const { chats, setChats } = useChat();
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [groupChatName, setGroupChatName] = useState("");
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleSearch = async (query) => {
        setSearch(query);
        if (!query) {
            setSearchResults([]);
            return;
        }

        try {
            setLoading(true);
            const { data } = await api.get(`/users?search=${query}`);
            setLoading(false);
            setSearchResults(data);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    const handleGroup = (userToAdd) => {
        if (selectedUsers.some(u => u._id === userToAdd._id)) {
            return; // already added
        }
        setSelectedUsers([...selectedUsers, userToAdd]);
    };

    const handleDelete = (delUser) => {
        setSelectedUsers(selectedUsers.filter((sel) => sel._id !== delUser._id));
    };

    const handleSubmit = async () => {
        if (!groupChatName || selectedUsers.length === 0) {
            return;
        }

        try {
            const { data } = await api.post(`/chats/group`, {
                name: groupChatName,
                users: JSON.stringify(selectedUsers.map((u) => u._id)),
            });
            setChats([data, ...chats]);
            setIsOpen(false);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <>
            <span onClick={() => setIsOpen(true)}>{children}</span>
            {isOpen && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                        <h2>Create Group Chat</h2>
                        <input
                            type="text"
                            placeholder="Chat Name"
                            value={groupChatName}
                            onChange={(e) => setGroupChatName(e.target.value)}
                            style={inputStyle}
                        />
                        <input
                            type="text"
                            placeholder="Add Users eg: John, Jane"
                            onChange={(e) => handleSearch(e.target.value)}
                            style={inputStyle}
                        />

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '10px' }}>
                            {selectedUsers.map(u => (
                                <span key={u._id} style={badgeStyle} onClick={() => handleDelete(u)}>
                                    {u.username} ✕
                                </span>
                            ))}
                        </div>

                        {loading ? <p>Loading...</p> : (
                            searchResults?.slice(0, 4).map(u => (
                                <div key={u._id} onClick={() => handleGroup(u)} style={userListItemStyle}>
                                    <img src={u.avatar} alt="avatar" style={{width: 24, height: 24, borderRadius: '50%'}}/>
                                    {u.username}
                                </div>
                            ))
                        )}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '15px' }}>
                            <button onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} style={btnStyle}>Cancel</button>
                            <button onClick={(e) => { e.stopPropagation(); handleSubmit(); }} style={{...btnStyle, background: 'blue', color: 'white'}}>Create Chat</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

const modalOverlayStyle = { position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
const modalContentStyle = { background: 'var(--surface-color)', padding: '20px', borderRadius: '8px', minWidth: '300px', width: '400px', maxWidth: '90%' };
const inputStyle = { width: '100%', padding: '8px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' };
const badgeStyle = { background: 'gray', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '12px', cursor: 'pointer' };
const userListItemStyle = { display: 'flex', alignItems: 'center', gap: '10px', padding: '5px', cursor: 'pointer' };
const btnStyle = { padding: '8px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer' };

export default GroupChatModal;
