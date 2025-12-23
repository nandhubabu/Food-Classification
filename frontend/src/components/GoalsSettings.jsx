import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './GoalsSettings.css';

const GoalsSettings = () => {
  const [loading, setLoading] = useState(false);
  const [existingGoals, setExistingGoals] = useState(null);
  const [formData, setFormData] = useState({
    age: '',
    gender: 'male',
    weight: '',
    height: '',
    activityLevel: 'moderate',
    goalType: 'maintenance',
    targetWeight: '',
    dietaryPreferences: []
  });
  const [calculatedTargets, setCalculatedTargets] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchExistingGoals();
  }, []);

  const fetchExistingGoals = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch('http://localhost:5000/api/nutrition/goals', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.goal) {
          setExistingGoals(data.goal);
          setFormData({
            age: data.goal.age,
            gender: data.goal.gender,
            weight: data.goal.weight,
            height: data.goal.height,
            activityLevel: data.goal.activityLevel,
            goalType: data.goal.goalType,
            targetWeight: data.goal.targetWeight || '',
            dietaryPreferences: data.goal.dietaryPreferences || []
          });
        }
      }
    } catch (error) {
      console.error('Error fetching goals:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handlePreferenceToggle = (preference) => {
    setFormData(prev => ({
      ...prev,
      dietaryPreferences: prev.dietaryPreferences.includes(preference)
        ? prev.dietaryPreferences.filter(p => p !== preference)
        : [...prev.dietaryPreferences, preference]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validate
    if (!formData.age || !formData.weight || !formData.height) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/nutrition/goals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        setCalculatedTargets(data.calculations);
        setSuccess('Goals saved successfully! 🎉');
        setTimeout(() => {
          navigate('/nutrition');
        }, 2000);
      } else {
        setError(data.message || 'Failed to save goals');
      }
    } catch (error) {
      console.error('Error saving goals:', error);
      setError('Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const goalDescriptions = {
    weight_loss: 'Lose weight gradually (500 cal deficit)',
    weight_gain: 'Gain weight steadily (500 cal surplus)',
    maintenance: 'Maintain current weight',
    muscle_gain: 'Build muscle with moderate surplus'
  };

  const activityDescriptions = {
    sedentary: 'Little or no exercise',
    light: 'Light exercise 1-3 days/week',
    moderate: 'Moderate exercise 3-5 days/week',
    active: 'Heavy exercise 6-7 days/week',
    very_active: 'Very heavy exercise, physical job'
  };

  return (
    <div className="goals-settings">
      <div className="goals-container">
        <button className="back-button" onClick={() => navigate('/nutrition')}>
          ← Back to Dashboard
        </button>

        <h1>{existingGoals ? 'Update' : 'Set'} Your Dietary Goals</h1>
        <p className="subtitle">Personalize your nutrition tracking based on your goals</p>

        {error && <div className="alert error-alert">{error}</div>}
        {success && <div className="alert success-alert">{success}</div>}

        <form onSubmit={handleSubmit} className="goals-form">
          {/* Personal Information */}
          <div className="form-section">
            <h2>📋 Personal Information</h2>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="age">Age *</label>
                <input
                  type="number"
                  id="age"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  min="13"
                  max="120"
                  required
                  placeholder="Enter your age"
                />
              </div>

              <div className="form-group">
                <label htmlFor="gender">Gender *</label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="weight">Current Weight (kg) *</label>
                <input
                  type="number"
                  id="weight"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  min="20"
                  max="500"
                  step="0.1"
                  required
                  placeholder="e.g., 70"
                />
              </div>

              <div className="form-group">
                <label htmlFor="height">Height (cm) *</label>
                <input
                  type="number"
                  id="height"
                  name="height"
                  value={formData.height}
                  onChange={handleChange}
                  min="100"
                  max="300"
                  required
                  placeholder="e.g., 175"
                />
              </div>
            </div>
          </div>

          {/* Activity Level */}
          <div className="form-section">
            <h2>🏃 Activity Level</h2>
            <div className="radio-group">
              {Object.entries(activityDescriptions).map(([key, description]) => (
                <label key={key} className="radio-option">
                  <input
                    type="radio"
                    name="activityLevel"
                    value={key}
                    checked={formData.activityLevel === key}
                    onChange={handleChange}
                  />
                  <div className="radio-content">
                    <strong>{key.replace('_', ' ').toUpperCase()}</strong>
                    <span>{description}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Goal Type */}
          <div className="form-section">
            <h2>🎯 Your Goal</h2>
            <div className="radio-group">
              {Object.entries(goalDescriptions).map(([key, description]) => (
                <label key={key} className="radio-option">
                  <input
                    type="radio"
                    name="goalType"
                    value={key}
                    checked={formData.goalType === key}
                    onChange={handleChange}
                  />
                  <div className="radio-content">
                    <strong>{key.replace('_', ' ').toUpperCase()}</strong>
                    <span>{description}</span>
                  </div>
                </label>
              ))}
            </div>

            {(formData.goalType === 'weight_loss' || formData.goalType === 'weight_gain') && (
              <div className="form-group">
                <label htmlFor="targetWeight">Target Weight (kg)</label>
                <input
                  type="number"
                  id="targetWeight"
                  name="targetWeight"
                  value={formData.targetWeight}
                  onChange={handleChange}
                  min="20"
                  max="500"
                  step="0.1"
                  placeholder="Optional: Your target weight"
                />
              </div>
            )}
          </div>

          {/* Dietary Preferences */}
          <div className="form-section">
            <h2>🥗 Dietary Preferences (Optional)</h2>
            <div className="preferences-grid">
              {['vegetarian', 'vegan', 'keto', 'paleo', 'gluten_free', 'dairy_free', 'halal', 'kosher'].map(pref => (
                <label key={pref} className="checkbox-option">
                  <input
                    type="checkbox"
                    checked={formData.dietaryPreferences.includes(pref)}
                    onChange={() => handlePreferenceToggle(pref)}
                  />
                  <span>{pref.replace('_', ' ').toUpperCase()}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Calculated Targets Preview */}
          {calculatedTargets && (
            <div className="targets-preview">
              <h3>🎯 Your Daily Targets</h3>
              <div className="targets-grid">
                <div className="target-box">
                  <div className="target-value">{calculatedTargets.tdee}</div>
                  <div className="target-label">TDEE (Maintenance)</div>
                </div>
                <div className="target-box">
                  <div className="target-value">{calculatedTargets.bmr}</div>
                  <div className="target-label">BMR (Base Metabolic Rate)</div>
                </div>
              </div>
            </div>
          )}

          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? 'Saving...' : existingGoals ? 'Update Goals' : 'Set Goals'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default GoalsSettings;
