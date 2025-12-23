import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Profile.css';

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    fetchStats();
  }, [user, navigate]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/auth/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setStats(data);
      } else {
        setError(data.error || 'Failed to fetch stats');
      }
    } catch (err) {
      setError('Network error. Please try again.');
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  if (loading) {
    return (
      <div className="profile-container">
        <div className="loading">Loading your profile...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-container">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  const memberSince = new Date(user.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="profile-container">
      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <h2>{user.username}</h2>
          <p className="profile-email">{user.email}</p>
          <p className="member-since">Member since {memberSince}</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-value">{stats?.totalPredictions || 0}</div>
            <div className="stat-label">Total Predictions</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🍽️</div>
            <div className="stat-value">{stats?.uniqueFoods || 0}</div>
            <div className="stat-label">Unique Foods Tried</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-value">
              {stats?.totalPredictions ? Math.ceil(
                (new Date() - new Date(user.createdAt)) / (1000 * 60 * 60 * 24)
              ) : 0}
            </div>
            <div className="stat-label">Days Active</div>
          </div>
        </div>

        {stats?.topFoods && stats.topFoods.length > 0 && (
          <div className="top-foods-section">
            <h3>🏆 Your Most Predicted Foods</h3>
            <div className="top-foods-list">
              {stats.topFoods.map((item, index) => (
                <div key={index} className="top-food-item">
                  <span className="rank">{index + 1}</span>
                  <span className="food-name">{item.food}</span>
                  <span className="food-count">{item.count} times</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="profile-actions">
          <button onClick={() => navigate('/dashboard')} className="action-button primary">
            View Dashboard & History
          </button>
          <button onClick={() => navigate('/')} className="action-button secondary">
            Make New Prediction
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
