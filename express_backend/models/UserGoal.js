const mongoose = require('mongoose');

const userGoalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  // Personal Information
  age: {
    type: Number,
    required: true,
    min: 13,
    max: 120
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: true
  },
  weight: {
    type: Number,
    required: true,
    min: 20, // kg
    max: 500
  },
  height: {
    type: Number,
    required: true,
    min: 100, // cm
    max: 300
  },
  // Activity Level
  activityLevel: {
    type: String,
    enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'],
    required: true,
    default: 'moderate'
  },
  // Goal Type
  goalType: {
    type: String,
    enum: ['weight_loss', 'weight_gain', 'maintenance', 'muscle_gain'],
    required: true,
    default: 'maintenance'
  },
  // Target weight (for weight loss/gain goals)
  targetWeight: {
    type: Number,
    min: 20,
    max: 500
  },
  // Calculated Daily Targets
  dailyCalorieTarget: {
    type: Number,
    required: true
  },
  dailyProteinTarget: {
    type: Number, // grams
    required: true
  },
  dailyCarbsTarget: {
    type: Number, // grams
    required: true
  },
  dailyFatTarget: {
    type: Number, // grams
    required: true
  },
  // Preferences
  dietaryPreferences: [{
    type: String,
    enum: ['vegetarian', 'vegan', 'keto', 'paleo', 'gluten_free', 'dairy_free', 'halal', 'kosher']
  }],
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
userGoalSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Static method to calculate BMR (Basal Metabolic Rate) using Mifflin-St Jeor Equation
userGoalSchema.statics.calculateBMR = function(weight, height, age, gender) {
  // weight in kg, height in cm
  let bmr;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }
  return Math.round(bmr);
};

// Static method to calculate TDEE (Total Daily Energy Expenditure)
userGoalSchema.statics.calculateTDEE = function(bmr, activityLevel) {
  const activityMultipliers = {
    sedentary: 1.2,      // Little or no exercise
    light: 1.375,        // Light exercise 1-3 days/week
    moderate: 1.55,      // Moderate exercise 3-5 days/week
    active: 1.725,       // Heavy exercise 6-7 days/week
    very_active: 1.9     // Very heavy exercise, physical job
  };
  
  return Math.round(bmr * activityMultipliers[activityLevel]);
};

// Static method to calculate daily targets based on goals
userGoalSchema.statics.calculateDailyTargets = function(weight, height, age, gender, activityLevel, goalType) {
  const bmr = this.calculateBMR(weight, height, age, gender);
  const tdee = this.calculateTDEE(bmr, activityLevel);
  
  let calorieTarget;
  let proteinPercentage = 30;
  let carbsPercentage = 40;
  let fatPercentage = 30;
  
  // Adjust calories based on goal
  switch(goalType) {
    case 'weight_loss':
      calorieTarget = tdee - 500; // 500 calorie deficit for ~0.5kg/week loss
      proteinPercentage = 35; // Higher protein for muscle preservation
      carbsPercentage = 35;
      fatPercentage = 30;
      break;
    case 'weight_gain':
      calorieTarget = tdee + 500; // 500 calorie surplus
      proteinPercentage = 25;
      carbsPercentage = 45;
      fatPercentage = 30;
      break;
    case 'muscle_gain':
      calorieTarget = tdee + 300; // Moderate surplus
      proteinPercentage = 35; // High protein for muscle building
      carbsPercentage = 40;
      fatPercentage = 25;
      break;
    case 'maintenance':
    default:
      calorieTarget = tdee;
      break;
  }
  
  // Calculate macros (1g protein = 4 cal, 1g carbs = 4 cal, 1g fat = 9 cal)
  const proteinGrams = Math.round((calorieTarget * proteinPercentage / 100) / 4);
  const carbsGrams = Math.round((calorieTarget * carbsPercentage / 100) / 4);
  const fatGrams = Math.round((calorieTarget * fatPercentage / 100) / 9);
  
  return {
    dailyCalorieTarget: calorieTarget,
    dailyProteinTarget: proteinGrams,
    dailyCarbsTarget: carbsGrams,
    dailyFatTarget: fatGrams,
    bmr,
    tdee
  };
};

const UserGoal = mongoose.model('UserGoal', userGoalSchema);

module.exports = UserGoal;
