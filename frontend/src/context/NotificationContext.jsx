import React, { createContext, useContext, useState, useCallback } from 'react';
import AchievementToast from '../components/AchievementToast';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showAchievementToast = useCallback((achievement, points) => {
    const id = Date.now();
    const newToast = {
      id,
      achievement,
      points,
    };

    setToasts(prev => [...prev, newToast]);

    // Auto-remove after 7 seconds (including animation time)
    setTimeout(() => {
      removeToast(id);
    }, 7000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const showMultipleAchievements = useCallback((achievements) => {
    // Show achievements one by one with delay
    achievements.forEach((achievement, index) => {
      setTimeout(() => {
        showAchievementToast(achievement, achievement.points);
      }, index * 1000); // 1 second delay between each
    });
  }, [showAchievementToast]);

  return (
    <NotificationContext.Provider
      value={{
        showAchievementToast,
        showMultipleAchievements,
      }}
    >
      {children}
      
      {/* Render Toast Notifications */}
      <div className="toasts-container">
        {toasts.map((toast, index) => (
          <div
            key={toast.id}
            style={{
              position: 'fixed',
              top: `${80 + (index * 120)}px`,
              right: '20px',
              zIndex: 10000 + index,
            }}
          >
            <AchievementToast
              achievement={toast.achievement}
              points={toast.points}
              onClose={() => removeToast(toast.id)}
            />
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};
