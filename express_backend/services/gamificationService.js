const UserProgress = require('../models/UserProgress');
const { ACHIEVEMENTS, POINTS } = require('../config/achievements');

class GamificationService {
  /**
   * Check and award achievements based on user progress
   * @param {String} userId - User ID
   * @returns {Array} - Newly unlocked achievements
   */
  async checkAchievements(userId) {
    const progress = await UserProgress.findOne({ userId });
    if (!progress) return [];

    const newlyUnlocked = [];

    // Check each achievement
    for (const achievement of Object.values(ACHIEVEMENTS)) {
      // Skip if already unlocked
      if (progress.hasAchievement(achievement.id)) continue;

      // Check if requirement is met
      if (this.checkRequirement(progress, achievement.requirement)) {
        await progress.unlockAchievement(achievement.id, achievement.points);
        newlyUnlocked.push(achievement);
      }
    }

    return newlyUnlocked;
  }

  /**
   * Check if a specific requirement is met
   * @param {Object} progress - UserProgress document
   * @param {Object} requirement - Achievement requirement
   * @returns {Boolean}
   */
  checkRequirement(progress, requirement) {
    const { type, count, value } = requirement;
    const stats = progress.stats;

    switch (type) {
      case 'predictions':
        return stats.totalPredictions >= count;
      
      case 'streak':
        return progress.currentStreak >= count || progress.longestStreak >= count;
      
      case 'multiFoodScans':
        return stats.multiFoodScans >= count;
      
      case 'perfectDays':
        return stats.perfectDays >= count;
      
      case 'goalStreak':
        return stats.goalStreak >= count || stats.longestGoalStreak >= count;
      
      case 'proteinPower':
        return stats.proteinGoalsHit >= count;
      
      case 'proteinStreak':
        return stats.proteinStreak >= count || stats.longestProteinStreak >= count;
      
      case 'macroBalance':
        return stats.macroBalance >= count;
      
      case 'caloriePrecision':
        return stats.caloriePrecision >= count;
      
      case 'healthyWeeks':
        return stats.healthyWeeks >= count;
      
      case 'varietyScore':
        return stats.varietyScore >= count;
      
      case 'earlyBird':
        return stats.earlyMorningScans >= count;
      
      case 'weekendWarrior':
        return stats.weekendScans >= count;
      
      case 'mealPlansCreated':
        return stats.mealPlansCreated >= count;
      
      case 'recipesSaved':
        return stats.recipesSaved >= count;
      
      case 'weeklyPlans':
        return stats.weeklyPlans >= count;
      
      case 'cookingStreak':
        return stats.cookingStreak >= count;
      
      case 'healthyMeals':
        return stats.healthyMeals >= count;
      
      case 'mealsShared':
        return stats.mealsShared >= count;
      
      case 'reviewsWritten':
        return stats.reviewsWritten >= count;
      
      case 'special':
        // Special achievements with custom logic
        if (value === 'goals_set') {
          return stats.goalsSet === true;
        }
        return false;
      
      default:
        return false;
    }
  }

  /**
   * Award points for an action and check for achievements
   * @param {String} userId - User ID
   * @param {String} action - Action type
   * @param {Object} metadata - Additional metadata for the action
   * @returns {Object} - { pointsAwarded, levelUp, newAchievements }
   */
  async awardPoints(userId, action, metadata = {}) {
    let progress = await UserProgress.findOne({ userId });
    
    // Create progress if it doesn't exist
    if (!progress) {
      progress = new UserProgress({ userId });
    }

    let pointsAwarded = 0;
    const oldLevel = progress.level;

    // Determine points based on action
    switch (action) {
      case 'MEAL_LOGGED':
        pointsAwarded = POINTS.MEAL_LOGGED;
        progress.stats.totalPredictions += 1;
        
        // Update meal type stats
        if (metadata.mealType) {
          const mealKey = `${metadata.mealType.toLowerCase()}Count`;
          if (progress.stats[mealKey] !== undefined) {
            progress.stats[mealKey] += 1;
          }
        }
        
        // Update calories tracked
        if (metadata.calories) {
          progress.stats.caloriesTracked += metadata.calories;
        }
        
        // Update time-based stats
        if (metadata.isEarlyMorning) {
          progress.stats.earlyMorningScans += 1;
        }
        if (metadata.isWeekend) {
          progress.stats.weekendScans += 1;
        }
        
        // Update variety score
        if (metadata.isNewFood) {
          progress.stats.varietyScore += 1;
        }
        
        // Update streak
        await progress.updateStreak();
        break;

      case 'MULTI_FOOD_SCAN':
        pointsAwarded = POINTS.MULTI_FOOD_SCAN;
        progress.stats.multiFoodScans += 1;
        progress.stats.totalPredictions += 1;
        await progress.updateStreak();
        break;

      case 'GOAL_HIT':
        pointsAwarded = POINTS.GOAL_HIT;
        if (metadata.goalType === 'protein') {
          progress.stats.proteinGoalsHit += 1;
        }
        break;

      case 'PERFECT_DAY':
        pointsAwarded = POINTS.PERFECT_DAY;
        progress.stats.perfectDays += 1;
        break;

      case 'GOAL_SET':
        progress.stats.goalsSet = true;
        break;

      case 'DAILY_STREAK':
        pointsAwarded = POINTS.DAILY_STREAK;
        break;

      default:
        pointsAwarded = 0;
    }

    // Add points and save
    const levelUp = await progress.addPoints(pointsAwarded);
    await progress.save();

    // Check for new achievements
    const newAchievements = await this.checkAchievements(userId);

    return {
      pointsAwarded,
      levelUp,
      newLevel: progress.level,
      oldLevel,
      totalPoints: progress.points,
      experience: progress.experience,
      newAchievements,
      currentStreak: progress.currentStreak,
    };
  }

  /**
   * Get user progress with achievement details
   * @param {String} userId - User ID
   * @returns {Object} - Progress with achievement data
   */
  async getUserProgress(userId) {
    let progress = await UserProgress.findOne({ userId });
    
    if (!progress) {
      progress = new UserProgress({ userId });
      await progress.save();
    }

    // Get all achievements with unlock status
    const achievementsWithStatus = Object.values(ACHIEVEMENTS).map(achievement => {
      const unlocked = progress.achievements.find(a => a.achievementId === achievement.id);
      
      return {
        ...achievement,
        unlocked: !!unlocked,
        unlockedAt: unlocked?.unlockedAt || null,
        progress: this.getAchievementProgress(progress, achievement),
      };
    });

    // Group achievements by category
    const groupedAchievements = achievementsWithStatus.reduce((acc, achievement) => {
      if (!acc[achievement.category]) {
        acc[achievement.category] = [];
      }
      acc[achievement.category].push(achievement);
      return acc;
    }, {});

    return {
      userId: progress.userId,
      points: progress.points,
      level: progress.level,
      experience: progress.experience,
      currentStreak: progress.currentStreak,
      longestStreak: progress.longestStreak,
      stats: progress.stats,
      achievements: groupedAchievements,
      totalAchievements: Object.keys(ACHIEVEMENTS).length,
      unlockedAchievements: progress.achievements.length,
      experienceToNextLevel: Math.pow(progress.level + 1, 2) * 100 - progress.experience,
    };
  }

  /**
   * Get progress towards an achievement
   * @param {Object} progress - UserProgress document
   * @param {Object} achievement - Achievement object
   * @returns {Object} - { current, required, percentage }
   */
  getAchievementProgress(progress, achievement) {
    const { type, count, value } = achievement.requirement;
    const stats = progress.stats;
    let current = 0;
    let required = count;

    switch (type) {
      case 'predictions':
        current = stats.totalPredictions;
        break;
      
      case 'streak':
        current = Math.max(progress.currentStreak, progress.longestStreak);
        break;
      
      case 'multiFoodScans':
        current = stats.multiFoodScans;
        break;
      
      case 'perfectDays':
        current = stats.perfectDays;
        break;
      
      case 'goalStreak':
        current = Math.max(stats.goalStreak, stats.longestGoalStreak);
        break;
      
      case 'proteinPower':
        current = stats.proteinGoalsHit;
        break;
      
      case 'proteinStreak':
        current = Math.max(stats.proteinStreak, stats.longestProteinStreak);
        break;
      
      case 'macroBalance':
        current = stats.macroBalance;
        break;
      
      case 'caloriePrecision':
        current = stats.caloriePrecision;
        break;
      
      case 'healthyWeeks':
        current = stats.healthyWeeks;
        break;
      
      case 'varietyScore':
        current = stats.varietyScore;
        break;
      
      case 'earlyBird':
        current = stats.earlyMorningScans;
        break;
      
      case 'weekendWarrior':
        current = stats.weekendScans;
        break;
      
      case 'mealPlansCreated':
        current = stats.mealPlansCreated;
        break;
      
      case 'recipesSaved':
        current = stats.recipesSaved;
        break;
      
      case 'weeklyPlans':
        current = stats.weeklyPlans;
        break;
      
      case 'cookingStreak':
        current = stats.cookingStreak;
        break;
      
      case 'healthyMeals':
        current = stats.healthyMeals;
        break;
      
      case 'mealsShared':
        current = stats.mealsShared;
        break;
      
      case 'reviewsWritten':
        current = stats.reviewsWritten;
        break;
      
      case 'special':
        if (value === 'goals_set') {
          current = stats.goalsSet ? 1 : 0;
          required = 1;
        }
        break;
      
      default:
        current = 0;
        required = 1;
    }

    const percentage = Math.min(100, Math.round((current / required) * 100));

    return {
      current: Math.min(current, required),
      required,
      percentage,
    };
  }

  /**
   * Get leaderboard
   * @param {Number} limit - Number of users to return
   * @returns {Array} - Top users
   */
  async getLeaderboard(limit = 10) {
    const topUsers = await UserProgress.find()
      .sort({ points: -1, level: -1 })
      .limit(limit)
      .populate('userId', 'username email')
      .lean();

    return topUsers.map((progress, index) => ({
      rank: index + 1,
      userId: progress.userId._id,
      username: progress.userId.username || progress.userId.email?.split('@')[0] || 'Anonymous',
      points: progress.points,
      level: progress.level,
      achievements: progress.achievements.length,
      currentStreak: progress.currentStreak,
    }));
  }

  /**
   * Get Goal Achievers Leaderboard (most days hitting all goals)
   * @param {Number} limit - Number of users to return
   * @returns {Array} - Top users
   */
  async getGoalAchieversLeaderboard(limit = 10) {
    const topUsers = await UserProgress.find()
      .sort({ 'stats.perfectDays': -1, 'stats.goalStreak': -1 })
      .limit(limit)
      .populate('userId', 'username email')
      .lean();

    return topUsers.map((progress, index) => ({
      rank: index + 1,
      userId: progress.userId._id,
      username: progress.userId.username || progress.userId.email?.split('@')[0] || 'Anonymous',
      perfectDays: progress.stats.perfectDays,
      goalStreak: progress.stats.goalStreak,
      longestGoalStreak: progress.stats.longestGoalStreak,
      level: progress.level,
      achievements: progress.achievements.length,
    }));
  }

  /**
   * Get Consistency Champions Leaderboard (longest goal streaks)
   * @param {Number} limit - Number of users to return
   * @returns {Array} - Top users
   */
  async getConsistencyLeaderboard(limit = 10) {
    const topUsers = await UserProgress.find()
      .sort({ 'stats.longestGoalStreak': -1, 'stats.goalStreak': -1 })
      .limit(limit)
      .populate('userId', 'username email')
      .lean();

    return topUsers.map((progress, index) => ({
      rank: index + 1,
      userId: progress.userId._id,
      username: progress.userId.username || progress.userId.email?.split('@')[0] || 'Anonymous',
      longestGoalStreak: progress.stats.longestGoalStreak,
      currentGoalStreak: progress.stats.goalStreak,
      perfectDays: progress.stats.perfectDays,
      level: progress.level,
      achievements: progress.achievements.length,
    }));
  }

  /**
   * Get Balanced Eaters Leaderboard (best macro balance)
   * @param {Number} limit - Number of users to return
   * @returns {Array} - Top users
   */
  async getBalancedEatersLeaderboard(limit = 10) {
    const topUsers = await UserProgress.find()
      .sort({ 'stats.macroBalance': -1, 'stats.caloriePrecision': -1 })
      .limit(limit)
      .populate('userId', 'username email')
      .lean();

    return topUsers.map((progress, index) => ({
      rank: index + 1,
      userId: progress.userId._id,
      username: progress.userId.username || progress.userId.email?.split('@')[0] || 'Anonymous',
      macroBalance: progress.stats.macroBalance,
      caloriePrecision: progress.stats.caloriePrecision,
      perfectDays: progress.stats.perfectDays,
      level: progress.level,
      achievements: progress.achievements.length,
    }));
  }

  /**
   * Get Streak Leaders Leaderboard (longest activity streaks)
   * @param {Number} limit - Number of users to return
   * @returns {Array} - Top users
   */
  async getStreakLeaderboard(limit = 10) {
    const topUsers = await UserProgress.find()
      .sort({ longestStreak: -1, currentStreak: -1 })
      .limit(limit)
      .populate('userId', 'username email')
      .lean();

    return topUsers.map((progress, index) => ({
      rank: index + 1,
      userId: progress.userId._id,
      username: progress.userId.username || progress.userId.email?.split('@')[0] || 'Anonymous',
      longestStreak: progress.longestStreak,
      currentStreak: progress.currentStreak,
      points: progress.points,
      level: progress.level,
      achievements: progress.achievements.length,
    }));
  }

  /**
   * Get user's leaderboard rank
   * @param {String} userId - User ID
   * @returns {Number} - User's rank
   */
  async getUserRank(userId) {
    const progress = await UserProgress.findOne({ userId });
    if (!progress) return null;

    const rank = await UserProgress.countDocuments({
      $or: [
        { points: { $gt: progress.points } },
        { 
          points: progress.points, 
          level: { $gt: progress.level } 
        }
      ]
    });

    return rank + 1;
  }

  /**
   * Get user's Goal Achievers rank
   * @param {String} userId - User ID
   * @returns {Number} - User's rank
   */
  async getUserGoalRank(userId) {
    const progress = await UserProgress.findOne({ userId });
    if (!progress) return null;

    const rank = await UserProgress.countDocuments({
      $or: [
        { 'stats.perfectDays': { $gt: progress.stats.perfectDays } },
        { 
          'stats.perfectDays': progress.stats.perfectDays,
          'stats.goalStreak': { $gt: progress.stats.goalStreak }
        }
      ]
    });

    return rank + 1;
  }

  /**
   * Get user's Consistency rank
   * @param {String} userId - User ID
   * @returns {Number} - User's rank
   */
  async getUserConsistencyRank(userId) {
    const progress = await UserProgress.findOne({ userId });
    if (!progress) return null;

    const rank = await UserProgress.countDocuments({
      $or: [
        { 'stats.longestGoalStreak': { $gt: progress.stats.longestGoalStreak } },
        { 
          'stats.longestGoalStreak': progress.stats.longestGoalStreak,
          'stats.goalStreak': { $gt: progress.stats.goalStreak }
        }
      ]
    });

    return rank + 1;
  }

  /**
   * Get user's Balance rank
   * @param {String} userId - User ID
   * @returns {Number} - User's rank
   */
  async getUserBalanceRank(userId) {
    const progress = await UserProgress.findOne({ userId });
    if (!progress) return null;

    const rank = await UserProgress.countDocuments({
      $or: [
        { 'stats.macroBalance': { $gt: progress.stats.macroBalance } },
        { 
          'stats.macroBalance': progress.stats.macroBalance,
          'stats.caloriePrecision': { $gt: progress.stats.caloriePrecision }
        }
      ]
    });

    return rank + 1;
  }

  /**
   * Get user's Streak rank
   * @param {String} userId - User ID
   * @returns {Number} - User's rank
   */
  async getUserStreakRank(userId) {
    const progress = await UserProgress.findOne({ userId });
    if (!progress) return null;

    const rank = await UserProgress.countDocuments({
      $or: [
        { longestStreak: { $gt: progress.longestStreak } },
        { 
          longestStreak: progress.longestStreak,
          currentStreak: { $gt: progress.currentStreak }
        }
      ]
    });

    return rank + 1;
  }
}

module.exports = new GamificationService();
