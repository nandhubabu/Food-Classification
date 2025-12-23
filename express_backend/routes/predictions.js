const express = require('express');
const router = express.Router();
const Prediction = require('../models/Prediction');
const { authMiddleware } = require('../middleware/auth');
const gamificationService = require('../services/gamificationService');

/**
 * @route   POST /api/predictions
 * @desc    Save a prediction with gamification
 * @access  Private
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      predictedFood,
      confidence,
      portionSize,
      adjustedCalories,
      nutrition,
      mealType,
      tags,
      notes,
      multiFoodMode,
      multiFoodResults
    } = req.body;

    // Create prediction
    const prediction = new Prediction({
      userId: req.user.id,
      predictedFood,
      confidence,
      portionSize,
      adjustedCalories,
      nutrition,
      mealType,
      tags,
      notes,
      multiFoodMode,
      multiFoodResults
    });

    await prediction.save();

    // Prepare gamification metadata
    const metadata = {
      mealType,
      calories: multiFoodMode 
        ? multiFoodResults?.totalCalories 
        : (nutrition?.calories || adjustedCalories),
    };

    // Check if it's early morning (before 9 AM)
    const hour = new Date().getHours();
    if (hour < 9 && mealType === 'breakfast') {
      metadata.isEarlyMorning = true;
    }

    // Check if it's weekend
    const dayOfWeek = new Date().getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      metadata.isWeekend = true;
    }

    // Check if it's a new food (for variety tracking)
    const previousPredictions = await Prediction.find({
      userId: req.user.id,
      predictedFood
    }).limit(1);
    
    if (previousPredictions.length === 0) {
      metadata.isNewFood = true;
    }

    // Award points based on mode
    let gamificationResult;
    if (multiFoodMode) {
      gamificationResult = await gamificationService.awardPoints(
        req.user.id,
        'MULTI_FOOD_SCAN',
        metadata
      );
    } else {
      gamificationResult = await gamificationService.awardPoints(
        req.user.id,
        'MEAL_LOGGED',
        metadata
      );
    }

    res.json({
      success: true,
      prediction,
      gamification: {
        pointsAwarded: gamificationResult.pointsAwarded,
        totalPoints: gamificationResult.totalPoints,
        level: gamificationResult.newLevel,
        levelUp: gamificationResult.levelUp,
        currentStreak: gamificationResult.currentStreak,
        newAchievements: gamificationResult.newAchievements
      }
    });
  } catch (error) {
    console.error('Error saving prediction:', error);
    res.status(500).json({ message: 'Server error saving prediction' });
  }
});

/**
 * @route   GET /api/predictions
 * @desc    Get user's predictions (with pagination)
 * @access  Private
 */
router.get('/', authMiddleware, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const predictions = await Prediction.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Prediction.countDocuments({ userId: req.user.id });

    res.json({
      success: true,
      predictions,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPredictions: total,
        hasMore: skip + predictions.length < total
      }
    });
  } catch (error) {
    console.error('Error fetching predictions:', error);
    res.status(500).json({ message: 'Server error fetching predictions' });
  }
});

/**
 * @route   GET /api/predictions/:id
 * @desc    Get a specific prediction
 * @access  Private
 */
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const prediction = await Prediction.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!prediction) {
      return res.status(404).json({ message: 'Prediction not found' });
    }

    res.json({ success: true, prediction });
  } catch (error) {
    console.error('Error fetching prediction:', error);
    res.status(500).json({ message: 'Server error fetching prediction' });
  }
});

/**
 * @route   DELETE /api/predictions/:id
 * @desc    Delete a prediction
 * @access  Private
 */
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const prediction = await Prediction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!prediction) {
      return res.status(404).json({ message: 'Prediction not found' });
    }

    res.json({ success: true, message: 'Prediction deleted' });
  } catch (error) {
    console.error('Error deleting prediction:', error);
    res.status(500).json({ message: 'Server error deleting prediction' });
  }
});

module.exports = router;
