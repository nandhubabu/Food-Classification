import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './GamificationStats.css';

const GamificationStats = () => {
  const navigate = useNavigate();
  const [gamificationData, setGamificationData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGamificationData();
  }, []);

  const fetchGamificationData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('http://localhost:5000/api/gamification/progress', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setGamificationData(data);
      }
    } catch (error) {
      console.error('Error fetching gamification data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !gamificationData) {
    return null;
  }

  const { points, level, experience, experienceToNextLevel, currentStreak, achievements, stats } = gamificationData;
  
  // Get recently unlocked achievements (last 3)
  const recentAchievements = Object.values(achievements)
    .flat()
    .filter(a => a.unlocked)
    .sort((a, b) => new Date(b.unlockedAt) - new Date(a.unlockedAt))
    .slice(0, 3);

  const totalAchievements = Object.values(achievements).flat().length;
  const unlockedCount = Object.values(achievements).flat().filter(a => a.unlocked).length;

  // Calculate level progress percentage
  const currentLevelExp = Math.pow(level, 2) * 100;
  const nextLevelExp = Math.pow(level + 1, 2) * 100;
  const expInCurrentLevel = experience - currentLevelExp;
  const expNeededForLevel = nextLevelExp - currentLevelExp;
  const levelProgress = (expInCurrentLevel / expNeededForLevel) * 100;

  return (
    <div className="gamification-stats-section">
      {/* Level & Points Header */}
      <div className="gamification-header">
        <div className="level-display">
          <div className="level-badge">
            <div className="level-icon">⚡</div>
            <div className="level-info">
              <span className="level-label">Level</span>
              <span className="level-value">{level}</span>
            </div>
          </div>
          <div className="exp-progress">
            <div className="exp-text">
              <span>{expInCurrentLevel.toLocaleString()} / {expNeededForLevel.toLocaleString()} XP</span>
              <span className="exp-remaining">{experienceToNextLevel.toLocaleString()} to next level</span>
            </div>
            <div className="exp-bar">
              <div 
                className="exp-bar-fill" 
                style={{ width: `${Math.min(levelProgress, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="points-display">
          <div className="points-icon">⭐</div>
          <div className="points-info">
            <span className="points-label">Total Points</span>
            <span className="points-value">{points.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="quick-stats-grid">
        <div className="quick-stat-card streak">
          <div className="quick-stat-icon">🔥</div>
          <div className="quick-stat-content">
            <div className="quick-stat-value">{currentStreak}</div>
            <div className="quick-stat-label">Day Streak</div>
          </div>
        </div>

        <div className="quick-stat-card achievements">
          <div className="quick-stat-icon">🏆</div>
          <div className="quick-stat-content">
            <div className="quick-stat-value">{unlockedCount}/{totalAchievements}</div>
            <div className="quick-stat-label">Achievements</div>
          </div>
        </div>

        <div className="quick-stat-card predictions">
          <div className="quick-stat-icon">📊</div>
          <div className="quick-stat-content">
            <div className="quick-stat-value">{stats.totalPredictions}</div>
            <div className="quick-stat-label">Meals Logged</div>
          </div>
        </div>

        <div className="quick-stat-card variety">
          <div className="quick-stat-icon">🎨</div>
          <div className="quick-stat-content">
            <div className="quick-stat-value">{stats.varietyScore}</div>
            <div className="quick-stat-label">Foods Tried</div>
          </div>
        </div>
      </div>

      {/* Recent Achievements */}
      {recentAchievements.length > 0 && (
        <div className="recent-achievements-section">
          <div className="section-header">
            <h3>Recent Achievements</h3>
            <button 
              className="view-all-button"
              onClick={() => navigate('/achievements')}
            >
              View All →
            </button>
          </div>
          <div className="recent-achievements-grid">
            {recentAchievements.map((achievement, index) => (
              <div key={index} className="recent-achievement-card">
                <div className="achievement-icon-large">{achievement.icon}</div>
                <div className="achievement-info">
                  <div className="achievement-name">{achievement.name}</div>
                  <div className="achievement-points">+{achievement.points} pts</div>
                </div>
                <div className="achievement-date">
                  {new Date(achievement.unlockedAt).toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GamificationStats;
