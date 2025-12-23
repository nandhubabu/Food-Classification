import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Achievements.css';

const Achievements = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [achievementsData, setAchievementsData] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('category'); // 'category', 'unlocked', 'points', 'progress'

  useEffect(() => {
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch('http://localhost:5000/api/gamification/progress', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch achievements');
      }

      const data = await response.json();
      setAchievementsData(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching achievements:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  const getCategoryDisplayName = (category) => {
    const names = {
      getting_started: 'Getting Started',
      streak: 'Streaks',
      milestones: 'Milestones',
      features: 'Features',
      nutrition: 'Nutrition',
      variety: 'Variety',
      habits: 'Habits',
      meal_planning: 'Meal Planning',
      social: 'Social & Sharing',
    };
    return names[category] || category;
  };

  const getCategoryIcon = (category) => {
    const icons = {
      getting_started: '🎯',
      streak: '🔥',
      milestones: '🏆',
      features: '✨',
      nutrition: '🥗',
      variety: '🎨',
      habits: '⏰',
      meal_planning: '📅',
      social: '🤝',
    };
    return icons[category] || '📊';
  };

  const getProgressColor = (percentage) => {
    if (percentage === 100) return 'var(--success, #10B981)';
    if (percentage >= 75) return 'var(--success-light, #34D399)';
    if (percentage >= 50) return 'var(--warning, #F59E0B)';
    if (percentage >= 25) return 'var(--warning-light, #FBBF24)';
    return 'var(--border-medium, #D1D5DB)';
  };

  if (loading) {
    return (
      <div className="achievements-container">
        <div className="achievements-loading">
          <div className="spinner"></div>
          <p>Loading achievements...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="achievements-container">
        <div className="achievements-error">
          <p>Error: {error}</p>
          <button onClick={fetchAchievements} className="retry-button">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const { achievements, unlockedAchievements, totalAchievements, points, level, currentStreak } = achievementsData;

  // Get all categories
  const categories = ['all', ...Object.keys(achievements)];

  // Filter achievements by category
  let filteredAchievements = selectedCategory === 'all'
    ? Object.entries(achievements).flatMap(([cat, achs]) => achs)
    : achievements[selectedCategory] || [];

  // Sort achievements
  filteredAchievements = [...filteredAchievements].sort((a, b) => {
    if (sortBy === 'unlocked') {
      if (a.unlocked && !b.unlocked) return -1;
      if (!a.unlocked && b.unlocked) return 1;
      return 0;
    } else if (sortBy === 'points') {
      return b.points - a.points;
    } else if (sortBy === 'progress') {
      return b.progress.percentage - a.progress.percentage;
    }
    return 0; // category (default order)
  });

  return (
    <div className="achievements-container">
      {/* Header */}
      <div className="achievements-header">
        <h1>🏆 Achievements</h1>
        <div className="achievements-stats">
          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-info">
              <span className="stat-value">{unlockedAchievements} / {totalAchievements}</span>
              <span className="stat-label">Unlocked</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⭐</div>
            <div className="stat-info">
              <span className="stat-value">{points}</span>
              <span className="stat-label">Points</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <span className="stat-value">Level {level}</span>
              <span className="stat-label">Current Level</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🔥</div>
            <div className="stat-info">
              <span className="stat-value">{currentStreak} days</span>
              <span className="stat-label">Current Streak</span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="progress-overview">
        <div className="progress-info">
          <span>Overall Progress</span>
          <span>{Math.round((unlockedAchievements / totalAchievements) * 100)}%</span>
        </div>
        <div className="progress-bar-container">
          <div
            className="progress-bar-fill"
            style={{
              width: `${(unlockedAchievements / totalAchievements) * 100}%`,
              backgroundColor: getProgressColor((unlockedAchievements / totalAchievements) * 100),
            }}
          ></div>
        </div>
      </div>

      {/* Category Filters */}
      <div className="filters-section">
        <div className="category-filters">
          {categories.map((category) => {
            const categoryAchievements = category === 'all' 
              ? Object.values(achievements).flat() 
              : achievements[category] || [];
            const unlockedCount = categoryAchievements.filter(a => a.unlocked).length;
            const totalCount = categoryAchievements.length;
            
            return (
              <button
                key={category}
                className={`category-button ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category !== 'all' && <span className="category-emoji">{getCategoryIcon(category)}</span>}
                <span className="category-name">
                  {category === 'all' ? 'All' : getCategoryDisplayName(category)}
                </span>
                {totalCount > 0 && (
                  <span className="category-count">
                    {unlockedCount}/{totalCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Sort Dropdown */}
        <div className="sort-controls">
          <label htmlFor="sort-select">Sort by:</label>
          <select 
            id="sort-select"
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="category">Category</option>
            <option value="unlocked">Unlocked First</option>
            <option value="points">Highest Points</option>
            <option value="progress">Most Progress</option>
          </select>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="achievements-grid">
        {filteredAchievements.map((achievement) => (
          <div
            key={achievement.id}
            className={`achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'}`}
          >
            {achievement.unlocked && (
              <div className="unlocked-badge">
                <span>✓</span>
              </div>
            )}
            
            <div className={`achievement-icon ${achievement.unlocked ? '' : 'grayscale'}`}>
              {achievement.icon}
            </div>
            
            <div className="achievement-content">
              <h3 className="achievement-name">{achievement.name}</h3>
              <p className="achievement-description">{achievement.description}</p>
              
              <div className="achievement-points">
                <span className="points-icon">⭐</span>
                <span>{achievement.points} points</span>
              </div>

              {!achievement.unlocked && (
                <div className="achievement-progress">
                  <div className="progress-text">
                    <span>Progress: {achievement.progress.current} / {achievement.progress.required}</span>
                    <span>{achievement.progress.percentage}%</span>
                  </div>
                  <div className="progress-bar-container small">
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${achievement.progress.percentage}%`,
                        backgroundColor: getProgressColor(achievement.progress.percentage),
                      }}
                    ></div>
                  </div>
                </div>
              )}

              {achievement.unlocked && achievement.unlockedAt && (
                <div className="unlocked-date">
                  Unlocked: {new Date(achievement.unlockedAt).toLocaleDateString()}
                </div>
              )}
            </div>

            <div className={`achievement-category-badge ${achievement.category}`}>
              {getCategoryIcon(achievement.category)} {getCategoryDisplayName(achievement.category)}
            </div>
          </div>
        ))}
      </div>

      {filteredAchievements.length === 0 && (
        <div className="no-achievements">
          <p>No achievements in this category yet.</p>
        </div>
      )}
    </div>
  );
};

export default Achievements;
