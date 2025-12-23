import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [darkTheme, setDarkTheme] = useState(() => {
    const savedTheme = localStorage.getItem('appTheme');
    return savedTheme === 'dark';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('appTheme', darkTheme ? 'dark' : 'light');
    if (darkTheme) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }, [darkTheme]);

  const toggleTheme = () => {
    setDarkTheme(prev => !prev);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
  };

  const toggleMoreMenu = () => {
    setMoreMenuOpen(prev => !prev);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <div className="navbar-brand">
          <NavLink to="/" className="brand-logo" onClick={closeMobileMenu}>
            <span className="logo-icon">🍽️</span>
            <span className="logo-text">FoodAI</span>
          </NavLink>
        </div>

        {/* Hamburger Menu Button */}
        <button 
          className={`hamburger-menu ${mobileMenuOpen ? 'active' : ''}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Navigation Links */}
        <div className={`navbar-menu ${mobileMenuOpen ? 'active' : ''}`}>
          {/* Main Navigation */}
          <ul className="navbar-links navbar-links-main">
            <li>
              <NavLink 
                to="/" 
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                onClick={closeMobileMenu}
              >
                <span className="nav-icon">🏠</span>
                <span>Home</span>
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/classifier" 
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                onClick={closeMobileMenu}
              >
                <span className="nav-icon">📸</span>
                <span>Classifier</span>
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/community" 
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                onClick={closeMobileMenu}
              >
                <span className="nav-icon">💬</span>
                <span>Community</span>
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/about" 
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                onClick={closeMobileMenu}
              >
                <span className="nav-icon">ℹ️</span>
                <span>About</span>
              </NavLink>
            </li>
          </ul>

          {/* User Navigation (only when logged in) */}
          {user && (
            <ul className="navbar-links navbar-links-user">
              <li>
                <NavLink 
                  to="/dashboard" 
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                  onClick={closeMobileMenu}
                >
                  <span className="nav-icon">📊</span>
                  <span>Dashboard</span>
                </NavLink>
              </li>
              <li>
                <NavLink 
                  to="/friends" 
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                  onClick={closeMobileMenu}
                >
                  <span className="nav-icon">�</span>
                  <span>Friends</span>
                </NavLink>
              </li>
              <li>
                <NavLink 
                  to="/chat" 
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                  onClick={closeMobileMenu}
                >
                  <span className="nav-icon">�</span>
                  <span>Chat</span>
                </NavLink>
              </li>
              <li>
                <NavLink 
                  to="/leaderboard" 
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                  onClick={closeMobileMenu}
                >
                  <span className="nav-icon">�</span>
                  <span>Leaderboard</span>
                </NavLink>
              </li>
            </ul>
          )}

          {/* Right Side Actions */}
          <div className="navbar-actions">
            {user ? (
              <>
                <NavLink 
                  to="/profile" 
                  className="user-profile"
                  onClick={closeMobileMenu}
                >
                  <div className="user-avatar">
                    <span>{user.username?.charAt(0).toUpperCase() || '👤'}</span>
                  </div>
                  <span className="user-name">{user.username}</span>
                </NavLink>
                
                <button 
                  onClick={toggleTheme}
                  className="theme-toggle-button"
                  title={darkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                  {darkTheme ? '☀️' : '🌙'}
                </button>

                <button onClick={handleLogout} className="logout-button">
                  <span className="logout-icon">🚪</span>
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={toggleTheme}
                  className="theme-toggle-button"
                  title={darkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                  {darkTheme ? '☀️' : '🌙'}
                </button>
                
                <NavLink 
                  to="/login" 
                  className="login-button"
                  onClick={closeMobileMenu}
                >
                  Login
                </NavLink>
                
                <NavLink 
                  to="/register" 
                  className="register-button"
                  onClick={closeMobileMenu}
                >
                  Sign Up
                </NavLink>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
