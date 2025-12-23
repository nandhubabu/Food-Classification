import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import './Chat.css';

function Chat() {
  const { user } = useAuth();
  const { socket, connected, isUserOnline, addToOfflineQueue, getOfflineQueue } = useSocket();
  const navigate = useNavigate();
  
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [offlineMessages, setOfflineMessages] = useState(0);
  const [showOfflineAlert, setShowOfflineAlert] = useState(false);
  const [showDebugInfo, setShowDebugInfo] = useState(false);
  
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchConversations();
    
    // Load offline message count
    const queue = getOfflineQueue();
    setOfflineMessages(queue.length);
  }, [user]);

  // Monitor connection status
  useEffect(() => {
    console.log('💬 Chat - Connection Status:', connected);
    console.log('💬 Chat - Socket Object:', socket);
  }, [connected, socket]);

  useEffect(() => {
    if (!socket) return;

    // Listen for new messages
    socket.on('message:received', ({ conversationId, message }) => {
      if (selectedConversation && selectedConversation._id === conversationId) {
        setMessages(prev => [...prev, message]);
        scrollToBottom();
        
        // Mark as read
        socket.emit('messages:read', {
          conversationId,
          messageIds: [message._id]
        });
      }
      
      // Update conversation list
      fetchConversations();
    });

    // Listen for typing indicators
    socket.on('typing:user', ({ conversationId, userId, username, isTyping }) => {
      if (selectedConversation && selectedConversation._id === conversationId) {
        setTypingUsers(prev => {
          const updated = new Set(prev);
          if (isTyping) {
            updated.add(username);
          } else {
            updated.delete(username);
          }
          return updated;
        });
      }
    });

    // Listen for read receipts
    socket.on('messages:read', ({ conversationId, messageIds }) => {
      if (selectedConversation && selectedConversation._id === conversationId) {
        setMessages(prev => prev.map(msg => {
          if (messageIds.includes(msg._id)) {
            return { ...msg, read: true };
          }
          return msg;
        }));
      }
    });

    // Listen for new message notifications
    socket.on('notification:newMessage', ({ conversationId, from, preview }) => {
      // Show browser notification if supported
      if (Notification.permission === 'granted') {
        new Notification(`New message from ${from.username}`, {
          body: preview,
          icon: '/logo192.png'
        });
      }
      
      fetchConversations();
    });

    return () => {
      socket.off('message:received');
      socket.off('typing:user');
      socket.off('messages:read');
      socket.off('notification:newMessage');
    };
  }, [socket, selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/chat/conversations', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setConversations(data);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectConversation = async (conversation) => {
    setSelectedConversation(conversation);
    await fetchMessages(conversation._id);
    
    // Join the conversation room
    if (socket) {
      socket.emit('conversation:join', conversation._id);
    }
  };

  const fetchMessages = async (conversationId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:5000/api/chat/conversations/${conversationId}/messages`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      const data = await response.json();
      setMessages(data.messages || []);
      
      // Mark all messages as read
      if (socket) {
        socket.emit('messages:read', { conversationId });
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    
    if (!messageInput.trim() || !selectedConversation || sending) {
      return;
    }

    setSending(true);
    
    const messageData = {
      conversationId: selectedConversation._id,
      content: messageInput.trim()
    };

    // If connected, send via socket
    if (socket && connected) {
      socket.emit('typing:stop', { conversationId: selectedConversation._id });
      socket.emit('message:send', messageData);
      setShowOfflineAlert(false);
    } else {
      // If offline, queue the message
      addToOfflineQueue(messageData);
      const queue = getOfflineQueue();
      setOfflineMessages(queue.length);
      setShowOfflineAlert(true);
      
      // Add message to UI with "pending" status
      const tempMessage = {
        _id: `temp-${Date.now()}`,
        sender: user,
        content: messageInput.trim(),
        createdAt: new Date().toISOString(),
        read: false,
        pending: true
      };
      setMessages(prev => [...prev, tempMessage]);
    }

    setMessageInput('');
    setSending(false);
  };

  const handleTyping = () => {
    if (!socket || !selectedConversation) return;

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Emit typing start
    socket.emit('typing:start', { conversationId: selectedConversation._id });

    // Set timeout to stop typing
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing:stop', { conversationId: selectedConversation._id });
    }, 3000);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    }
  };

  return (
    <div className="chat-container">
      {/* Conversations Sidebar */}
      <div className="conversations-sidebar">
        <div className="sidebar-header">
          <h2>💬 Messages</h2>
          <div 
            className="connection-info"
            onClick={() => setShowDebugInfo(!showDebugInfo)}
            style={{ cursor: 'pointer' }}
            title="Click for debug info"
          >
            {!connected && (
              <>
                <span className="connection-status offline">⚠️ Offline</span>
                {offlineMessages > 0 && (
                  <span className="offline-queue-badge">{offlineMessages}</span>
                )}
              </>
            )}
            {connected && <span className="connection-status online">● Online</span>}
          </div>
        </div>

        {showDebugInfo && (
          <div className="debug-info">
            <div className="debug-header">
              <h4>Debug Info</h4>
              <button className="close-debug" onClick={() => setShowDebugInfo(false)}>✕</button>
            </div>
            <div className="debug-content">
              <p><strong>Connection:</strong> {connected ? '✅ Connected' : '❌ Disconnected'}</p>
              <p><strong>Socket:</strong> {socket ? '✅ Created' : '❌ Not created'}</p>
              <p><strong>Token:</strong> {localStorage.getItem('token') ? '✅ Found' : '❌ Missing'}</p>
              <p><strong>Queue:</strong> {offlineMessages} messages</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                Open browser DevTools (F12) and check Console tab for Socket.IO logs
              </p>
            </div>
          </div>
        )}

        <div className="conversations-list">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
            </div>
          ) : conversations.length === 0 ? (
            <div className="empty-conversations">
              <div className="empty-icon">📭</div>
              <p>No conversations yet</p>
              <button
                className="start-chat-btn"
                onClick={() => navigate('/friends')}
              >
                Find Friends to Chat
              </button>
            </div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv._id}
                className={`conversation-item ${
                  selectedConversation?._id === conv._id ? 'active' : ''
                }`}
                onClick={() => selectConversation(conv)}
              >
                <div className="conversation-avatar">
                  {conv.friend?.username?.charAt(0).toUpperCase() || '?'}
                  {isUserOnline(conv.friend?._id) && (
                    <span className="online-indicator"></span>
                  )}
                </div>
                <div className="conversation-info">
                  <div className="conversation-top">
                    <span className="conversation-name">
                      {conv.friend?.username || 'Unknown'}
                    </span>
                    <span className="conversation-time">
                      {formatDate(conv.lastMessageAt)}
                    </span>
                  </div>
                  <div className="conversation-bottom">
                    <span className="last-message">
                      {conv.lastMessage || 'No messages yet'}
                    </span>
                    {conv.unreadCount > 0 && (
                      <span className="unread-badge">{conv.unreadCount}</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Messages Panel */}
      <div className="messages-panel">
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="chat-header">
              <div className="chat-user-info">
                <div className="chat-avatar">
                  {selectedConversation.friend?.username?.charAt(0).toUpperCase()}
                  {isUserOnline(selectedConversation.friend?._id) && (
                    <span className="online-indicator"></span>
                  )}
                </div>
                <div className="chat-user-details">
                  <h3>{selectedConversation.friend?.username}</h3>
                  <span className="user-status">
                    {isUserOnline(selectedConversation.friend?._id)
                      ? 'Online'
                      : 'Offline'}
                  </span>
                </div>
              </div>
            </div>

            {/* Messages List */}
            <div className="messages-list">
              {showOfflineAlert && (
                <div className="offline-alert">
                  <span className="alert-icon">📡</span>
                  <div className="alert-content">
                    <p className="alert-title">You're offline</p>
                    <p className="alert-text">Messages will be sent when you reconnect ({offlineMessages} queued)</p>
                  </div>
                  <button 
                    className="close-alert"
                    onClick={() => setShowOfflineAlert(false)}
                  >
                    ✕
                  </button>
                </div>
              )}
              
              {messages.map((message, index) => {
                const isOwnMessage = message.sender._id === user.id || message.sender === user.id || message.sender?._id === user.id;
                const showDateDivider =
                  index === 0 ||
                  formatDate(messages[index - 1].createdAt) !==
                    formatDate(message.createdAt);

                return (
                  <React.Fragment key={message._id}>
                    {showDateDivider && (
                      <div className="date-divider">
                        <span>{formatDate(message.createdAt)}</span>
                      </div>
                    )}
                    <div
                      className={`message ${isOwnMessage ? 'own-message' : 'other-message'} ${message.pending ? 'pending' : ''}`}
                    >
                      <div className="message-bubble">
                        <p className="message-content">{message.content}</p>
                        <div className="message-meta">
                          <span className="message-time">{formatTime(message.createdAt)}</span>
                          {isOwnMessage && message.pending && (
                            <span className="pending-indicator">⏱️</span>
                          )}
                          {isOwnMessage && message.read && !message.pending && (
                            <span className="read-indicator">✓✓</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
              
              {/* Typing Indicator */}
              {typingUsers.size > 0 && (
                <div className="typing-indicator">
                  <div className="typing-bubble">
                    <span className="typing-dot"></span>
                    <span className="typing-dot"></span>
                    <span className="typing-dot"></span>
                  </div>
                  <span className="typing-text">
                    {Array.from(typingUsers)[0]} is typing...
                  </span>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form className="message-input-form" onSubmit={sendMessage}>
              <input
                type="text"
                value={messageInput}
                onChange={(e) => {
                  setMessageInput(e.target.value);
                  handleTyping();
                }}
                placeholder={connected ? "Type a message..." : "Type message (will send when online)..."}
                className="message-input"
                disabled={sending}
              />
              <button
                type="submit"
                className={`send-button ${!connected ? 'offline' : ''}`}
                disabled={!messageInput.trim() || sending}
                title={!connected ? "Offline - message will be queued" : "Send message"}
              >
                {sending ? '⏳' : !connected ? '📡' : '📤'}
              </button>
            </form>
          </>
        ) : (
          <div className="no-conversation-selected">
            <div className="empty-chat-icon">💬</div>
            <h3>Select a conversation to start chatting</h3>
            <p>Choose a friend from the list to send messages</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Chat;
