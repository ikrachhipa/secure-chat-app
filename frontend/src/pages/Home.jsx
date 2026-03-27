import React, { useEffect } from 'react';
import Sidebar from '../components/chat/Sidebar';
import ChatWindow from '../components/chat/ChatWindow';
import { useChat } from '../context/ChatContext';

const Home = () => {
    const { fetchChats, selectedChat } = useChat();

    useEffect(() => {
        fetchChats();
    }, [fetchChats]);

    return (
        <div className="home-container">
            <Sidebar />
            <div className="chat-window" style={{ display: 'flex' }}>
                {selectedChat ? (
                    <ChatWindow />
                ) : (
                    <div className="no-chat">
                        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.5 }}>
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                        </svg>
                        <h2>Select a chat to start messaging</h2>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;
