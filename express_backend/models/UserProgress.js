const mongoose = require('mongoose');

const userProgressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  // Gamification Stats
  points: {
    type: Number,
    default: 0
  },
  level: {
    type: Number,
    default: 1
  },
  experience: {
    type: Number,
    default: 0
  },
  currentStreak: {
    type: Number,
    default: 0
  },
  longestStreak: {
    type: Number,
    default: 0
  },
  lastActivityDate: {
    type: Date,
    default: Date.now
  },
  // Achievements
  achievements: [{
    achievementId: String,
    unlockedAt: Date,
    progress: Number
  }],
  // Statistics
  stats: {
    totalPredictions: { type: Number, default: 0 },
    totalCaloriesLogged: { type: Number, default: 0 },
    totalDaysTracked: { type: Number, default: 0 },
    multiFoodScans: { type: Number, default: 0 },
    healthyMeals: { type: Number, default: 0 },
    
    // Nutrition Goal Achievements (Personalized)
    perfectDays: { type: Number, default: 0 }, // Days hitting all macro goals
    goalStreak: { type: Number, default: 0 }, // Current streak of hitting goals
    longestGoalStreak: { type: Number, default: 0 }, // Longest goal streak
    lastGoalDate: { type: Date, default: null }, // Last day goals were hit
    
    proteinGoalsHit: { type: Number, default: 0 }, // Total days hitting protein goal
    proteinStreak: { type: Number, default: 0 }, // Current protein streak
    longestProteinStreak: { type: Number, default: 0 },
    lastProteinGoalDate: { type: Date, default: null },
    
    macroBalance: { type: Number, default: 0 }, // Days with perfect macro ratios (within 5%)
    caloriePrecision: { type: Number, default: 0 }, // Days within 5% of calorie goal
    healthyWeeks: { type: Number, default: 0 }, // Weeks hitting goals 5/7 days
    
    goalsSet: { type: Boolean, default: false }, // Has user set nutrition goals
    
    // Time-based stats
    weekendScans: { type: Number, default: 0 }, // Weekend tracking days
    earlyMorningScans: { type: Number, default: 0 }, // Scans before 9am
    nightOwlScans: { type: Number, default: 0 }, // Scans after 8pm
    
    // Variety & Exploration
    varietyScore: { type: Number, default: 0 }, // Unique foods tried
    
    // Meal Planning & Recipe stats
    mealPlansCreated: { type: Number, default: 0 },
    recipesSaved: { type: Number, default: 0 },
    weeklyPlans: { type: Number, default: 0 },
    cookingStreak: { type: Number, default: 0 },
    
    // Social stats
    mealsShared: { type: Number, default: 0 },
    reviewsWritten: { type: Number, default: 0 },
    friendsCount: { type: Number, default: 0 },
    
    // Additional tracking
    caloriesTracked: { type: Number, default: 0 },
    breakfastCount: { type: Number, default: 0 },
    lunchCount: { type: Number, default: 0 },
    dinnerCount: { type: Number, default: 0 },
    snackCount: { type: Number, default: 0 },
  },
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
userProgressSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to add points and check level up
userProgressSchema.methods.addPoints = function(points) {
  this.points += points;
  this.experience += points;
  
  // Level calculation: Level = floor(sqrt(experience / 100))
  const newLevel = Math.floor(Math.sqrt(this.experience / 100)) + 1;
  const leveledUp = newLevel > this.level;
  this.level = newLevel;
  
  return { leveledUp, newLevel: this.level, pointsAdded: points };
};

// Method to update streak
userProgressSchema.methods.updateStreak = function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const lastActivity = new Date(this.lastActivityDate);
  lastActivity.setHours(0, 0, 0, 0);
  
  const diffDays = Math.floor((today - lastActivity) / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    // Same day, no change
    return { streakMaintained: true, currentStreak: this.currentStreak };
  } else if (diffDays === 1) {
    // Consecutive day
    this.currentStreak += 1;
    if (this.currentStreak > this.longestStreak) {
      this.longestStreak = this.currentStreak;
    }
    this.lastActivityDate = new Date();
    return { streakMaintained: true, currentStreak: this.currentStreak };
  } else {
    // Streak broken
    const oldStreak = this.currentStreak;
    this.currentStreak = 1;
    this.lastActivityDate = new Date();
    return { streakMaintained: false, currentStreak: this.currentStreak, oldStreak };
  }
};

// Method to check if achievement is unlocked
userProgressSchema.methods.hasAchievement = function(achievementId) {
  return this.achievements.some(a => a.achievementId === achievementId);
};

// Method to unlock achievement
userProgressSchema.methods.unlockAchievement = function(achievementId) {
  if (!this.hasAchievement(achievementId)) {
    this.achievements.push({
      achievementId,
      unlockedAt: new Date(),
      progress: 100
    });
    return true;
  }
  return false;
};

const UserProgress = mongoose.model('UserProgress', userProgressSchema);

module.exports = UserProgress;
