import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Leaderboard.css';

const Leaderboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [userRank, setUserRank] = useState(null);
  const [limit, setLimit] = useState(10);
  const [selectedPeriod, setSelectedPeriod] = useState('all-time');
  const [selectedCategory, setSelectedCategory] = useState('overall');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchLeaderboard();
  }, [user, navigate, limit, selectedCategory]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch(`http://localhost:5000/api/gamification/leaderboard?limit=${limit}&category=${selectedCategory}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard');
      }

      const data = await response.json();
      setLeaderboardData(data.leaderboard || []);
      setUserRank(data.userRank);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  const getRankBadge = (rank) => {
    if (rank === 1) return { emoji: '🥇', class: 'gold' };
    if (rank === 2) return { emoji: '🥈', class: 'silver' };
    if (rank === 3) return { emoji: '🥉', class: 'bronze' };
    return { emoji: `#${rank}`, class: 'default' };
  };

  const getLevelColor = (level) => {
    if (level >= 50) return 'legendary';
    if (level >= 30) return 'epic';
    if (level >= 20) return 'rare';
    if (level >= 10) return 'uncommon';
    return 'common';
  };

  const getStatsForCategory = (player, category) => {
    switch (category) {
      case 'goals':
        return [
          { icon: '✨', value: player.perfectDays || 0, label: 'Perfect Days' },
          { icon: '🔥', value: player.goalStreak || 0, label: 'Current Streak' },
          { icon: '👑', value: player.longestGoalStreak || 0, label: 'Best Streak' },
        ];
      case 'consistency':
        return [
          { icon: '🏆', value: player.longestGoalStreak || 0, label: 'Best Streak' },
          { icon: '🔥', value: player.currentGoalStreak || 0, label: 'Current' },
          { icon: '✨', value: player.perfectDays || 0, label: 'Perfect Days' },
        ];
      case 'balance':
        return [
          { icon: '⚖️', value: player.macroBalance || 0, label: 'Macro Balance' },
          { icon: '🎯', value: player.caloriePrecision || 0, label: 'Calorie Precision' },
          { icon: '✨', value: player.perfectDays || 0, label: 'Perfect Days' },
        ];
      case 'streak':
        return [
          { icon: '🔥', value: player.longestStreak || 0, label: 'Longest Streak' },
          { icon: '⚡', value: player.currentStreak || 0, label: 'Current' },
          { icon: '🏆', value: player.achievements || 0, label: 'Achievements' },
        ];
      case 'overall':
      default:
        return [
          { icon: '⭐', value: player.points?.toLocaleString() || 0, label: 'Points' },
          { icon: '🔥', value: player.currentStreak || 0, label: 'Streak' },
          { icon: '🏆', value: player.achievements || 0, label: 'Achievements' },
        ];
    }
  };

  const getPrimaryStatForCategory = (player, category) => {
    switch (category) {
      case 'goals':
        return `${player.perfectDays || 0} Perfect Days`;
      case 'consistency':
        return `${player.longestGoalStreak || 0} Day Streak`;
      case 'balance':
        return `${player.macroBalance || 0} Balanced Days`;
      case 'streak':
        return `${player.longestStreak || 0} Day Streak`;
      case 'overall':
      default:
        return `${player.points?.toLocaleString() || 0} pts`;
    }
  };

  const handleLoadMore = () => {
    setLimit(prev => prev + 10);
  };

  if (loading) {
    return (
      <div className="leaderboard-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="leaderboard-container">
        <div className="error-state">
          <p>Error: {error}</p>
          <button onClick={fetchLeaderboard} className="retry-button">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="leaderboard-container">
      {/* Header */}
      <div className="leaderboard-header">
        <div className="header-content">
          <h1>🏆 Leaderboard</h1>
          <p className="header-subtitle">Compete with the best food trackers</p>
        </div>
      </div>

      {/* Category Filters */}
      <div className="category-filters">
        <h3 className="filters-title">Leaderboard Category</h3>
        <div className="category-buttons">
          <button
            className={`category-button ${selectedCategory === 'overall' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('overall')}
          >
            <span className="category-icon">🏆</span>
            <div className="category-content">
              <span className="category-name">Overall Points</span>
              <span className="category-desc">Total engagement</span>
            </div>
          </button>
          <button
            className={`category-button ${selectedCategory === 'goals' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('goals')}
          >
            <span className="category-icon">🎯</span>
            <div className="category-content">
              <span className="category-name">Goal Achievers</span>
              <span className="category-desc">Most perfect days</span>
            </div>
          </button>
          <button
            className={`category-button ${selectedCategory === 'consistency' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('consistency')}
          >
            <span className="category-icon">🔥</span>
            <div className="category-content">
              <span className="category-name">Consistency Champions</span>
              <span className="category-desc">Longest goal streak</span>
            </div>
          </button>
          <button
            className={`category-button ${selectedCategory === 'balance' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('balance')}
          >
            <span className="category-icon">⚖️</span>
            <div className="category-content">
              <span className="category-name">Balanced Eaters</span>
              <span className="category-desc">Best macro balance</span>
            </div>
          </button>
          <button
            className={`category-button ${selectedCategory === 'streak' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('streak')}
          >
            <span className="category-icon">⚡</span>
            <div className="category-content">
              <span className="category-name">Streak Masters</span>
              <span className="category-desc">Longest activity streak</span>
            </div>
          </button>
        </div>
      </div>

      {/* User's Rank Card */}
      {userRank && (
        <div className="user-rank-card">
          <div className="user-rank-content">
            <div className="user-rank-main">
              <div className="user-rank-badge">
                <span className="rank-emoji">{getRankBadge(userRank).emoji}</span>
              </div>
              <div className="user-rank-stats">
                <div className="rank-position">
                  <span className="label">Your Position</span>
                  <span className="value">#{userRank}</span>
                </div>
                <div className="rank-percentile">
                  <span className="label">Top</span>
                  <span className="value">{leaderboardData.length > 0 ? Math.round((userRank / (leaderboardData.length + userRank)) * 100) : 0}%</span>
                </div>
              </div>
            </div>
            <button className="view-profile-button" onClick={() => navigate('/profile')}>
              View Profile →
            </button>
          </div>
        </div>
      )}

      {/* Leaderboard Content */}
      <div className="leaderboard-table-container">
        <div className="table-header">
          <h2>Rankings</h2>
          <div className="table-info">
            <span className="total-count">{leaderboardData.length} players</span>
          </div>
        </div>

        {leaderboardData.length === 0 ? (
          <div className="empty-leaderboard">
            <div className="empty-icon">📊</div>
            <h3>No Rankings Yet</h3>
            <p>Be the first to earn points and climb the leaderboard!</p>
            <button onClick={() => navigate('/')} className="start-button">
              Start Tracking
            </button>
          </div>
        ) : (
          <>
            {/* Top 3 Podium - Simplified */}
            {leaderboardData.length >= 3 && (
              <div className="podium-section">
                <div className="podium-grid">
                  {/* 2nd Place */}
                  <div className="podium-card rank-2">
                    <div className="podium-rank-badge">🥈</div>
                    <div className="podium-avatar">
                      <span>{leaderboardData[1].username.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="podium-name">{leaderboardData[1].username}</div>
                    <div className="podium-secondary-info">Lvl {leaderboardData[1].level}</div>
                    <div className="podium-primary-stat">{getPrimaryStatForCategory(leaderboardData[1], selectedCategory)}</div>
                  </div>

                  {/* 1st Place */}
                  <div className="podium-card rank-1">
                    <div className="podium-crown">👑</div>
                    <div className="podium-rank-badge">🥇</div>
                    <div className="podium-avatar champion">
                      <span>{leaderboardData[0].username.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="podium-name champion">{leaderboardData[0].username}</div>
                    <div className="podium-secondary-info">Lvl {leaderboardData[0].level}</div>
                    <div className="podium-primary-stat">{getPrimaryStatForCategory(leaderboardData[0], selectedCategory)}</div>
                  </div>

                  {/* 3rd Place */}
                  <div className="podium-card rank-3">
                    <div className="podium-rank-badge">🥉</div>
                    <div className="podium-avatar">
                      <span>{leaderboardData[2].username.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="podium-name">{leaderboardData[2].username}</div>
                    <div className="podium-secondary-info">Lvl {leaderboardData[2].level}</div>
                    <div className="podium-primary-stat">{getPrimaryStatForCategory(leaderboardData[2], selectedCategory)}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Rankings List */}
            <div className="rankings-list">
              {leaderboardData.slice(3).map((player, index) => {
                const rank = index + 4;
                const isCurrentUser = user && player.username === user.username;
                const rankBadge = getRankBadge(rank);

                return (
                  <div 
                    key={player.userId} 
                    className={`ranking-row ${isCurrentUser ? 'current-user' : ''}`}
                  >
                    <div className="ranking-rank">
                      <span className="rank-badge">{rankBadge.emoji}</span>
                    </div>

                    <div className="ranking-player">
                      <div className="player-avatar">
                        <span>{player.username.charAt(0).toUpperCase()}</span>
                      </div>
                      <div className="player-details">
                        <div className="player-name">
                          {player.username}
                          {isCurrentUser && <span className="you-badge">You</span>}
                        </div>
                        <div className="player-level">Level {player.level}</div>
                      </div>
                    </div>

                    <div className="ranking-stat-primary">
                      <span className="stat-value">{getPrimaryStatForCategory(player, selectedCategory)}</span>
                    </div>

                    <div className="ranking-stats-secondary">
                      {getStatsForCategory(player, selectedCategory).slice(1).map((stat, idx) => (
                        <div key={idx} className="stat-item">
                          <span className="stat-icon">{stat.icon}</span>
                          <span className="stat-label">{stat.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Load More Button */}
            {leaderboardData.length >= limit && (
              <div className="load-more-container">
                <button onClick={handleLoadMore} className="load-more-button">
                  Load More Rankings
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
