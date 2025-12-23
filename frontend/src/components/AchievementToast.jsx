import React, { useEffect, useState } from 'react';
import './AchievementToast.css';

const AchievementToast = ({ achievement, points, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    // Trigger entrance animation
    setTimeout(() => setIsVisible(true), 50);

    // Auto-close after 6 seconds
    const closeTimer = setTimeout(() => {
      handleClose();
    }, 6000);

    return () => clearTimeout(closeTimer);
  }, []);

  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => {
      onClose();
    }, 500);
  };

  return (
    <div className={`achievement-toast ${isVisible ? 'visible' : ''} ${isLeaving ? 'leaving' : ''}`}>
      {/* Confetti Background */}
      <div className="confetti-container">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="confetti"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 0.5}s`,
              backgroundColor: ['#4F46E5', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981'][Math.floor(Math.random() * 5)],
            }}
          />
        ))}
      </div>

      {/* Toast Content */}
      <div className="toast-content">
        <div className="toast-header">
          <span className="toast-title">🎉 Achievement Unlocked!</span>
          <button className="toast-close" onClick={handleClose}>✕</button>
        </div>

        <div className="toast-body">
          <div className="achievement-icon-large">
            {achievement.icon}
          </div>

          <div className="achievement-details">
            <h3 className="achievement-name">{achievement.name}</h3>
            <p className="achievement-description">{achievement.description}</p>
            
            <div className="achievement-reward">
              <span className="reward-badge">
                <span className="reward-icon">⭐</span>
                <span className="reward-points">+{points} Points</span>
              </span>
            </div>
          </div>
        </div>

        <div className="toast-footer">
          <button className="view-achievements-btn" onClick={() => {
            window.location.href = '/achievements';
          }}>
            View All Achievements
          </button>
        </div>
      </div>

      {/* Shine Effect */}
      <div className="shine-effect"></div>
    </div>
  );
};

export default AchievementToast;
