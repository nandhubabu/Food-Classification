const mongoose = require('mongoose');

const friendshipSchema = new mongoose.Schema({
  users: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
friendshipSchema.index({ users: 1 });

// Method to check if users are friends
friendshipSchema.statics.areFriends = async function(userId1, userId2) {
  const friendship = await this.findOne({
    users: { $all: [userId1, userId2] }
  });
  return !!friendship;
};

// Method to get all friends of a user
friendshipSchema.statics.getFriends = async function(userId) {
  const friendships = await this.find({
    users: userId
  }).populate('users', 'username email createdAt');

  // Extract the friend user (not the querying user)
  return friendships.map(friendship => {
    return friendship.users.find(user => user._id.toString() !== userId.toString());
  });
};

const Friendship = mongoose.model('Friendship', friendshipSchema);

module.exports = Friendship;
