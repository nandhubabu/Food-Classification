const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const gamificationService = require('../services/gamificationService');
const { ACHIEVEMENTS } = require('../config/achievements');

/**
 * @route   GET /api/gamification/progress
 * @desc    Get user's gamification progress
 * @access  Private
 */
router.get('/progress', authMiddleware, async (req, res) => {
  try {
    const progress = await gamificationService.getUserProgress(req.user.id);
    res.json(progress);
  } catch (error) {
    console.error('Error fetching progress:', error);
    res.status(500).json({ message: 'Server error fetching progress' });
  }
});

/**
 * @route   GET /api/gamification/achievements
 * @desc    Get all available achievements
 * @access  Private
 */
router.get('/achievements', authMiddleware, async (req, res) => {
  try {
    const progress = await gamificationService.getUserProgress(req.user.id);
    res.json({
      achievements: progress.achievements,
      totalAchievements: progress.totalAchievements,
      unlockedAchievements: progress.unlockedAchievements,
    });
  } catch (error) {
    console.error('Error fetching achievements:', error);
    res.status(500).json({ message: 'Server error fetching achievements' });
  }
});

/**
 * @route   GET /api/gamification/leaderboard
 * @desc    Get leaderboard (top users) with optional category filter
 * @access  Private
 */
router.get('/leaderboard', authMiddleware, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const category = req.query.category || 'overall'; // overall, goals, consistency, balance, streak
    
    let leaderboard;
    let userRank;
    
    switch (category) {
      case 'goals':
        // Most days hitting all goals (Perfect Days)
        leaderboard = await gamificationService.getGoalAchieversLeaderboard(limit);
        userRank = await gamificationService.getUserGoalRank(req.user.id);
        break;
        
      case 'consistency':
        // Longest goal streak
        leaderboard = await gamificationService.getConsistencyLeaderboard(limit);
        userRank = await gamificationService.getUserConsistencyRank(req.user.id);
        break;
        
      case 'balance':
        // Best macro balance
        leaderboard = await gamificationService.getBalancedEatersLeaderboard(limit);
        userRank = await gamificationService.getUserBalanceRank(req.user.id);
        break;
        
      case 'streak':
        // Longest activity streak
        leaderboard = await gamificationService.getStreakLeaderboard(limit);
        userRank = await gamificationService.getUserStreakRank(req.user.id);
        break;
        
      case 'overall':
      default:
        // Total points (overall engagement)
        leaderboard = await gamificationService.getLeaderboard(limit);
        userRank = await gamificationService.getUserRank(req.user.id);
        break;
    }
    
    res.json({
      leaderboard,
      userRank,
      category,
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ message: 'Server error fetching leaderboard' });
  }
});

/**
 * @route   POST /api/gamification/award
 * @desc    Award points for an action (used internally by other routes)
 * @access  Private
 */
router.post('/award', authMiddleware, async (req, res) => {
  try {
    const { action, metadata } = req.body;
    
    if (!action) {
      return res.status(400).json({ message: 'Action is required' });
    }

    const result = await gamificationService.awardPoints(req.user.id, action, metadata);
    res.json(result);
  } catch (error) {
    console.error('Error awarding points:', error);
    res.status(500).json({ message: 'Server error awarding points' });
  }
});

/**
 * @route   GET /api/gamification/stats
 * @desc    Get user's detailed stats
 * @access  Private
 */
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const progress = await gamificationService.getUserProgress(req.user.id);
    
    res.json({
      points: progress.points,
      level: progress.level,
      experience: progress.experience,
      experienceToNextLevel: progress.experienceToNextLevel,
      currentStreak: progress.currentStreak,
      longestStreak: progress.longestStreak,
      stats: progress.stats,
      unlockedAchievements: progress.unlockedAchievements,
      totalAchievements: progress.totalAchievements,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ message: 'Server error fetching stats' });
  }
});

/**
 * @route   GET /api/gamification/rank
 * @desc    Get user's current rank on leaderboard
 * @access  Private
 */
router.get('/rank', authMiddleware, async (req, res) => {
  try {
    const rank = await gamificationService.getUserRank(req.user.id);
    const progress = await gamificationService.getUserProgress(req.user.id);
    
    res.json({
      rank,
      points: progress.points,
      level: progress.level,
    });
  } catch (error) {
    console.error('Error fetching rank:', error);
    res.status(500).json({ message: 'Server error fetching rank' });
  }
});

module.exports = router;
