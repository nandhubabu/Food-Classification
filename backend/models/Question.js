const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    trim: true
  },
  votes: {
    type: Number,
    default: 0
  },
  voters: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    vote: {
      type: Number,
      enum: [-1, 1] // -1 for downvote, 1 for upvote
    }
  }],
  isAccepted: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const questionSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  content: {
    type: String,
    required: true,
    trim: true
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  votes: {
    type: Number,
    default: 0
  },
  voters: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    vote: {
      type: Number,
      enum: [-1, 1] // -1 for downvote, 1 for upvote
    }
  }],
  answers: [answerSchema],
  views: {
    type: Number,
    default: 0
  },
  hasAcceptedAnswer: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better query performance
questionSchema.index({ createdAt: -1 });
questionSchema.index({ votes: -1 });
questionSchema.index({ tags: 1 });
questionSchema.index({ author: 1 });

// Virtual for answer count
questionSchema.virtual('answerCount').get(function() {
  return this.answers.length;
});

// Method to check if user has voted on question
questionSchema.methods.getUserVote = function(userId) {
  const voter = this.voters.find(v => v.user.toString() === userId.toString());
  return voter ? voter.vote : 0;
};

// Method to check if user has voted on an answer
answerSchema.methods.getUserVote = function(userId) {
  const voter = this.voters.find(v => v.user.toString() === userId.toString());
  return voter ? voter.vote : 0;
};

module.exports = mongoose.model('Question', questionSchema);
