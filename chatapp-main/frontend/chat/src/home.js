import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Home = () => {
  const [users, setUsers] = useState([]);
  const [currentUserEmail, setCurrentUserEmail] = useState(null);
  const [currentUsername, setCurrentUsername] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [showContacts, setShowContacts] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const token = localStorage.getItem('token');
  const storedUsername = localStorage.getItem('username');

  useEffect(() => {
    if (token) {
      const email = token.replace('mock-token-', '');
      setCurrentUserEmail(email);
      setCurrentUsername(storedUsername || email); // Fallback to email if username missing
      fetchUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const fetchUsers = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/users', {
        headers: { Authorization: token }
      });
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const selectUser = async (user) => {
    setSelectedUser(user);
    setShowContacts(false);
    try {
      const response = await axios.get(`http://localhost:5000/api/messages?with=${user.email}`, {
        headers: { Authorization: token }
      });
      setMessages(response.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedUser) return;
    try {
      const response = await axios.post('http://localhost:5000/api/messages', {
        to: selectedUser.email,
        text: newMessage
      }, {
        headers: { Authorization: token }
      });
      setMessages([...messages, response.data]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const getRecentChats = () => {
    const recent = {};
    messages.forEach(msg => {
      const otherUserEmail = msg.from === currentUserEmail ? msg.to : msg.from;
      if (!recent[otherUserEmail] || new Date(msg.timestamp) > new Date(recent[otherUserEmail].timestamp)) {
        recent[otherUserEmail] = msg;
      }
    });
    return Object.entries(recent).map(([email, msg]) => {
      const userObj = users.find(u => u.email === email);
      return {
        email,
        displayName: userObj?.username || email,
        lastMsg: msg
      };
    }).sort((a, b) => new Date(b.lastMsg.timestamp) - new Date(a.lastMsg.timestamp));
  };

  const filteredUsers = users.filter(user =>
    user.email !== currentUserEmail &&
    (user.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="home-container">

      <div className="header">
        <div className="contacts-icon" onClick={() => setShowContacts(!showContacts)}>
          📞 Contacts
        </div>
        <div className="profile-icon" onClick={() => setShowProfile(!showProfile)}>
          👤 {currentUsername}
        </div>
        {showProfile && (
          <div className="profile-dropdown">
            <p><strong>Username:</strong> {currentUsername}</p>
            <p><strong>Email:</strong> {currentUserEmail}</p>
          </div>
        )}
      </div>


      {showContacts && (
        <div className="contacts-sidebar">
          <h3>Contacts</h3>
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '90%', padding: '8px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
          />
          {filteredUsers.map(user => (
            <div key={user.email} className="contact-item" onClick={() => selectUser(user)}>
              {user.username || user.email}
            </div>
          ))}
        </div>
      )}


      <div className="main-content">
        {/* Recent Chats (1/4) */}
        <div className="recent-chats">
          <h3>Recent Chats</h3>
          {getRecentChats().map(chat => (
            <div key={chat.email} className="recent-chat-item" onClick={() => selectUser(users.find(u => u.email === chat.email))}>
              <p>{chat.displayName}</p>
              <small>{chat.lastMsg.text}</small>
            </div>
          ))}
        </div>


        <div className="chat-window">
          {selectedUser ? (
            <>
              <div className="chat-header">
                <h3>Chat with {selectedUser.username || selectedUser.email}</h3>
              </div>
              <div className="messages">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`message ${msg.from === currentUserEmail ? 'sent' : 'received'}`}>
                    <p>{msg.text}</p>
                    <small>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                  </div>
                ))}
              </div>
              <div className="message-input">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                />
                <button onClick={sendMessage}>Send</button>
              </div>
            </>
          ) : (
            <div className="no-chat">
              <p>Select a contact to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
