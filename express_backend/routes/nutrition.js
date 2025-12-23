const express = require('express');
const router = express.Router();
const UserGoal = require('../models/UserGoal');
const Prediction = require('../models/Prediction');
const UserProgress = require('../models/UserProgress');
const { authMiddleware } = require('../middleware/auth');
const gamificationService = require('../services/gamificationService');

/**
 * Helper function to update nutrition goal streaks
 */
async function updateNutritionStreaks(userId, goalsMet) {
  const progress = await UserProgress.findOne({ userId });
  if (!progress) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Update overall goal streak (all macros)
  if (goalsMet.all) {
    const lastGoalDate = progress.stats.lastGoalDate ? new Date(progress.stats.lastGoalDate) : null;
    
    if (lastGoalDate) {
      lastGoalDate.setHours(0, 0, 0, 0);
      const diffDays = Math.floor((today - lastGoalDate) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        // Consecutive day
        progress.stats.goalStreak += 1;
        if (progress.stats.goalStreak > progress.stats.longestGoalStreak) {
          progress.stats.longestGoalStreak = progress.stats.goalStreak;
        }
      } else if (diffDays > 1) {
        // Streak broken
        progress.stats.goalStreak = 1;
      }
      // diffDays === 0 means same day, no change
    } else {
      // First time hitting goal
      progress.stats.goalStreak = 1;
      progress.stats.longestGoalStreak = 1;
    }
    
    progress.stats.lastGoalDate = today;
  }

  // Update protein streak
  if (goalsMet.protein) {
    const lastProteinDate = progress.stats.lastProteinGoalDate ? new Date(progress.stats.lastProteinGoalDate) : null;
    
    if (lastProteinDate) {
      lastProteinDate.setHours(0, 0, 0, 0);
      const diffDays = Math.floor((today - lastProteinDate) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        progress.stats.proteinStreak += 1;
        if (progress.stats.proteinStreak > progress.stats.longestProteinStreak) {
          progress.stats.longestProteinStreak = progress.stats.proteinStreak;
        }
      } else if (diffDays > 1) {
        progress.stats.proteinStreak = 1;
      }
    } else {
      progress.stats.proteinStreak = 1;
      progress.stats.longestProteinStreak = 1;
    }
    
    progress.stats.lastProteinGoalDate = today;
  }

  await progress.save();
}

/**
 * Helper function to check macro balance (within 5% of ideal ratios)
 */
function checkMacroBalance(protein, carbs, fat, goals) {
  const totalCalories = (protein * 4) + (carbs * 4) + (fat * 9);
  if (totalCalories === 0) return false;

  const proteinPercent = (protein * 4 / totalCalories) * 100;
  const carbsPercent = (carbs * 4 / totalCalories) * 100;
  const fatPercent = (fat * 9 / totalCalories) * 100;

  const idealProteinPercent = (goals.protein * 4 / goals.calories) * 100;
  const idealCarbsPercent = (goals.carbs * 4 / goals.calories) * 100;
  const idealFatPercent = (goals.fat * 9 / goals.calories) * 100;

  const proteinDiff = Math.abs(proteinPercent - idealProteinPercent);
  const carbsDiff = Math.abs(carbsPercent - idealCarbsPercent);
  const fatDiff = Math.abs(fatPercent - idealFatPercent);

  // All macros within 5% of ideal ratio
  return proteinDiff <= 5 && carbsDiff <= 5 && fatDiff <= 5;
}

// @route   POST /api/nutrition/goals
// @desc    Set or update user dietary goals
// @access  Private
router.post('/goals', authMiddleware, async (req, res) => {
  try {
    const { age, gender, weight, height, activityLevel, goalType, targetWeight, dietaryPreferences } = req.body;

    // Validate required fields
    if (!age || !gender || !weight || !height || !activityLevel || !goalType) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Calculate daily targets
    const targets = UserGoal.calculateDailyTargets(
      weight,
      height,
      age,
      gender,
      activityLevel,
      goalType
    );

    // Check if user already has goals
    let userGoal = await UserGoal.findOne({ userId: req.user.id });

    if (userGoal) {
      // Update existing goals
      userGoal.age = age;
      userGoal.gender = gender;
      userGoal.weight = weight;
      userGoal.height = height;
      userGoal.activityLevel = activityLevel;
      userGoal.goalType = goalType;
      userGoal.targetWeight = targetWeight;
      userGoal.dailyCalorieTarget = targets.dailyCalorieTarget;
      userGoal.dailyProteinTarget = targets.dailyProteinTarget;
      userGoal.dailyCarbsTarget = targets.dailyCarbsTarget;
      userGoal.dailyFatTarget = targets.dailyFatTarget;
      userGoal.dietaryPreferences = dietaryPreferences || [];
      
      await userGoal.save();
    } else {
      // Create new goals
      userGoal = new UserGoal({
        userId: req.user.id,
        age,
        gender,
        weight,
        height,
        activityLevel,
        goalType,
        targetWeight,
        dailyCalorieTarget: targets.dailyCalorieTarget,
        dailyProteinTarget: targets.dailyProteinTarget,
        dailyCarbsTarget: targets.dailyCarbsTarget,
        dailyFatTarget: targets.dailyFatTarget,
        dietaryPreferences: dietaryPreferences || []
      });
      
      await userGoal.save();
    }

    // Award achievement for setting goals (first time only)
    if (!userGoal) {
      await gamificationService.awardPoints(req.user.id, 'GOAL_SET');
    }

    res.json({
      success: true,
      goal: userGoal,
      calculations: {
        bmr: targets.bmr,
        tdee: targets.tdee
      }
    });
  } catch (error) {
    console.error('Error setting goals:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/nutrition/goals
// @desc    Get user dietary goals
// @access  Private
router.get('/goals', authMiddleware, async (req, res) => {
  try {
    const userGoal = await UserGoal.findOne({ userId: req.user.id });
    
    if (!userGoal) {
      return res.status(404).json({ message: 'No goals set. Please set your dietary goals first.' });
    }

    res.json({ success: true, goal: userGoal });
  } catch (error) {
    console.error('Error getting goals:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/nutrition/daily-intake
// @desc    Get today's nutrition intake
// @access  Private
router.get('/daily-intake', authMiddleware, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get all predictions for today
    const predictions = await Prediction.find({
      userId: req.user.id,
      createdAt: { $gte: today, $lt: tomorrow }
    });

    // Calculate totals
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;

    predictions.forEach(pred => {
      if (pred.multiFoodMode && pred.multiFoodResults) {
        totalCalories += pred.multiFoodResults.totalCalories || 0;
        totalProtein += pred.multiFoodResults.totalProtein || 0;
        totalCarbs += pred.multiFoodResults.totalCarbs || 0;
        totalFat += pred.multiFoodResults.totalFat || 0;
      } else if (pred.nutrition) {
        totalCalories += pred.nutrition.calories || pred.adjustedCalories || 0;
        totalProtein += pred.nutrition.protein || 0;
        totalCarbs += pred.nutrition.carbs || 0;
        totalFat += pred.nutrition.fat || 0;
      } else if (pred.adjustedCalories) {
        totalCalories += pred.adjustedCalories;
      }
    });

    // Get user goals for comparison
    const userGoal = await UserGoal.findOne({ userId: req.user.id });

    const response = {
      success: true,
      date: today,
      intake: {
        calories: Math.round(totalCalories),
        protein: Math.round(totalProtein),
        carbs: Math.round(totalCarbs),
        fat: Math.round(totalFat)
      },
      mealsCount: predictions.length,
      meals: predictions.map(p => ({
        id: p._id,
        food: p.predictedFood || 'Multiple Foods',
        mealType: p.mealType,
        calories: p.nutrition?.calories || p.adjustedCalories || 0,
        protein: p.nutrition?.protein || 0,
        carbs: p.nutrition?.carbs || 0,
        fat: p.nutrition?.fat || 0,
        time: p.createdAt
      }))
    };

    // Add goals if available
    if (userGoal) {
      response.goals = {
        calories: userGoal.dailyCalorieTarget,
        protein: userGoal.dailyProteinTarget,
        carbs: userGoal.dailyCarbsTarget,
        fat: userGoal.dailyFatTarget
      };
      
      response.progress = {
        calories: Math.round((totalCalories / userGoal.dailyCalorieTarget) * 100),
        protein: Math.round((totalProtein / userGoal.dailyProteinTarget) * 100),
        carbs: Math.round((totalCarbs / userGoal.dailyCarbsTarget) * 100),
        fat: Math.round((totalFat / userGoal.dailyFatTarget) * 100)
      };

      // Check for goal achievements
      const caloriesOnTarget = Math.abs(totalCalories - userGoal.dailyCalorieTarget) <= (userGoal.dailyCalorieTarget * 0.1); // Within 10%
      const proteinOnTarget = totalProtein >= userGoal.dailyProteinTarget * 0.9; // At least 90%
      const carbsOnTarget = Math.abs(totalCarbs - userGoal.dailyCarbsTarget) <= (userGoal.dailyCarbsTarget * 0.1);
      const fatOnTarget = Math.abs(totalFat - userGoal.dailyFatTarget) <= (userGoal.dailyFatTarget * 0.1);
      
      const allMacrosOnTarget = caloriesOnTarget && proteinOnTarget && carbsOnTarget && fatOnTarget;
      
      // Calorie precision (within 5%)
      const caloriePrecision = Math.abs(totalCalories - userGoal.dailyCalorieTarget) <= (userGoal.dailyCalorieTarget * 0.05);
      
      // Macro balance check
      const perfectMacroBalance = checkMacroBalance(
        totalProtein,
        totalCarbs,
        totalFat,
        {
          calories: userGoal.dailyCalorieTarget,
          protein: userGoal.dailyProteinTarget,
          carbs: userGoal.dailyCarbsTarget,
          fat: userGoal.dailyFatTarget
        }
      );

      // Get or create progress document
      let progress = await UserProgress.findOne({ userId: req.user.id });
      if (!progress) {
        progress = new UserProgress({ userId: req.user.id });
        await progress.save();
      }

      // Update nutrition-based stats
      if (proteinOnTarget) {
        progress.stats.proteinGoalsHit += 1;
        await gamificationService.awardPoints(req.user.id, 'GOAL_HIT', { goalType: 'protein' });
      }

      if (allMacrosOnTarget) {
        progress.stats.perfectDays += 1;
        await gamificationService.awardPoints(req.user.id, 'PERFECT_DAY');
      }

      if (caloriePrecision) {
        progress.stats.caloriePrecision += 1;
      }

      if (perfectMacroBalance) {
        progress.stats.macroBalance += 1;
      }

      await progress.save();

      // Update goal streaks
      await updateNutritionStreaks(req.user.id, {
        all: allMacrosOnTarget,
        protein: proteinOnTarget
      });

      // Check for newly unlocked achievements
      const newAchievements = await gamificationService.checkAchievements(req.user.id);

      response.goalsMet = {
        calories: caloriesOnTarget,
        protein: proteinOnTarget,
        carbs: carbsOnTarget,
        fat: fatOnTarget,
        all: allMacrosOnTarget,
        caloriePrecision,
        macroBalance: perfectMacroBalance
      };
      
      // Include newly unlocked achievements in response
      if (newAchievements && newAchievements.length > 0) {
        response.newAchievements = newAchievements;
      }
    }

    res.json(response);
  } catch (error) {
    console.error('Error getting daily intake:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/nutrition/report/:period
// @desc    Get nutrition report (daily/weekly/monthly)
// @access  Private
router.get('/report/:period', authMiddleware, async (req, res) => {
  try {
    const { period } = req.params; // 'daily', 'weekly', 'monthly'
    const now = new Date();
    let startDate = new Date();
    let groupByFormat;

    // Set date range based on period
    switch(period) {
      case 'weekly':
        startDate.setDate(now.getDate() - 7);
        groupByFormat = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
        break;
      case 'monthly':
        startDate.setDate(now.getDate() - 30);
        groupByFormat = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
        break;
      case 'daily':
      default:
        startDate.setHours(0, 0, 0, 0);
        groupByFormat = { $dateToString: { format: "%Y-%m-%d %H:00", date: "$createdAt" } };
        break;
    }

    // Aggregate nutrition data
    const nutritionData = await Prediction.aggregate([
      {
        $match: {
          userId: req.user.id,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: groupByFormat,
          totalCalories: {
            $sum: {
              $cond: [
                { $ifNull: ["$nutrition.calories", false] },
                "$nutrition.calories",
                { $ifNull: ["$adjustedCalories", 0] }
              ]
            }
          },
          totalProtein: { $sum: { $ifNull: ["$nutrition.protein", 0] } },
          totalCarbs: { $sum: { $ifNull: ["$nutrition.carbs", 0] } },
          totalFat: { $sum: { $ifNull: ["$nutrition.fat", 0] } },
          mealsCount: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    // Get user goals
    const userGoal = await UserGoal.findOne({ userId: req.user.id });

    // Calculate summary statistics
    const summary = {
      averageCalories: 0,
      averageProtein: 0,
      averageCarbs: 0,
      averageFat: 0,
      totalMeals: 0,
      daysTracked: nutritionData.length
    };

    if (nutritionData.length > 0) {
      const totals = nutritionData.reduce((acc, day) => ({
        calories: acc.calories + day.totalCalories,
        protein: acc.protein + day.totalProtein,
        carbs: acc.carbs + day.totalCarbs,
        fat: acc.fat + day.totalFat,
        meals: acc.meals + day.mealsCount
      }), { calories: 0, protein: 0, carbs: 0, fat: 0, meals: 0 });

      summary.averageCalories = Math.round(totals.calories / nutritionData.length);
      summary.averageProtein = Math.round(totals.protein / nutritionData.length);
      summary.averageCarbs = Math.round(totals.carbs / nutritionData.length);
      summary.averageFat = Math.round(totals.fat / nutritionData.length);
      summary.totalMeals = totals.meals;
    }

    res.json({
      success: true,
      period,
      startDate,
      endDate: now,
      data: nutritionData,
      summary,
      goals: userGoal ? {
        calories: userGoal.dailyCalorieTarget,
        protein: userGoal.dailyProteinTarget,
        carbs: userGoal.dailyCarbsTarget,
        fat: userGoal.dailyFatTarget
      } : null
    });
  } catch (error) {
    console.error('Error getting nutrition report:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/nutrition/stats
// @desc    Get overall nutrition statistics
// @access  Private
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const totalPredictions = await Prediction.countDocuments({ userId: req.user.id });
    
    // Get streak (consecutive days with at least one meal logged)
    const predictions = await Prediction.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .select('createdAt');
    
    let currentStreak = 0;
    let lastDate = null;
    
    for (const pred of predictions) {
      const predDate = new Date(pred.createdAt);
      predDate.setHours(0, 0, 0, 0);
      
      if (!lastDate) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        // Check if last prediction was today or yesterday
        const diffDays = Math.floor((today - predDate) / (1000 * 60 * 60 * 24));
        if (diffDays > 1) break; // Streak broken
        
        currentStreak = 1;
        lastDate = predDate;
      } else {
        const diffDays = Math.floor((lastDate - predDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          currentStreak++;
          lastDate = predDate;
        } else if (diffDays === 0) {
          // Same day, continue
          continue;
        } else {
          // Streak broken
          break;
        }
      }
    }

    // Get most eaten foods
    const topFoods = await Prediction.aggregate([
      { $match: { userId: req.user.id, predictedFood: { $exists: true } } },
      { $group: { _id: "$predictedFood", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      success: true,
      stats: {
        totalMeals: totalPredictions,
        currentStreak,
        topFoods: topFoods.map(f => ({ food: f._id, count: f.count }))
      }
    });
  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
