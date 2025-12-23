const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Prediction = require('../models/Prediction');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validate input
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide username, email, and password'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: existingUser.email === email 
          ? 'Email already registered' 
          : 'Username already taken'
      });
    }

    // Create new user
    const user = await User.create({
      username,
      email,
      password
    });

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        error: messages.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error during registration'
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide email and password'
      });
    }

    // Find user (include password for comparison)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        lastLogin: user.lastLogin
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error during login'
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', authMiddleware, async (req, res) => {
  try {
    res.json({
      success: true,
      user: req.user
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error fetching user data'
    });
  }
});

// @route   GET /api/auth/history
// @desc    Get user's prediction history
// @access  Private
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const predictions = await Prediction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Prediction.countDocuments({ userId: req.user._id });
    const totalPages = Math.ceil(total / limit);

    res.json({
      predictions,
      currentPage: page,
      totalPages,
      totalPredictions: total,
      hasMore: page < totalPages
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error fetching prediction history'
    });
  }
});

// @route   POST /api/auth/history
// @desc    Save a prediction to user's history
// @access  Private
router.post('/history', authMiddleware, async (req, res) => {
  try {
    console.log('📥 Received prediction save request');
    console.log('User ID:', req.user._id);
    console.log('Request body:', JSON.stringify(req.body, null, 2));

    const predictionData = {
      userId: req.user._id,
      ...req.body
    };

    console.log('Creating prediction with data:', JSON.stringify(predictionData, null, 2));

    const prediction = await Prediction.create(predictionData);

    console.log('✅ Prediction saved successfully:', prediction._id);

    res.status(201).json({
      success: true,
      message: 'Prediction saved to history',
      prediction
    });
  } catch (error) {
    console.error('❌ Save prediction error:', error.message);
    console.error('Error details:', error);
    res.status(500).json({
      success: false,
      error: 'Server error saving prediction',
      details: error.message
    });
  }
});

// @route   DELETE /api/auth/history/:id
// @desc    Delete a prediction from history
// @access  Private
router.delete('/history/:id', authMiddleware, async (req, res) => {
  try {
    const prediction = await Prediction.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!prediction) {
      return res.status(404).json({
        success: false,
        error: 'Prediction not found'
      });
    }

    await prediction.deleteOne();

    res.json({
      success: true,
      message: 'Prediction deleted successfully'
    });
  } catch (error) {
    console.error('Delete prediction error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error deleting prediction'
    });
  }
});

// @route   GET /api/auth/stats
// @desc    Get user's statistics
// @access  Private
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const totalPredictions = await Prediction.countDocuments({ userId: req.user._id });
    
    const predictions = await Prediction.find({ userId: req.user._id });
    
    // Count most predicted foods
    const foodCounts = {};
    predictions.forEach(pred => {
      if (pred.multiFoodMode && pred.multiFoodResults && pred.multiFoodResults.predictions) {
        pred.multiFoodResults.predictions.forEach(food => {
          foodCounts[food.label] = (foodCounts[food.label] || 0) + 1;
        });
      } else if (pred.predictedFood) {
        foodCounts[pred.predictedFood] = (foodCounts[pred.predictedFood] || 0) + 1;
      }
    });

    const uniqueFoods = Object.keys(foodCounts).length;

    const topFoods = Object.entries(foodCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([food, count]) => ({ food, count }));

    res.json({
      totalPredictions,
      uniqueFoods,
      topFoods
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error fetching statistics'
    });
  }
});

module.exports = router;
