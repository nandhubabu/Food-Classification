import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

// Offline message queue management
const OFFLINE_QUEUE_KEY = 'chat_offline_queue';

const getOfflineQueue = () => {
  try {
    const queue = localStorage.getItem(OFFLINE_QUEUE_KEY);
    return queue ? JSON.parse(queue) : [];
  } catch {
    return [];
  }
};

const saveOfflineQueue = (queue) => {
  try {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  } catch (error) {
    console.error('Failed to save offline queue:', error);
  }
};

const addToOfflineQueue = (message) => {
  const queue = getOfflineQueue();
  queue.push({
    ...message,
    queuedAt: new Date().toISOString()
  });
  saveOfflineQueue(queue);
};

const clearOfflineQueue = () => {
  localStorage.removeItem(OFFLINE_QUEUE_KEY);
};

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [offlineQueue, setOfflineQueue] = useState([]);

  useEffect(() => {
    if (user) {
      const token = localStorage.getItem('token');
      
      if (!token) {
        console.warn('⚠️ No token found, cannot connect socket');
        setConnected(false);
        return;
      }

      console.log('🔌 Attempting to connect Socket.IO to http://localhost:5000');

      // Connect to Socket.IO server
      const newSocket = io('http://localhost:5000', {
        auth: { token },
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: Infinity,
        forceNew: false,
        upgrade: true,
        transports: ['websocket', 'polling'],
        path: '/socket.io/',
        secure: false,
        rejectUnauthorized: false
      });

      newSocket.on('connect', () => {
        console.log('✅ Socket.IO connected successfully');
        setConnected(true);

        // Process offline queue when reconnected
        const queue = getOfflineQueue();
        if (queue.length > 0) {
          console.log(`📤 Processing ${queue.length} queued messages...`);
          queue.forEach(msg => {
            newSocket.emit('message:send', msg);
          });
          clearOfflineQueue();
          setOfflineQueue([]);
        }
      });

      newSocket.on('disconnect', (reason) => {
        console.log('❌ Socket.IO disconnected. Reason:', reason);
        setConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('⚠️ Socket.IO connection error:', error);
        setConnected(false);
      });

      newSocket.on('reconnect', () => {
        console.log('🔄 Socket.IO reconnected');
        setConnected(true);
      });

      newSocket.on('reconnect_attempt', () => {
        console.log('🔄 Socket.IO reconnection attempt...');
      });

      newSocket.on('reconnect_error', (error) => {
        console.error('⚠️ Socket.IO reconnection error:', error);
        setConnected(false);
      });

      newSocket.on('error', (error) => {
        console.error('⚠️ Socket.IO error event:', error);
        setConnected(false);
      });

      // Handle online/offline status
      newSocket.on('user:online', ({ userId }) => {
        console.log('👤 User online:', userId);
        setOnlineUsers(prev => new Set(prev).add(userId));
      });

      newSocket.on('user:offline', ({ userId }) => {
        console.log('👤 User offline:', userId);
        setOnlineUsers(prev => {
          const updated = new Set(prev);
          updated.delete(userId);
          return updated;
        });
      });

      setSocket(newSocket);

      return () => {
        console.log('🔌 Closing Socket.IO connection...');
        if (newSocket) {
          newSocket.disconnect();
        }
      };
    } else {
      // Disconnect socket if user logs out
      if (socket) {
        console.log('🔌 User logged out, closing socket...');
        socket.disconnect();
        setSocket(null);
        setConnected(false);
      }
    }
  }, [user]);

  const value = {
    socket,
    connected,
    onlineUsers,
    isUserOnline: (userId) => onlineUsers.has(userId),
    addToOfflineQueue,
    getOfflineQueue,
    offlineQueue
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
