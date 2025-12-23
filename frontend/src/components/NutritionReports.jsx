import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, BarChart, Bar
} from 'recharts';
import './NutritionReports.css';

const NutritionReports = () => {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('weekly');
  const [reportData, setReportData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchReportData();
  }, [period]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch(`http://localhost:5000/api/nutrition/report/${period}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setReportData(data);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching report:', error);
      setLoading(false);
    }
  };

  const formatChartData = () => {
    if (!reportData || !reportData.data) return [];
    
    return reportData.data.map(item => ({
      date: period === 'daily' ? new Date(item._id).toLocaleTimeString('en-US', { hour: '2-digit' }) : new Date(item._id).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      calories: Math.round(item.totalCalories),
      protein: Math.round(item.totalProtein),
      carbs: Math.round(item.totalCarbs),
      fat: Math.round(item.totalFat),
      meals: item.mealsCount
    }));
  };

  const getAverageComparison = (metric) => {
    if (!reportData || !reportData.summary || !reportData.goals) return null;
    
    const average = reportData.summary[`average${metric.charAt(0).toUpperCase() + metric.slice(1)}`];
    const goal = reportData.goals[metric === 'calories' ? 'calories' : `${metric}`];
    const percentage = ((average / goal) * 100).toFixed(0);
    
    return { average, goal, percentage };
  };

  const getInsights = () => {
    if (!reportData || !reportData.summary || !reportData.goals) return [];
    
    const insights = [];
    const { summary, goals } = reportData;
    
    // Calorie insight
    const caloriePercentage = (summary.averageCalories / goals.calories) * 100;
    if (caloriePercentage < 80) {
      insights.push({ icon: '⚠️', text: 'You\'re eating below your calorie goal. Consider adding more meals.', type: 'warning' });
    } else if (caloriePercentage > 120) {
      insights.push({ icon: '⚠️', text: 'You\'re exceeding your calorie goal. Try smaller portions.', type: 'warning' });
    } else {
      insights.push({ icon: '✅', text: 'Great job! You\'re staying within your calorie target.', type: 'success' });
    }
    
    // Protein insight
    const proteinPercentage = (summary.averageProtein / goals.protein) * 100;
    if (proteinPercentage < 80) {
      insights.push({ icon: '💪', text: 'Increase your protein intake for better muscle maintenance.', type: 'info' });
    } else {
      insights.push({ icon: '💪', text: 'Excellent protein intake!', type: 'success' });
    }
    
    // Consistency insight
    if (summary.daysTracked < 3 && period !== 'daily') {
      insights.push({ icon: '📅', text: 'Track more consistently to see better insights.', type: 'info' });
    } else if (summary.daysTracked >= 5 && period === 'weekly') {
      insights.push({ icon: '🔥', text: `Amazing! ${summary.daysTracked} days tracked this week!`, type: 'success' });
    }
    
    return insights;
  };

  if (loading) {
    return (
      <div className="nutrition-reports">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading report...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="nutrition-reports">
      <div className="reports-header">
        <button className="back-button" onClick={() => navigate('/nutrition')}>
          ← Back to Dashboard
        </button>
        
        <h1>Nutrition Reports</h1>
        
        <div className="period-selector">
          <button 
            className={`period-button ${period === 'daily' ? 'active' : ''}`}
            onClick={() => setPeriod('daily')}
          >
            Daily
          </button>
          <button 
            className={`period-button ${period === 'weekly' ? 'active' : ''}`}
            onClick={() => setPeriod('weekly')}
          >
            Weekly
          </button>
          <button 
            className={`period-button ${period === 'monthly' ? 'active' : ''}`}
            onClick={() => setPeriod('monthly')}
          >
            Monthly
          </button>
        </div>
      </div>

      {reportData && (
        <>
          {/* Summary Cards */}
          <div className="summary-section">
            <div className="summary-card">
              <h3>Average Calories</h3>
              <div className="metric-value">
                {reportData.summary.averageCalories}
                {reportData.goals && <span className="metric-goal">/ {reportData.goals.calories}</span>}
              </div>
              {reportData.goals && (
                <div className="metric-bar">
                  <div 
                    className="metric-fill"
                    style={{ width: `${getAverageComparison('calories')?.percentage}%` }}
                  ></div>
                </div>
              )}
            </div>

            <div className="summary-card">
              <h3>Average Protein</h3>
              <div className="metric-value">
                {reportData.summary.averageProtein}g
                {reportData.goals && <span className="metric-goal">/ {reportData.goals.protein}g</span>}
              </div>
              {reportData.goals && (
                <div className="metric-bar">
                  <div 
                    className="metric-fill protein"
                    style={{ width: `${getAverageComparison('protein')?.percentage}%` }}
                  ></div>
                </div>
              )}
            </div>

            <div className="summary-card">
              <h3>Average Carbs</h3>
              <div className="metric-value">
                {reportData.summary.averageCarbs}g
                {reportData.goals && <span className="metric-goal">/ {reportData.goals.carbs}g</span>}
              </div>
              {reportData.goals && (
                <div className="metric-bar">
                  <div 
                    className="metric-fill carbs"
                    style={{ width: `${getAverageComparison('carbs')?.percentage}%` }}
                  ></div>
                </div>
              )}
            </div>

            <div className="summary-card">
              <h3>Average Fat</h3>
              <div className="metric-value">
                {reportData.summary.averageFat}g
                {reportData.goals && <span className="metric-goal">/ {reportData.goals.fat}g</span>}
              </div>
              {reportData.goals && (
                <div className="metric-bar">
                  <div 
                    className="metric-fill fat"
                    style={{ width: `${getAverageComparison('fat')?.percentage}%` }}
                  ></div>
                </div>
              )}
            </div>
          </div>

          {/* Charts */}
          <div className="charts-section">
            <div className="chart-container">
              <h3>Calorie Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={formatChartData()}>
                  <defs>
                    <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
                  <XAxis dataKey="date" stroke="var(--text-secondary)" />
                  <YAxis stroke="var(--text-secondary)" />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'var(--bg-surface)', 
                      border: '1px solid var(--border-light)',
                      borderRadius: '8px'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="calories" 
                    stroke="var(--primary)" 
                    fillOpacity={1} 
                    fill="url(#colorCalories)" 
                  />
                  {reportData.goals && (
                    <Line 
                      type="monotone" 
                      dataKey={() => reportData.goals.calories} 
                      stroke="var(--success)" 
                      strokeDasharray="5 5"
                      name="Goal"
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-container">
              <h3>Macronutrients Over Time</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={formatChartData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
                  <XAxis dataKey="date" stroke="var(--text-secondary)" />
                  <YAxis stroke="var(--text-secondary)" />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'var(--bg-surface)', 
                      border: '1px solid var(--border-light)',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="protein" stroke="var(--accent)" name="Protein (g)" />
                  <Line type="monotone" dataKey="carbs" stroke="var(--primary)" name="Carbs (g)" />
                  <Line type="monotone" dataKey="fat" stroke="var(--info)" name="Fat (g)" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-container">
              <h3>Meals Logged</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={formatChartData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
                  <XAxis dataKey="date" stroke="var(--text-secondary)" />
                  <YAxis stroke="var(--text-secondary)" />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'var(--bg-surface)', 
                      border: '1px solid var(--border-light)',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="meals" fill="var(--gradient-primary)" name="Meals" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Insights */}
          {reportData.goals && (
            <div className="insights-section">
              <h2>💡 Insights & Recommendations</h2>
              <div className="insights-grid">
                {getInsights().map((insight, index) => (
                  <div key={index} className={`insight-card ${insight.type}`}>
                    <span className="insight-icon">{insight.icon}</span>
                    <p>{insight.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="stats-section">
            <div className="stat-item">
              <span className="stat-label">Total Meals</span>
              <span className="stat-value">{reportData.summary.totalMeals}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Days Tracked</span>
              <span className="stat-value">{reportData.summary.daysTracked}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Period</span>
              <span className="stat-value">{period.charAt(0).toUpperCase() + period.slice(1)}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NutritionReports;
