import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ForceLogout = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    // Clear everything
    localStorage.clear();
    sessionStorage.clear();
    logout();
    
    setTimeout(() => {
      navigate('/login');
    }, 2000);
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      textAlign: 'center',
      padding: '20px'
    }}>
      <div>
        <h1>🔄 Clearing Session...</h1>
        <p>Please wait, redirecting to login...</p>
        <p style={{ fontSize: '14px', marginTop: '20px', opacity: 0.8 }}>
          We've updated the authentication system.<br/>
          You'll need to log in again.
        </p>
      </div>
    </div>
  );
};

export default ForceLogout;
