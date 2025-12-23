import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import GamificationStats from './GamificationStats';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    fetchDashboardData();
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardData(true);
    }, 30000);

    return () => clearInterval(interval);
  }, [user, navigate, page]);

  const fetchDashboardData = async (isAutoRefresh = false) => {
    if (isAutoRefresh) {
      setRefreshing(true);
    }

    try {
      const token = localStorage.getItem('token');
      
      // Fetch stats and history in parallel
      const [statsResponse, historyResponse] = await Promise.all([
        fetch('http://localhost:5000/api/auth/stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`http://localhost:5000/api/auth/history?page=${page}&limit=10`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      const statsData = await statsResponse.json();
      const historyData = await historyResponse.json();

      if (statsResponse.ok && historyResponse.ok) {
        setStats(statsData);
        setHistory(historyData.predictions || []);
        setTotalPages(historyData.totalPages || 1);
        setError('');
      } else {
        setError(statsData.error || historyData.error || 'Failed to fetch data');
      }
    } catch (err) {
      setError('Network error. Please try again.');
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDeletePrediction = async (predictionId) => {
    if (!window.confirm('Are you sure you want to delete this prediction?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/auth/history/${predictionId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        // Refresh data after deletion
        fetchDashboardData();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete prediction');
      }
    } catch (err) {
      alert('Network error. Please try again.');
      console.error('Error deleting prediction:', err);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (!user) {
    return null;
  }

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-left">
          <h1>Food Classification Dashboard</h1>
          <p className="dashboard-subtitle">Your food prediction statistics and history</p>
        </div>
        <button 
          className="refresh-button" 
          onClick={() => fetchDashboardData()}
          disabled={refreshing}
        >
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="error-container">
          <p>{error}</p>
        </div>
      )}

      {/* Gamification Stats */}
      <GamificationStats />

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card primary">
          <div className="stat-label">Total Predictions</div>
          <div className="stat-value">{stats?.totalPredictions || 0}</div>
          <div className="stat-trend">Total images classified</div>
        </div>

        <div className="stat-card success">
          <div className="stat-label">Unique Foods</div>
          <div className="stat-value">{stats?.uniqueFoods || 0}</div>
          <div className="stat-trend">Distinct food types detected</div>
        </div>

        <div className="stat-card warning">
          <div className="stat-label">Top Food</div>
          <div className="stat-value" style={{ fontSize: '1.5rem' }}>
            {stats?.topFoods?.[0]?.food?.replace(/_/g, ' ') || 'N/A'}
          </div>
          <div className="stat-trend">Most frequently predicted</div>
        </div>

        <div className="stat-card info">
          <div className="stat-label">Days Active</div>
          <div className="stat-value">
            {user?.createdAt ? Math.ceil((new Date() - new Date(user.createdAt)) / (1000 * 60 * 60 * 24)) : 0}
          </div>
          <div className="stat-trend">Account age in days</div>
        </div>
      </div>

      {/* Top Foods Chart */}
      {stats?.topFoods && stats.topFoods.length > 0 && (
        <div className="charts-section">
          <div className="chart-card">
            <div className="chart-header">
              <h3 className="chart-title">Top Foods</h3>
              <span className="chart-badge">{stats.topFoods.length} items</span>
            </div>
            <div className="top-foods-chart">
              {stats.topFoods.slice(0, 5).map((item, index) => (
                <div key={index} className="food-bar-item">
                  <div className="food-name">{item.food.replace(/_/g, ' ')}</div>
                  <div className="food-bar-container">
                    <div 
                      className="food-bar" 
                      style={{ 
                        width: `${(item.count / stats.topFoods[0].count) * 100}%`,
                        animationDelay: `${index * 0.1}s`
                      }}
                    >
                      {item.count}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="chart-card">
            <div className="chart-header">
              <h3 className="chart-title">Activity Overview</h3>
              <span className="chart-badge">Overview</span>
            </div>
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#1a1f36', marginBottom: '0.5rem' }}>
                {stats?.totalPredictions || 0}
              </div>
              <div style={{ fontSize: '0.95rem', color: '#8492a6', fontWeight: '600' }}>
                Total predictions completed
              </div>
              <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f7fafc', borderRadius: '12px' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#667eea' }}>
                  {((stats?.totalPredictions || 0) / Math.max((user?.createdAt ? Math.ceil((new Date() - new Date(user.createdAt)) / (1000 * 60 * 60 * 24)) : 1), 1)).toFixed(1)}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#8492a6', marginTop: '0.3rem' }}>
                  Predictions per day
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Predictions History */}
      <div className="history-section">
        <div className="history-header">
          <h2>Recent Predictions</h2>
        </div>
        
        {history.length === 0 ? (
          <div className="empty-state">
            <h3>No predictions yet</h3>
            <p>Start by uploading a food image to classify.</p>
            <button onClick={() => navigate('/')} className="cta-button">
              Make First Prediction
            </button>
          </div>
        ) : (
          <>
            <div className="predictions-grid">
              {history.map((prediction) => (
                <div key={prediction._id} className="prediction-card">
                  <div className="prediction-header">
                    <div className="prediction-food">
                      {prediction.multiFoodMode ? (
                        <h3 className="food-title">Multi-Food Detection</h3>
                      ) : (
                        <h3 className="food-title">{prediction.predictedFood?.replace(/_/g, ' ')}</h3>
                      )}
                      <div className="prediction-time">{formatDate(prediction.createdAt)}</div>
                    </div>
                    <button 
                      onClick={() => handleDeletePrediction(prediction._id)}
                      className="delete-button"
                      title="Delete prediction"
                    >
                      ✕
                    </button>
                  </div>

                  {prediction.multiFoodMode ? (
                    <div className="multi-food-results">
                      <div className="multi-food-title">Detected Foods:</div>
                      {prediction.multiFoodResults?.predictions?.map((item, idx) => (
                        <div key={idx} className="multi-food-item">
                          <span className="multi-food-name">{item.label?.replace(/_/g, ' ')}</span>
                          <span className="multi-food-confidence">{(item.confidence * 100).toFixed(1)}%</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="prediction-details">
                      <div className="detail-item">
                        <div className="detail-label">Confidence</div>
                        <div className="detail-value">
                          <span className={`confidence-badge ${
                            (prediction.confidence || 0) >= 0.8 ? '' : 
                            (prediction.confidence || 0) >= 0.6 ? 'medium' : 'low'
                          }`}>
                            {((prediction.confidence || 0) * 100).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <div className="detail-item">
                        <div className="detail-label">Calories</div>
                        <div className="detail-value">{prediction.adjustedCalories || 'N/A'}</div>
                      </div>
                      {prediction.portionSize && (
                        <div className="detail-item">
                          <div className="detail-label">Portion</div>
                          <div className="detail-value" style={{ textTransform: 'capitalize' }}>
                            {prediction.portionSize}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button 
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  ← Previous
                </button>
                <span>
                  Page {page} of {totalPages}
                </span>
                <button 
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
