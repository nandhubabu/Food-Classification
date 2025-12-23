import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const features = [
    {
      icon: '🤖',
      title: 'AI-Powered Classification',
      description: 'Advanced deep learning model trained on 101 food categories for instant, accurate food recognition'
    },
    {
      icon: '📊',
      title: 'Nutrition Tracking',
      description: 'Track calories, macros, and micronutrients with personalized goals and daily insights'
    },
    {
      icon: '🏆',
      title: 'Gamification & Achievements',
      description: 'Earn points, unlock achievements, climb leaderboards, and compete with friends'
    },
    {
      icon: '💬',
      title: 'Community Q&A',
      description: 'Ask questions, share knowledge, and connect with nutrition enthusiasts worldwide'
    },
    {
      icon: '👥',
      title: 'Social Features',
      description: 'Connect with friends, share meals, compare progress, and motivate each other'
    },
    {
      icon: '📈',
      title: 'Advanced Analytics',
      description: 'Detailed reports, trends analysis, and insights to help you reach your health goals'
    }
  ];

  const stats = [
    { value: '101+', label: 'Food Categories' },
    { value: '95%+', label: 'Accuracy' },
    { value: '10K+', label: 'Users' },
    { value: '1M+', label: 'Meals Logged' }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Fitness Enthusiast',
      avatar: 'S',
      text: 'This app transformed my nutrition journey! The AI is incredibly accurate and the gamification keeps me motivated.'
    },
    {
      name: 'Mike Chen',
      role: 'Nutritionist',
      avatar: 'M',
      text: 'I recommend this to all my clients. The detailed tracking and community support make it a game-changer.'
    },
    {
      name: 'Emma Williams',
      role: 'Health Coach',
      avatar: 'E',
      text: 'Love the achievement system! It makes healthy eating fun and the community is incredibly supportive.'
    }
  ];

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-icon">✨</span>
            <span>AI-Powered Nutrition Platform</span>
          </div>
          
          <h1 className="hero-title">
            Transform Your Health Journey with
            <span className="gradient-text"> Smart Food Recognition</span>
          </h1>
          
          <p className="hero-description">
            Harness the power of artificial intelligence to identify foods instantly, 
            track nutrition effortlessly, and achieve your health goals with a supportive community.
          </p>

          <div className="hero-actions">
            <button 
              className="cta-primary"
              onClick={() => navigate(user ? '/classifier' : '/register')}
            >
              <span className="btn-icon">🚀</span>
              {user ? 'Try Classifier' : 'Get Started Free'}
            </button>
            <button 
              className="cta-secondary"
              onClick={() => navigate('/about')}
            >
              <span className="btn-icon">📖</span>
              Learn More
            </button>
          </div>

          <div className="hero-stats">
            {stats.map((stat, index) => (
              <div key={index} className="stat-item">
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-card card-1">
            <div className="card-icon">🍕</div>
            <div className="card-text">Pizza - 285 cal</div>
            <div className="card-accuracy">98% confident</div>
          </div>
          <div className="visual-card card-2">
            <div className="card-icon">🥗</div>
            <div className="card-text">Caesar Salad - 184 cal</div>
            <div className="card-accuracy">96% confident</div>
          </div>
          <div className="visual-card card-3">
            <div className="card-icon">🍔</div>
            <div className="card-text">Hamburger - 354 cal</div>
            <div className="card-accuracy">99% confident</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-header">
          <h2 className="section-title">Everything You Need to Succeed</h2>
          <p className="section-subtitle">
            Powerful features designed to make nutrition tracking effortless and engaging
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works-section">
        <div className="section-header">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">Get started in just 3 simple steps</p>
        </div>

        <div className="steps-container">
          <div className="step-card">
            <div className="step-number">1</div>
            <div className="step-icon">📸</div>
            <h3 className="step-title">Snap a Photo</h3>
            <p className="step-description">
              Take a picture of your meal or upload from your gallery
            </p>
          </div>

          <div className="step-arrow">→</div>

          <div className="step-card">
            <div className="step-number">2</div>
            <div className="step-icon">🤖</div>
            <h3 className="step-title">AI Analysis</h3>
            <p className="step-description">
              Our AI instantly identifies the food and calculates nutrition
            </p>
          </div>

          <div className="step-arrow">→</div>

          <div className="step-card">
            <div className="step-number">3</div>
            <div className="step-icon">📊</div>
            <h3 className="step-title">Track & Improve</h3>
            <p className="step-description">
              Monitor progress, earn achievements, and reach your goals
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-section">
        <div className="section-header">
          <h2 className="section-title">Loved by Thousands</h2>
          <p className="section-subtitle">See what our community is saying</p>
        </div>

        <div className="testimonials-grid">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="testimonial-card">
              <div className="testimonial-stars">⭐⭐⭐⭐⭐</div>
              <p className="testimonial-text">"{testimonial.text}"</p>
              <div className="testimonial-author">
                <div className="author-avatar">{testimonial.avatar}</div>
                <div className="author-info">
                  <div className="author-name">{testimonial.name}</div>
                  <div className="author-role">{testimonial.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2 className="cta-title">Ready to Start Your Journey?</h2>
          <p className="cta-description">
            Join thousands of users transforming their health with AI-powered nutrition tracking
          </p>
          <div className="cta-actions">
            <button 
              className="cta-btn-large"
              onClick={() => navigate(user ? '/classifier' : '/register')}
            >
              <span className="btn-icon">🚀</span>
              {user ? 'Start Classifying' : 'Sign Up - It\'s Free'}
            </button>
          </div>
          <p className="cta-note">No credit card required • Free forever</p>
        </div>
      </section>
    </div>
  );
}

export default Home;
