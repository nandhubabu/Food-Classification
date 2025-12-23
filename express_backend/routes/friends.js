const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const FriendRequest = require('../models/FriendRequest');
const Friendship = require('../models/Friendship');
const User = require('../models/User');
const UserProgress = require('../models/UserProgress');
const Prediction = require('../models/Prediction');

/**
 * @route   POST /api/friends/request
 * @desc    Send a friend request
 * @access  Private
 */
router.post('/request', authMiddleware, async (req, res) => {
  try {
    const { toUserId } = req.body;

    if (!toUserId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    if (toUserId === req.user.id) {
      return res.status(400).json({ message: 'Cannot send friend request to yourself' });
    }

    // Check if target user exists
    const targetUser = await User.findById(toUserId);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already friends
    const areFriends = await Friendship.areFriends(req.user.id, toUserId);
    if (areFriends) {
      return res.status(400).json({ message: 'Already friends with this user' });
    }

    // Check for existing friend request (either direction)
    const existingRequest = await FriendRequest.findOne({
      $or: [
        { from: req.user.id, to: toUserId },
        { from: toUserId, to: req.user.id }
      ],
      status: 'pending'
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'Friend request already exists' });
    }

    // Create friend request
    const friendRequest = new FriendRequest({
      from: req.user.id,
      to: toUserId
    });

    await friendRequest.save();

    res.json({
      success: true,
      message: 'Friend request sent successfully',
      friendRequest
    });
  } catch (error) {
    console.error('Error sending friend request:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   POST /api/friends/accept/:requestId
 * @desc    Accept a friend request
 * @access  Private
 */
router.post('/accept/:requestId', authMiddleware, async (req, res) => {
  try {
    const friendRequest = await FriendRequest.findById(req.params.requestId);

    if (!friendRequest) {
      return res.status(404).json({ message: 'Friend request not found' });
    }

    if (friendRequest.to.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (friendRequest.status !== 'pending') {
      return res.status(400).json({ message: 'Request already processed' });
    }

    // Update request status
    friendRequest.status = 'accepted';
    friendRequest.respondedAt = new Date();
    await friendRequest.save();

    // Create friendship
    const friendship = new Friendship({
      users: [friendRequest.from, friendRequest.to]
    });
    await friendship.save();

    // Update friend counts in UserProgress
    await UserProgress.updateOne(
      { userId: friendRequest.from },
      { $inc: { 'stats.friendsCount': 1 } }
    );
    await UserProgress.updateOne(
      { userId: friendRequest.to },
      { $inc: { 'stats.friendsCount': 1 } }
    );

    res.json({
      success: true,
      message: 'Friend request accepted',
      friendship
    });
  } catch (error) {
    console.error('Error accepting friend request:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   POST /api/friends/reject/:requestId
 * @desc    Reject a friend request
 * @access  Private
 */
router.post('/reject/:requestId', authMiddleware, async (req, res) => {
  try {
    const friendRequest = await FriendRequest.findById(req.params.requestId);

    if (!friendRequest) {
      return res.status(404).json({ message: 'Friend request not found' });
    }

    if (friendRequest.to.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (friendRequest.status !== 'pending') {
      return res.status(400).json({ message: 'Request already processed' });
    }

    friendRequest.status = 'rejected';
    friendRequest.respondedAt = new Date();
    await friendRequest.save();

    res.json({
      success: true,
      message: 'Friend request rejected'
    });
  } catch (error) {
    console.error('Error rejecting friend request:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/friends
 * @desc    Get user's friends list
 * @access  Private
 */
router.get('/', authMiddleware, async (req, res) => {
  try {
    const friends = await Friendship.getFriends(req.user.id);

    // Get additional stats for each friend
    const friendsWithStats = await Promise.all(
      friends.map(async (friend) => {
        const progress = await UserProgress.findOne({ userId: friend._id });
        
        return {
          _id: friend._id,
          username: friend.username,
          email: friend.email,
          memberSince: friend.createdAt,
          stats: progress ? {
            level: progress.level,
            points: progress.points,
            currentStreak: progress.currentStreak,
            achievements: progress.achievements.length,
            mealsLogged: progress.stats.totalPredictions,
          } : null
        };
      })
    );

    res.json({
      success: true,
      friends: friendsWithStats,
      count: friendsWithStats.length
    });
  } catch (error) {
    console.error('Error fetching friends:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/friends/requests
 * @desc    Get pending friend requests (received)
 * @access  Private
 */
router.get('/requests', authMiddleware, async (req, res) => {
  try {
    const requests = await FriendRequest.find({
      to: req.user.id,
      status: 'pending'
    })
      .populate('from', 'username email createdAt')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      requests,
      count: requests.length
    });
  } catch (error) {
    console.error('Error fetching friend requests:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/friends/requests/sent
 * @desc    Get sent friend requests (pending)
 * @access  Private
 */
router.get('/requests/sent', authMiddleware, async (req, res) => {
  try {
    const requests = await FriendRequest.find({
      from: req.user.id,
      status: 'pending'
    })
      .populate('to', 'username email createdAt')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      requests,
      count: requests.length
    });
  } catch (error) {
    console.error('Error fetching sent requests:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   DELETE /api/friends/:friendId
 * @desc    Unfriend a user
 * @access  Private
 */
router.delete('/:friendId', authMiddleware, async (req, res) => {
  try {
    const { friendId } = req.params;

    // Find and delete friendship
    const friendship = await Friendship.findOneAndDelete({
      users: { $all: [req.user.id, friendId] }
    });

    if (!friendship) {
      return res.status(404).json({ message: 'Friendship not found' });
    }

    // Update friend counts
    await UserProgress.updateOne(
      { userId: req.user.id },
      { $inc: { 'stats.friendsCount': -1 } }
    );
    await UserProgress.updateOne(
      { userId: friendId },
      { $inc: { 'stats.friendsCount': -1 } }
    );

    res.json({
      success: true,
      message: 'Friend removed successfully'
    });
  } catch (error) {
    console.error('Error unfriending user:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/friends/search
 * @desc    Search for users to add as friends
 * @access  Private
 */
router.get('/search', authMiddleware, async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || query.length < 2) {
      return res.status(400).json({ message: 'Search query must be at least 2 characters' });
    }

    // Search users by username (case-insensitive)
    const users = await User.find({
      _id: { $ne: req.user.id }, // Exclude self
      username: { $regex: query, $options: 'i' }
    })
      .select('username email createdAt')
      .limit(20);

    // Get friendship status for each user
    const usersWithStatus = await Promise.all(
      users.map(async (user) => {
        const areFriends = await Friendship.areFriends(req.user.id, user._id);
        const pendingRequest = await FriendRequest.findOne({
          $or: [
            { from: req.user.id, to: user._id },
            { from: user._id, to: req.user.id }
          ],
          status: 'pending'
        });

        const progress = await UserProgress.findOne({ userId: user._id });

        return {
          _id: user._id,
          username: user.username,
          email: user.email,
          memberSince: user.createdAt,
          isFriend: areFriends,
          requestPending: !!pendingRequest,
          requestDirection: pendingRequest ? 
            (pendingRequest.from.toString() === req.user.id ? 'sent' : 'received') : null,
          stats: progress ? {
            level: progress.level,
            points: progress.points,
            achievements: progress.achievements.length,
          } : null
        };
      })
    );

    res.json({
      success: true,
      users: usersWithStatus,
      count: usersWithStatus.length
    });
  } catch (error) {
    console.error('Error searching users:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/friends/:friendId/activity
 * @desc    Get friend's recent activity (meals)
 * @access  Private
 */
router.get('/:friendId/activity', authMiddleware, async (req, res) => {
  try {
    const { friendId } = req.params;

    // Verify friendship
    const areFriends = await Friendship.areFriends(req.user.id, friendId);
    if (!areFriends) {
      return res.status(403).json({ message: 'You are not friends with this user' });
    }

    // Get friend's recent predictions (last 10)
    const recentMeals = await Prediction.find({ userId: friendId })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('predictedFood multiFoodMode multiFoodResults nutrition createdAt');

    // Get friend's progress stats
    const progress = await UserProgress.findOne({ userId: friendId });

    res.json({
      success: true,
      recentMeals,
      stats: progress ? {
        level: progress.level,
        points: progress.points,
        currentStreak: progress.currentStreak,
        achievements: progress.achievements.length,
        totalMeals: progress.stats.totalPredictions,
        varietyScore: progress.stats.varietyScore,
      } : null
    });
  } catch (error) {
    console.error('Error fetching friend activity:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
