const express = require('express');
const router = express.Router();
const Conversation = require('../models/Conversation');
const Friendship = require('../models/Friendship');
const { authMiddleware } = require('../middleware/auth');

// Get all conversations for the authenticated user
router.get('/conversations', authMiddleware, async (req, res) => {
  try {
    const conversations = await Conversation.getUserConversations(req.user._id);
    
    // Add unread count to each conversation
    const conversationsWithUnread = conversations.map(conv => {
      const convObj = conv.toObject();
      convObj.unreadCount = conv.getUnreadCount(req.user._id);
      
      // Get the other participant (friend)
      convObj.friend = convObj.participants.find(
        p => p._id.toString() !== req.user._id.toString()
      );
      
      return convObj;
    });

    res.json(conversationsWithUnread);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ message: 'Failed to fetch conversations' });
  }
});

// Get or create a conversation with a friend
router.post('/conversations/:friendId', authMiddleware, async (req, res) => {
  try {
    const friendId = req.params.friendId;
    
    // Check if they are friends
    const areFriends = await Friendship.areFriends(req.user._id, friendId);
    if (!areFriends) {
      return res.status(403).json({ message: 'You can only chat with friends' });
    }

    // Check if conversation already exists
    let conversation = await Conversation.findBetweenUsers(req.user._id, friendId);
    
    if (!conversation) {
      // Create new conversation
      conversation = new Conversation({
        participants: [req.user._id, friendId]
      });
      await conversation.save();
    }

    await conversation.populate('participants', 'username');
    
    res.json(conversation);
  } catch (error) {
    console.error('Error creating conversation:', error);
    res.status(500).json({ message: 'Failed to create conversation' });
  }
});

// Get messages from a specific conversation
router.get('/conversations/:conversationId/messages', authMiddleware, async (req, res) => {
  try {
    const { limit = 50, before } = req.query;
    
    const conversation = await Conversation.findById(req.params.conversationId)
      .populate('participants', 'username')
      .populate('messages.sender', 'username');

    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    // Check if user is a participant
    const isParticipant = conversation.participants.some(
      p => p._id.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({ message: 'You are not part of this conversation' });
    }

    // Get messages (with pagination if needed)
    let messages = conversation.messages;
    
    if (before) {
      const beforeDate = new Date(before);
      messages = messages.filter(msg => new Date(msg.createdAt) < beforeDate);
    }
    
    // Sort by newest first and limit
    messages = messages
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, parseInt(limit));

    res.json({
      conversation: {
        _id: conversation._id,
        participants: conversation.participants,
        unreadCount: conversation.getUnreadCount(req.user._id)
      },
      messages: messages.reverse() // Return in chronological order
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ message: 'Failed to fetch messages' });
  }
});

// Send a message (Note: Real-time sending handled by Socket.IO)
router.post('/messages', authMiddleware, async (req, res) => {
  try {
    const { conversationId, content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Message content is required' });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    // Check if user is a participant
    const isParticipant = conversation.participants.some(
      p => p.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({ message: 'You are not part of this conversation' });
    }

    // Add message
    const message = {
      sender: req.user._id,
      content: content.trim()
    };

    conversation.messages.push(message);
    conversation.lastMessage = content.trim().substring(0, 100);
    conversation.lastMessageAt = new Date();

    await conversation.save();
    
    // Populate sender info
    await conversation.populate('messages.sender', 'username');
    
    const newMessage = conversation.messages[conversation.messages.length - 1];

    // Award achievement for first message
    const gamificationService = require('../services/gamificationService');
    await gamificationService.awardPoints(req.user._id, 'FIRST_MESSAGE', {
      conversationId: conversation._id
    });

    res.status(201).json({
      message: newMessage,
      conversationId: conversation._id
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ message: 'Failed to send message' });
  }
});

// Mark messages as read
router.put('/messages/read', authMiddleware, async (req, res) => {
  try {
    const { conversationId, messageIds } = req.body;

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    // Check if user is a participant
    const isParticipant = conversation.participants.some(
      p => p.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({ message: 'You are not part of this conversation' });
    }

    // Mark messages as read
    let updatedCount = 0;
    conversation.messages.forEach(msg => {
      if (
        (!messageIds || messageIds.includes(msg._id.toString())) &&
        msg.sender.toString() !== req.user._id.toString() &&
        !msg.read
      ) {
        msg.read = true;
        msg.readAt = new Date();
        updatedCount++;
      }
    });

    if (updatedCount > 0) {
      await conversation.save();
    }

    res.json({ 
      message: 'Messages marked as read',
      updatedCount 
    });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    res.status(500).json({ message: 'Failed to mark messages as read' });
  }
});

// Delete a conversation
router.delete('/conversations/:conversationId', authMiddleware, async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.conversationId);

    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    // Check if user is a participant
    const isParticipant = conversation.participants.some(
      p => p.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({ message: 'You are not part of this conversation' });
    }

    await Conversation.findByIdAndDelete(req.params.conversationId);

    res.json({ message: 'Conversation deleted successfully' });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    res.status(500).json({ message: 'Failed to delete conversation' });
  }
});

// Get total unread message count
router.get('/unread-count', authMiddleware, async (req, res) => {
  try {
    const conversations = await Conversation.getUserConversations(req.user._id);
    
    let totalUnread = 0;
    conversations.forEach(conv => {
      totalUnread += conv.getUnreadCount(req.user._id);
    });

    res.json({ unreadCount: totalUnread });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ message: 'Failed to fetch unread count' });
  }
});

module.exports = router;
