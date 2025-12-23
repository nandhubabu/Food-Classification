import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Community.css';

function Community() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [questions, setQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sortBy, setSortBy] = useState('recent');

  // Get user display name
  const getUserName = () => {
    if (!user) return 'Guest';
    return user.username || user.email?.split('@')[0] || 'User';
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/community/questions?sort=recent');
      const data = await response.json();
      const allQuestions = data.questions || [];
      setQuestions(allQuestions);
      
      // Auto-select first question
      if (allQuestions.length > 0) {
        selectQuestion(allQuestions[0]);
      }
    } catch (error) {
      console.error('Error fetching questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectQuestion = async (question) => {
    setSelectedQuestion(question);
    
    // Fetch answers/comments for this question from MongoDB via Express
    try {
      const response = await fetch(`http://localhost:5000/api/community/questions/${question._id}`);
      const data = await response.json();
      setAnswers(data.answers || []);
    } catch (error) {
      console.error('Error fetching answers:', error);
      setAnswers([]);
    }
  };

  const createQuestion = async () => {
    if (!newComment.trim()) return;
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setSubmitting(true);
      const token = localStorage.getItem('token');

      const response = await fetch('http://localhost:5000/api/community/questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newComment.trim().substring(0, 100),
          content: newComment.trim(),
          tags: []
        })
      });

      if (response.ok) {
        setNewComment('');
        fetchQuestions();
      }
    } catch (error) {
      console.error('Error creating question:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const createAnswer = async () => {
    if (!newComment.trim() || !selectedQuestion) return;
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setSubmitting(true);
      const token = localStorage.getItem('token');

      const response = await fetch(
        `http://localhost:5000/api/community/questions/${selectedQuestion._id}/answers`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ content: newComment.trim() })
        }
      );

      if (response.ok) {
        setNewComment('');
        selectQuestion(selectedQuestion);
      }
    } catch (error) {
      console.error('Error creating answer:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 30) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getInitials = (name) => {
    return name
      ?.split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2) || '?';
  };

  if (loading) {
    return (
      <div className="community-container">
        <div className="loading-state">Loading...</div>
      </div>
    );
  }

  return (
    <div className="community-container">
      {/* Header */}
      <div className="community-header">
        <h1>💬 Community Discussions</h1>
      </div>

      <div className="youtube-layout">
        {/* Left: Questions List */}
        <div className="questions-sidebar">
          <div className="new-question-btn-wrapper">
            <button 
              className="new-question-btn"
              onClick={() => user ? setSelectedQuestion(null) : navigate('/login')}
            >
              + Start Discussion
            </button>
          </div>

          <div className="questions-list-vertical">
            {questions.map(q => (
              <div 
                key={q._id}
                className={`question-list-item ${selectedQuestion?._id === q._id ? 'active' : ''}`}
                onClick={() => selectQuestion(q)}
              >
                <div className="item-title">{q.title}</div>
                <div className="item-meta">
                  <span>{q.answers?.length || 0} responses</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Question Detail + Comments */}
        <div className="comments-main">
          {selectedQuestion ? (
            <>
              {/* Question Display */}
              <div className="question-display">
                <h2>{selectedQuestion.title}</h2>
                <p>{selectedQuestion.content}</p>
                <div className="question-meta-display">
                  <span>Posted by <strong>{selectedQuestion.author?.username || 'Anonymous'}</strong></span>
                  <span>{formatDate(selectedQuestion.createdAt)}</span>
                </div>
              </div>

              {/* Comment Input */}
              <div className="comments-input-section">
                <div className="comment-box">
                  <img 
                    src={`https://ui-avatars.com/api/?name=${getUserName()}&background=random`}
                    alt="Your avatar"
                    className="input-avatar"
                  />
                  <div className="input-wrapper">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Share your thoughts, answer, or follow-up question..."
                      className="comment-input"
                      rows={3}
                    />
                    <div className="input-actions">
                      <button 
                        className="submit-comment-btn"
                        onClick={createAnswer}
                        disabled={!newComment.trim() || submitting}
                      >
                        {submitting ? 'Posting...' : 'Comment'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Comments List */}
              <div className="comments-list-section">
                <div className="comments-header">
                  <span className="comment-count">{answers.length} Comments</span>
                  <select 
                    className="sort-comments"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="recent">Newest First</option>
                    <option value="top">Top Comments</option>
                  </select>
                </div>

                <div className="comments-list">
                  {answers.map(answer => (
                    <div key={answer._id} className="comment-card">
                      <img 
                        src={`https://ui-avatars.com/api/?name=${answer.author?.username || 'User'}&background=random`}
                        alt={answer.author?.username}
                        className="comment-avatar"
                      />
                      <div className="comment-body">
                        <div className="comment-header">
                          <span className="comment-author">{answer.author?.username || 'Anonymous'}</span>
                          <span className="comment-timestamp">{formatDate(answer.createdAt)}</span>
                        </div>
                        <p className="comment-text">{answer.content}</p>
                        <div className="comment-actions">
                          <button className="action-btn">
                            👍 {answer.votes > 0 ? answer.votes : ''}
                          </button>
                          <button className="action-btn">
                            👎
                          </button>
                          <button className="action-btn reply-btn">
                            💬 Reply
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* New Question Form */
            <div className="new-question-form">
              <h2>Start a New Discussion</h2>
              <div className="comment-box">
                <img 
                  src={`https://ui-avatars.com/api/?name=${getUserName()}&background=random`}
                  alt="Your avatar"
                  className="input-avatar"
                />
                <div className="input-wrapper">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="What do you want to discuss? Ask a question or share your thoughts..."
                    className="comment-input"
                    rows={4}
                    autoFocus
                  />
                  <div className="input-actions">
                    <button 
                      className="cancel-btn"
                      onClick={() => selectedQuestion !== null && selectQuestion(questions[0])}
                    >
                      Cancel
                    </button>
                    <button 
                      className="submit-comment-btn"
                      onClick={createQuestion}
                      disabled={!newComment.trim() || submitting}
                    >
                      {submitting ? 'Posting...' : 'Post Discussion'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Community;
