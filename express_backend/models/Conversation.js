const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    trim: true
  },
  read: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  }
}, {
  timestamps: true
});

const conversationSchema = new mongoose.Schema({
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  messages: [messageSchema],
  lastMessage: {
    type: String
  },
  lastMessageAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient queries
conversationSchema.index({ participants: 1 });
conversationSchema.index({ lastMessageAt: -1 });

// Method to get unread message count for a user
conversationSchema.methods.getUnreadCount = function(userId) {
  return this.messages.filter(msg => 
    !msg.read && msg.sender.toString() !== userId.toString()
  ).length;
};

// Static method to find conversation between two users
conversationSchema.statics.findBetweenUsers = async function(userId1, userId2) {
  return await this.findOne({
    participants: { $all: [userId1, userId2] }
  });
};

// Static method to get all conversations for a user
conversationSchema.statics.getUserConversations = async function(userId) {
  return await this.find({
    participants: userId
  })
  .populate('participants', 'username')
  .sort({ lastMessageAt: -1 });
};

module.exports = mongoose.model('Conversation', conversationSchema);
