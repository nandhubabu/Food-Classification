const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  // For single food prediction
  predictedFood: {
    type: String,
    required: function() { return !this.multiFoodMode; }
  },
  confidence: {
    type: Number,
    required: function() { return !this.multiFoodMode; }
  },
  portionSize: {
    type: String,
    enum: ['small', 'medium', 'large', 'extra-large', 'custom'],
    default: 'medium'
  },
  adjustedCalories: {
    type: Number
  },
  // Detailed Nutrition Information
  nutrition: {
    calories: { type: Number, default: 0 },
    protein: { type: Number, default: 0 }, // grams
    carbs: { type: Number, default: 0 },   // grams
    fat: { type: Number, default: 0 },     // grams
    fiber: { type: Number, default: 0 },   // grams
    sugar: { type: Number, default: 0 }    // grams
  },
  // Meal type and tags
  mealType: {
    type: String,
    enum: ['breakfast', 'lunch', 'dinner', 'snack', 'other'],
    default: 'other'
  },
  tags: [String], // e.g., ['healthy', 'homemade', 'restaurant']
  notes: String,
  // For multi-food detection
  multiFoodMode: {
    type: Boolean,
    default: false
  },
  multiFoodResults: {
    predictions: [{
      label: String,
      confidence: Number,
      calories: Number,
      protein: Number,
      carbs: Number,
      fat: Number
    }],
    totalCalories: Number,
    totalProtein: Number,
    totalCarbs: Number,
    totalFat: Number
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
predictionSchema.index({ userId: 1, createdAt: -1 });

const Prediction = mongoose.model('Prediction', predictionSchema);

module.exports = Prediction;
