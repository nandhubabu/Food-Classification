const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Conversation = require('../models/Conversation');

// Store active users and their socket IDs
const activeUsers = new Map(); // userId -> socketId
const userSockets = new Map(); // socketId -> userId

const setupSocket = (io) => {
  // Authentication middleware for Socket.IO
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user._id.toString();
      socket.username = user.username;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.username} (${socket.userId})`);
    
    // Add user to active users
    activeUsers.set(socket.userId, socket.id);
    userSockets.set(socket.id, socket.userId);

    // Broadcast online status to friends
    socket.broadcast.emit('user:online', {
      userId: socket.userId,
      username: socket.username
    });

    // Join user's personal room
    socket.join(`user:${socket.userId}`);

    // Handle joining conversation rooms
    socket.on('conversation:join', async (conversationId) => {
      try {
        const conversation = await Conversation.findById(conversationId);
        
        if (conversation && conversation.participants.includes(socket.userId)) {
          socket.join(`conversation:${conversationId}`);
          console.log(`${socket.username} joined conversation ${conversationId}`);
        }
      } catch (error) {
        console.error('Error joining conversation:', error);
      }
    });

    // Handle leaving conversation rooms
    socket.on('conversation:leave', (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
      console.log(`${socket.username} left conversation ${conversationId}`);
    });

    // Handle sending messages
    socket.on('message:send', async (data) => {
      try {
        const { conversationId, content } = data;

        const conversation = await Conversation.findById(conversationId);
        
        if (!conversation) {
          return socket.emit('error', { message: 'Conversation not found' });
        }

        // Check if user is a participant
        if (!conversation.participants.some(p => p.toString() === socket.userId)) {
          return socket.emit('error', { message: 'Not authorized' });
        }

        // Add message to conversation
        const message = {
          sender: socket.userId,
          content: content.trim()
        };

        conversation.messages.push(message);
        conversation.lastMessage = content.trim().substring(0, 100);
        conversation.lastMessageAt = new Date();

        await conversation.save();
        await conversation.populate('messages.sender', 'username');

        const newMessage = conversation.messages[conversation.messages.length - 1];

        // Emit to all participants in the conversation
        io.to(`conversation:${conversationId}`).emit('message:received', {
          conversationId,
          message: newMessage
        });

        // Send notification to the other participant if they're online but not in the conversation room
        const otherParticipant = conversation.participants.find(
          p => p.toString() !== socket.userId
        );
        
        if (otherParticipant) {
          io.to(`user:${otherParticipant}`).emit('notification:newMessage', {
            conversationId,
            from: {
              id: socket.userId,
              username: socket.username
            },
            preview: content.substring(0, 50)
          });
        }

      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle typing indicators
    socket.on('typing:start', ({ conversationId }) => {
      socket.to(`conversation:${conversationId}`).emit('typing:user', {
        userId: socket.userId,
        username: socket.username,
        conversationId,
        isTyping: true
      });
    });

    socket.on('typing:stop', ({ conversationId }) => {
      socket.to(`conversation:${conversationId}`).emit('typing:user', {
        userId: socket.userId,
        username: socket.username,
        conversationId,
        isTyping: false
      });
    });

    // Handle message read receipts
    socket.on('messages:read', async ({ conversationId, messageIds }) => {
      try {
        const conversation = await Conversation.findById(conversationId);
        
        if (!conversation) {
          return;
        }

        // Mark messages as read
        let updated = false;
        conversation.messages.forEach(msg => {
          if (
            (!messageIds || messageIds.includes(msg._id.toString())) &&
            msg.sender.toString() !== socket.userId &&
            !msg.read
          ) {
            msg.read = true;
            msg.readAt = new Date();
            updated = true;
          }
        });

        if (updated) {
          await conversation.save();
          
          // Notify the other participant
          socket.to(`conversation:${conversationId}`).emit('messages:read', {
            conversationId,
            messageIds,
            readBy: socket.userId
          });
        }
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.username} (${socket.userId})`);
      
      // Remove from active users
      activeUsers.delete(socket.userId);
      userSockets.delete(socket.id);

      // Broadcast offline status
      socket.broadcast.emit('user:offline', {
        userId: socket.userId,
        username: socket.username
      });
    });
  });

  // Return helper function to get online status
  return {
    isUserOnline: (userId) => activeUsers.has(userId),
    getOnlineUsers: () => Array.from(activeUsers.keys()),
    emitToUser: (userId, event, data) => {
      const socketId = activeUsers.get(userId);
      if (socketId) {
        io.to(socketId).emit(event, data);
      }
    }
  };
};

module.exports = setupSocket;
