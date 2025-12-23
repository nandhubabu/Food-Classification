// Achievement definitions
const ACHIEVEMENTS = {
  // Streak Achievements
  FIRST_STEP: {
    id: 'FIRST_STEP',
    name: 'First Step',
    description: 'Log your first meal',
    icon: '🎯',
    points: 10,
    category: 'getting_started',
    requirement: { type: 'predictions', count: 1 }
  },
  STREAK_3: {
    id: 'STREAK_3',
    name: '3-Day Streak',
    description: 'Log meals for 3 consecutive days',
    icon: '🔥',
    points: 50,
    category: 'streak',
    requirement: { type: 'streak', count: 3 }
  },
  STREAK_7: {
    id: 'STREAK_7',
    name: 'Week Warrior',
    description: 'Log meals for 7 consecutive days',
    icon: '⚡',
    points: 100,
    category: 'streak',
    requirement: { type: 'streak', count: 7 }
  },
  STREAK_30: {
    id: 'STREAK_30',
    name: 'Monthly Master',
    description: 'Log meals for 30 consecutive days',
    icon: '👑',
    points: 500,
    category: 'streak',
    requirement: { type: 'streak', count: 30 }
  },
  STREAK_100: {
    id: 'STREAK_100',
    name: 'Century Club',
    description: 'Log meals for 100 consecutive days',
    icon: '💎',
    points: 2000,
    category: 'streak',
    requirement: { type: 'streak', count: 100 }
  },

  // Prediction Count Achievements
  MEALS_10: {
    id: 'MEALS_10',
    name: 'Getting Started',
    description: 'Log 10 meals',
    icon: '🍽️',
    points: 25,
    category: 'milestones',
    requirement: { type: 'predictions', count: 10 }
  },
  MEALS_50: {
    id: 'MEALS_50',
    name: 'Food Explorer',
    description: 'Log 50 meals',
    icon: '🗺️',
    points: 100,
    category: 'milestones',
    requirement: { type: 'predictions', count: 50 }
  },
  MEALS_100: {
    id: 'MEALS_100',
    name: 'Nutrition Tracker',
    description: 'Log 100 meals',
    icon: '📊',
    points: 250,
    category: 'milestones',
    requirement: { type: 'predictions', count: 100 }
  },
  MEALS_500: {
    id: 'MEALS_500',
    name: 'Dedication Master',
    description: 'Log 500 meals',
    icon: '🏆',
    points: 1000,
    category: 'milestones',
    requirement: { type: 'predictions', count: 500 }
  },
  MEALS_1000: {
    id: 'MEALS_1000',
    name: 'Legend',
    description: 'Log 1000 meals',
    icon: '🌟',
    points: 5000,
    category: 'milestones',
    requirement: { type: 'predictions', count: 1000 }
  },

  // Multi-Food Detection
  MULTI_FOOD_FIRST: {
    id: 'MULTI_FOOD_FIRST',
    name: 'Multi-Tasker',
    description: 'Use multi-food detection for the first time',
    icon: '🍱',
    points: 20,
    category: 'features',
    requirement: { type: 'multiFoodScans', count: 1 }
  },
  MULTI_FOOD_10: {
    id: 'MULTI_FOOD_10',
    name: 'Feast Analyzer',
    description: 'Use multi-food detection 10 times',
    icon: '🍲',
    points: 75,
    category: 'features',
    requirement: { type: 'multiFoodScans', count: 10 }
  },

  // Healthy Eating & Nutrition Goals (Personalized)
  PERFECT_DAY: {
    id: 'PERFECT_DAY',
    name: 'Perfect Day',
    description: 'Hit all your macro goals in one day',
    icon: '✨',
    points: 50,
    category: 'nutrition',
    requirement: { type: 'perfectDays', count: 1 }
  },
  PERFECT_WEEK: {
    id: 'PERFECT_WEEK',
    name: 'Perfect Week',
    description: 'Hit all your goals for 7 days',
    icon: '⭐',
    points: 300,
    category: 'nutrition',
    requirement: { type: 'perfectDays', count: 7 }
  },
  PERFECT_MONTH: {
    id: 'PERFECT_MONTH',
    name: 'Perfect Month',
    description: 'Hit all your goals for 30 days',
    icon: '🌟',
    points: 1500,
    category: 'nutrition',
    requirement: { type: 'perfectDays', count: 30 }
  },
  
  GOAL_CONSISTENCY_3: {
    id: 'GOAL_CONSISTENCY_3',
    name: 'Getting Consistent',
    description: 'Hit your goals 3 days in a row',
    icon: '🎯',
    points: 75,
    category: 'nutrition',
    requirement: { type: 'goalStreak', count: 3 }
  },
  GOAL_CONSISTENCY_7: {
    id: 'GOAL_CONSISTENCY_7',
    name: 'Goal Master',
    description: 'Hit your goals 7 days in a row',
    icon: '🏅',
    points: 200,
    category: 'nutrition',
    requirement: { type: 'goalStreak', count: 7 }
  },
  GOAL_CONSISTENCY_14: {
    id: 'GOAL_CONSISTENCY_14',
    name: 'Nutrition Champion',
    description: 'Hit your goals 14 days in a row',
    icon: '🏆',
    points: 500,
    category: 'nutrition',
    requirement: { type: 'goalStreak', count: 14 }
  },
  GOAL_CONSISTENCY_30: {
    id: 'GOAL_CONSISTENCY_30',
    name: 'Legendary Dedication',
    description: 'Hit your goals 30 days in a row',
    icon: '👑',
    points: 1500,
    category: 'nutrition',
    requirement: { type: 'goalStreak', count: 30 }
  },

  PROTEIN_POWER: {
    id: 'PROTEIN_POWER',
    name: 'Protein Power',
    description: 'Hit your protein goal 10 times',
    icon: '💪',
    points: 100,
    category: 'nutrition',
    requirement: { type: 'proteinPower', count: 10 }
  },
  PROTEIN_CHAMPION: {
    id: 'PROTEIN_CHAMPION',
    name: 'Protein Champion',
    description: 'Hit your protein goal 7 days in a row',
    icon: '🦾',
    points: 250,
    category: 'nutrition',
    requirement: { type: 'proteinStreak', count: 7 }
  },

  MACRO_BALANCE_10: {
    id: 'MACRO_BALANCE_10',
    name: 'Balanced Eater',
    description: 'Achieve perfect macro balance 10 times',
    icon: '⚖️',
    points: 150,
    category: 'nutrition',
    requirement: { type: 'macroBalance', count: 10 }
  },
  MACRO_BALANCE_30: {
    id: 'MACRO_BALANCE_30',
    name: 'Balance Master',
    description: 'Achieve perfect macro balance 30 times',
    icon: '🎭',
    points: 400,
    category: 'nutrition',
    requirement: { type: 'macroBalance', count: 30 }
  },

  CALORIE_PRECISION_10: {
    id: 'CALORIE_PRECISION_10',
    name: 'Precise Tracker',
    description: 'Hit calorie goal within 5% for 10 days',
    icon: '🎯',
    points: 125,
    category: 'nutrition',
    requirement: { type: 'caloriePrecision', count: 10 }
  },
  CALORIE_PRECISION_30: {
    id: 'CALORIE_PRECISION_30',
    name: 'Precision Master',
    description: 'Hit calorie goal within 5% for 30 days',
    icon: '🔬',
    points: 350,
    category: 'nutrition',
    requirement: { type: 'caloriePrecision', count: 30 }
  },

  HEALTHY_WEEK: {
    id: 'HEALTHY_WEEK',
    name: 'Healthy Week',
    description: 'Hit all macro goals 5 out of 7 days',
    icon: '💚',
    points: 200,
    category: 'nutrition',
    requirement: { type: 'healthyWeeks', count: 1 }
  },
  HEALTHY_MONTH: {
    id: 'HEALTHY_MONTH',
    name: 'Healthy Month',
    description: 'Complete 4 healthy weeks',
    icon: '🌿',
    points: 800,
    category: 'nutrition',
    requirement: { type: 'healthyWeeks', count: 4 }
  },

  // Variety
  VARIETY_10: {
    id: 'VARIETY_10',
    name: 'Foodie',
    description: 'Try 10 different foods',
    icon: '🎨',
    points: 50,
    category: 'variety',
    requirement: { type: 'varietyScore', count: 10 }
  },
  VARIETY_50: {
    id: 'VARIETY_50',
    name: 'Food Connoisseur',
    description: 'Try 50 different foods',
    icon: '🎭',
    points: 200,
    category: 'variety',
    requirement: { type: 'varietyScore', count: 50 }
  },

  // Time-based
  EARLY_BIRD: {
    id: 'EARLY_BIRD',
    name: 'Early Bird',
    description: 'Log 10 breakfasts before 9 AM',
    icon: '🌅',
    points: 75,
    category: 'habits',
    requirement: { type: 'earlyBird', count: 10 }
  },
  WEEKEND_WARRIOR: {
    id: 'WEEKEND_WARRIOR',
    name: 'Weekend Warrior',
    description: 'Track meals on 10 weekends',
    icon: '🎉',
    points: 100,
    category: 'habits',
    requirement: { type: 'weekendWarrior', count: 10 }
  },

  // Special
  GOAL_SETTER: {
    id: 'GOAL_SETTER',
    name: 'Goal Setter',
    description: 'Set your dietary goals',
    icon: '🎯',
    points: 25,
    category: 'getting_started',
    requirement: { type: 'special', value: 'goals_set' }
  },

  // Meal Planning & Recipes
  MEAL_PLANNER: {
    id: 'MEAL_PLANNER',
    name: 'Meal Planner',
    description: 'Plan meals for 5 days',
    icon: '📅',
    points: 100,
    category: 'meal_planning',
    requirement: { type: 'mealPlansCreated', count: 5 }
  },
  RECIPE_EXPLORER: {
    id: 'RECIPE_EXPLORER',
    name: 'Recipe Explorer',
    description: 'Save 10 recipes',
    icon: '📖',
    points: 50,
    category: 'meal_planning',
    requirement: { type: 'recipesSaved', count: 10 }
  },
  WEEKLY_PLANNER: {
    id: 'WEEKLY_PLANNER',
    name: 'Weekly Planner',
    description: 'Complete 4 weekly meal plans',
    icon: '📆',
    points: 200,
    category: 'meal_planning',
    requirement: { type: 'weeklyPlans', count: 4 }
  },
  COOKING_STREAK: {
    id: 'COOKING_STREAK',
    name: 'Cooking Streak',
    description: 'Cook at home 7 days in a row',
    icon: '👨‍🍳',
    points: 150,
    category: 'meal_planning',
    requirement: { type: 'cookingStreak', count: 7 }
  },
  HEALTHY_CHOICES: {
    id: 'HEALTHY_CHOICES',
    name: 'Healthy Choices',
    description: 'Log 20 healthy homemade meals',
    icon: '🥗',
    points: 100,
    category: 'meal_planning',
    requirement: { type: 'healthyMeals', count: 20 }
  },

  // Social & Sharing
  FIRST_SHARE: {
    id: 'FIRST_SHARE',
    name: 'First Share',
    description: 'Share your first meal',
    icon: '📤',
    points: 15,
    category: 'social',
    requirement: { type: 'mealsShared', count: 1 }
  },
  INFLUENCER: {
    id: 'INFLUENCER',
    name: 'Influencer',
    description: 'Share 50 meals',
    icon: '⭐',
    points: 250,
    category: 'social',
    requirement: { type: 'mealsShared', count: 50 }
  },
  HELPFUL_REVIEWER: {
    id: 'HELPFUL_REVIEWER',
    name: 'Helpful Reviewer',
    description: 'Leave 10 recipe reviews',
    icon: '✍️',
    points: 75,
    category: 'social',
    requirement: { type: 'reviewsWritten', count: 10 }
  },

  // Community Achievements
  FIRST_QUESTION: {
    id: 'FIRST_QUESTION',
    name: 'Curious Mind',
    description: 'Ask your first question in the community',
    icon: '❓',
    points: 15,
    category: 'community',
    requirement: { type: 'questionsAsked', count: 1 }
  },
  HELPFUL_ANSWER: {
    id: 'HELPFUL_ANSWER',
    name: 'Helpful Member',
    description: 'Answer a community question',
    icon: '💬',
    points: 20,
    category: 'community',
    requirement: { type: 'answersGiven', count: 1 }
  },
  ACCEPTED_ANSWER: {
    id: 'ACCEPTED_ANSWER',
    name: 'Problem Solver',
    description: 'Have your answer accepted',
    icon: '✅',
    points: 50,
    category: 'community',
    requirement: { type: 'acceptedAnswers', count: 1 }
  },
  COMMUNITY_EXPERT: {
    id: 'COMMUNITY_EXPERT',
    name: 'Community Expert',
    description: 'Answer 25 questions',
    icon: '🎓',
    points: 500,
    category: 'community',
    requirement: { type: 'answersGiven', count: 25 }
  },
  TOP_CONTRIBUTOR: {
    id: 'TOP_CONTRIBUTOR',
    name: 'Top Contributor',
    description: 'Have 10 accepted answers',
    icon: '🌟',
    points: 1000,
    category: 'community',
    requirement: { type: 'acceptedAnswers', count: 10 }
  },
  QUESTION_MASTER: {
    id: 'QUESTION_MASTER',
    name: 'Question Master',
    description: 'Ask 20 questions',
    icon: '🤔',
    points: 200,
    category: 'community',
    requirement: { type: 'questionsAsked', count: 20 }
  },

  // Chat Achievements
  FIRST_MESSAGE: {
    id: 'FIRST_MESSAGE',
    name: 'First Chat',
    description: 'Send your first message to a friend',
    icon: '💌',
    points: 10,
    category: 'social',
    requirement: { type: 'messagesSent', count: 1 }
  },
  SOCIAL_BUTTERFLY: {
    id: 'SOCIAL_BUTTERFLY',
    name: 'Social Butterfly',
    description: 'Send 100 messages',
    icon: '🦋',
    points: 100,
    category: 'social',
    requirement: { type: 'messagesSent', count: 100 }
  },
  CONVERSATION_STARTER: {
    id: 'CONVERSATION_STARTER',
    name: 'Conversation Starter',
    description: 'Start chats with 5 different friends',
    icon: '🗨️',
    points: 50,
    category: 'social',
    requirement: { type: 'conversationsStarted', count: 5 }
  },
};

// Points for various actions
const POINTS = {
  MEAL_LOGGED: 5,
  MULTI_FOOD_SCAN: 10,
  DAILY_STREAK: 10,
  GOAL_HIT: 20,
  PERFECT_DAY: 50,
  ACHIEVEMENT_UNLOCKED: (points) => points, // Pass through achievement points
};

// Level thresholds (for reference)
const LEVELS = {
  1: 0,
  2: 100,
  3: 400,
  4: 900,
  5: 1600,
  10: 10000,
  20: 40000,
  50: 250000,
};

module.exports = { ACHIEVEMENTS, POINTS, LEVELS };
