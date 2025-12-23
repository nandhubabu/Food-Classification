import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, RadialBarChart, RadialBar
} from 'recharts';
import { useNotifications } from '../context/NotificationContext';
import './NutritionDashboard.css';

const NutritionDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [dailyIntake, setDailyIntake] = useState(null);
  const [stats, setStats] = useState(null);
  const [hasGoals, setHasGoals] = useState(false);
  const navigate = useNavigate();
  const { showMultipleAchievements } = useNotifications();

  useEffect(() => {
    fetchNutritionData();
  }, []);

  const fetchNutritionData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      // Fetch daily intake
      const intakeResponse = await fetch('http://localhost:5000/api/nutrition/daily-intake', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (intakeResponse.ok) {
        const intakeData = await intakeResponse.json();
        setDailyIntake(intakeData);
        setHasGoals(!!intakeData.goals);
        
        // Show achievement notifications if any were unlocked
        if (intakeData.newAchievements && intakeData.newAchievements.length > 0) {
          showMultipleAchievements(intakeData.newAchievements);
        }
      }

      // Fetch stats
      const statsResponse = await fetch('http://localhost:5000/api/nutrition/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData.stats);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error fetching nutrition data:', error);
      setLoading(false);
    }
  };

  const getMacroChartData = () => {
    if (!dailyIntake || !dailyIntake.intake) return [];
    
    return [
      { name: 'Protein', value: dailyIntake.intake.protein, color: '#8B5CF6' },
      { name: 'Carbs', value: dailyIntake.intake.carbs, color: '#4F46E5' },
      { name: 'Fat', value: dailyIntake.intake.fat, color: '#06B6D4' }
    ];
  };

  const getCalorieProgressData = () => {
    if (!dailyIntake || !dailyIntake.goals) return [];
    
    const consumed = dailyIntake.intake.calories;
    const target = dailyIntake.goals.calories;
    const percentage = Math.min((consumed / target) * 100, 100);
    
    return [
      {
        name: 'Calories',
        value: percentage,
        fill: percentage > 100 ? '#EF4444' : percentage > 80 ? '#F59E0B' : '#10B981'
      }
    ];
  };

  const getMacroProgressData = () => {
    if (!dailyIntake || !dailyIntake.goals) return [];
    
    return [
      {
        name: 'Protein',
        consumed: dailyIntake.intake.protein,
        target: dailyIntake.goals.protein
      },
      {
        name: 'Carbs',
        consumed: dailyIntake.intake.carbs,
        target: dailyIntake.goals.carbs
      },
      {
        name: 'Fat',
        consumed: dailyIntake.intake.fat,
        target: dailyIntake.goals.fat
      }
    ];
  };

  const getProgressPercentage = (consumed, target) => {
    return Math.min(Math.round((consumed / target) * 100), 100);
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return 'var(--success)';
    if (percentage >= 75) return 'var(--warning)';
    return 'var(--primary)';
  };

  if (loading) {
    return (
      <div className="nutrition-dashboard">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading nutrition data...</p>
        </div>
      </div>
    );
  }

  if (!hasGoals) {
    return (
      <div className="nutrition-dashboard">
        <div className="no-goals-container">
          <div className="no-goals-icon">🎯</div>
          <h2>Set Your Dietary Goals</h2>
          <p>To start tracking your nutrition, you need to set your dietary goals first.</p>
          <button 
            className="primary-button"
            onClick={() => navigate('/nutrition/goals')}
          >
            Set Goals Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="nutrition-dashboard">
      <div className="dashboard-header">
        <h1>Nutrition Dashboard</h1>
        <div className="header-actions">
          <button className="secondary-button" onClick={() => navigate('/nutrition/goals')}>
            ⚙️ Update Goals
          </button>
          <button className="secondary-button" onClick={() => navigate('/nutrition/reports')}>
            📊 View Reports
          </button>
        </div>
      </div>

      {/* Today's Summary */}
      <div className="summary-section">
        <h2>Today's Summary</h2>
        <div className="summary-cards">
          <div className="summary-card calories">
            <div className="card-icon">🔥</div>
            <div className="card-content">
              <h3>Calories</h3>
              <p className="value">
                {dailyIntake?.intake.calories || 0}
                <span className="target">/ {dailyIntake?.goals.calories}</span>
              </p>
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ 
                    width: `${getProgressPercentage(dailyIntake?.intake.calories || 0, dailyIntake?.goals.calories)}%`,
                    background: getProgressColor(getProgressPercentage(dailyIntake?.intake.calories || 0, dailyIntake?.goals.calories))
                  }}
                ></div>
              </div>
            </div>
          </div>

          <div className="summary-card protein">
            <div className="card-icon">🥩</div>
            <div className="card-content">
              <h3>Protein</h3>
              <p className="value">
                {dailyIntake?.intake.protein || 0}g
                <span className="target">/ {dailyIntake?.goals.protein}g</span>
              </p>
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ 
                    width: `${getProgressPercentage(dailyIntake?.intake.protein || 0, dailyIntake?.goals.protein)}%`,
                    background: 'var(--accent)'
                  }}
                ></div>
              </div>
            </div>
          </div>

          <div className="summary-card carbs">
            <div className="card-icon">🍞</div>
            <div className="card-content">
              <h3>Carbs</h3>
              <p className="value">
                {dailyIntake?.intake.carbs || 0}g
                <span className="target">/ {dailyIntake?.goals.carbs}g</span>
              </p>
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ 
                    width: `${getProgressPercentage(dailyIntake?.intake.carbs || 0, dailyIntake?.goals.carbs)}%`,
                    background: 'var(--primary)'
                  }}
                ></div>
              </div>
            </div>
          </div>

          <div className="summary-card fat">
            <div className="card-icon">🥑</div>
            <div className="card-content">
              <h3>Fat</h3>
              <p className="value">
                {dailyIntake?.intake.fat || 0}g
                <span className="target">/ {dailyIntake?.goals.fat}g</span>
              </p>
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ 
                    width: `${getProgressPercentage(dailyIntake?.intake.fat || 0, dailyIntake?.goals.fat)}%`,
                    background: 'var(--info)'
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-section">
        <div className="chart-card">
          <h3>Macronutrient Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={getMacroChartData()}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}g`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {getMacroChartData().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Macro Goals Progress</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={getMacroProgressData()}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
              <XAxis dataKey="name" stroke="var(--text-secondary)" />
              <YAxis stroke="var(--text-secondary)" />
              <Tooltip 
                contentStyle={{ 
                  background: 'var(--bg-surface)', 
                  border: '1px solid var(--border-light)',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Bar dataKey="consumed" fill="var(--primary)" name="Consumed (g)" />
              <Bar dataKey="target" fill="var(--primary-200)" name="Target (g)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stats Section */}
      {stats && (
        <div className="stats-section">
          <h2>Your Statistics</h2>
          <div className="stats-grid">
            <div className="stat-box">
              <div className="stat-icon">🍽️</div>
              <div className="stat-value">{stats.totalMeals}</div>
              <div className="stat-label">Total Meals Logged</div>
            </div>
            <div className="stat-box">
              <div className="stat-icon">🔥</div>
              <div className="stat-value">{stats.currentStreak}</div>
              <div className="stat-label">Day Streak</div>
            </div>
            <div className="stat-box">
              <div className="stat-icon">📅</div>
              <div className="stat-value">{dailyIntake?.mealsCount || 0}</div>
              <div className="stat-label">Meals Today</div>
            </div>
          </div>

          {stats.topFoods && stats.topFoods.length > 0 && (
            <div className="top-foods">
              <h3>Your Top Foods</h3>
              <div className="top-foods-list">
                {stats.topFoods.map((food, index) => (
                  <div key={index} className="top-food-item">
                    <span className="food-rank">#{index + 1}</span>
                    <span className="food-name">{food.food}</span>
                    <span className="food-count">{food.count}x</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Today's Meals */}
      {dailyIntake && dailyIntake.meals && dailyIntake.meals.length > 0 && (
        <div className="meals-section">
          <h2>Today's Meals</h2>
          <div className="meals-list">
            {dailyIntake.meals.map((meal, index) => (
              <div key={index} className="meal-item">
                <div className="meal-icon">
                  {meal.mealType === 'breakfast' ? '🌅' : 
                   meal.mealType === 'lunch' ? '☀️' : 
                   meal.mealType === 'dinner' ? '🌙' : '🍪'}
                </div>
                <div className="meal-details">
                  <h4>{meal.food}</h4>
                  <p className="meal-time">{new Date(meal.time).toLocaleTimeString()}</p>
                </div>
                <div className="meal-nutrition">
                  <span className="meal-calories">{meal.calories} cal</span>
                  <span className="meal-macros">P: {meal.protein}g • C: {meal.carbs}g • F: {meal.fat}g</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NutritionDashboard;
