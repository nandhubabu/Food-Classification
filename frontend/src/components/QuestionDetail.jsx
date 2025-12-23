import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Community.css';

function QuestionDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newAnswer, setNewAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchQuestion();
  }, [id]);

  const fetchQuestion = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/community/questions/${id}`);
      const data = await response.json();
      setQuestion(data);
    } catch (error) {
      console.error('Error fetching question:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVoteQuestion = async (vote) => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/community/questions/${id}/vote`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ vote })
      });

      if (response.ok) {
        const data = await response.json();
        setQuestion({ ...question, votes: data.votes, userVote: data.userVote });
      }
    } catch (error) {
      console.error('Error voting:', error);
    }
  };

  const handleVoteAnswer = async (answerId, vote) => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:5000/api/community/questions/${id}/answers/${answerId}/vote`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ vote })
        }
      );

      if (response.ok) {
        const data = await response.json();
        setQuestion({
          ...question,
          answers: question.answers.map(a =>
            a._id === answerId ? { ...a, votes: data.votes } : a
          )
        });
      }
    } catch (error) {
      console.error('Error voting on answer:', error);
    }
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    
    if (!user) {
      navigate('/login');
      return;
    }

    if (!newAnswer.trim()) return;

    try {
      setSubmitting(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/community/questions/${id}/answers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: newAnswer })
      });

      if (response.ok) {
        const answer = await response.json();
        setQuestion({
          ...question,
          answers: [...question.answers, answer]
        });
        setNewAnswer('');
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptAnswer = async (answerId) => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:5000/api/community/questions/${id}/answers/${answerId}/accept`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.ok) {
        fetchQuestion(); // Refresh to get updated accepted status
      }
    } catch (error) {
      console.error('Error accepting answer:', error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="community-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading question...</p>
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="community-container">
        <div className="empty-state">
          <div className="empty-icon">❌</div>
          <h3>Question not found</h3>
          <button className="primary-btn" onClick={() => navigate('/community')}>
            Back to Community
          </button>
        </div>
      </div>
    );
  }

  const isQuestionAuthor = user && question.author._id === user.id;

  return (
    <div className="community-container question-detail">
      {/* Back Button */}
      <button className="back-btn" onClick={() => navigate('/community')}>
        ← Back to Questions
      </button>

      {/* Question */}
      <div className="question-detail-card">
        <div className="question-votes-section">
          <button
            className="vote-btn upvote"
            onClick={() => handleVoteQuestion(1)}
          >
            ▲
          </button>
          <span className="vote-count">{question.votes || 0}</span>
          <button
            className="vote-btn downvote"
            onClick={() => handleVoteQuestion(-1)}
          >
            ▼
          </button>
        </div>

        <div className="question-detail-content">
          <h1 className="question-detail-title">{question.title}</h1>
          
          <div className="question-meta">
            <div className="meta-item">
              <span className="meta-icon">👤</span>
              <span>{question.author?.username || 'Anonymous'}</span>
            </div>
            <div className="meta-item">
              <span className="meta-icon">🕒</span>
              <span>Asked {formatDate(question.createdAt)}</span>
            </div>
            <div className="meta-item">
              <span className="meta-icon">👁️</span>
              <span>{question.views} views</span>
            </div>
          </div>

          <div className="question-content-full">
            {question.content}
          </div>

          {question.tags?.length > 0 && (
            <div className="question-tags">
              {question.tags.map((tag, index) => (
                <span key={index} className="tag">{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Answers Section */}
      <div className="answers-section">
        <h2 className="answers-heading">
          {question.answers?.length || 0} Answer{question.answers?.length !== 1 ? 's' : ''}
        </h2>

        {question.answers?.length > 0 ? (
          <div className="answers-list">
            {[...question.answers]
              .sort((a, b) => {
                if (a.isAccepted) return -1;
                if (b.isAccepted) return 1;
                return b.votes - a.votes;
              })
              .map((answer) => (
                <div 
                  key={answer._id} 
                  className={`answer-card ${answer.isAccepted ? 'accepted' : ''}`}
                >
                  <div className="answer-votes-section">
                    <button
                      className="vote-btn upvote"
                      onClick={() => handleVoteAnswer(answer._id, 1)}
                    >
                      ▲
                    </button>
                    <span className="vote-count">{answer.votes || 0}</span>
                    <button
                      className="vote-btn downvote"
                      onClick={() => handleVoteAnswer(answer._id, -1)}
                    >
                      ▼
                    </button>
                    
                    {isQuestionAuthor && !question.hasAcceptedAnswer && (
                      <button
                        className="accept-btn"
                        onClick={() => handleAcceptAnswer(answer._id)}
                        title="Accept this answer"
                      >
                        ✓
                      </button>
                    )}
                  </div>

                  <div className="answer-content">
                    {answer.isAccepted && (
                      <div className="accepted-badge">
                        <span className="badge-icon">✅</span>
                        <span>Accepted Answer</span>
                      </div>
                    )}

                    <div className="answer-text">{answer.content}</div>

                    <div className="answer-meta">
                      <div className="meta-item">
                        <span className="meta-icon">👤</span>
                        <span>{answer.author?.username || 'Anonymous'}</span>
                      </div>
                      <div className="meta-item">
                        <span className="meta-icon">🕒</span>
                        <span>Answered {formatDate(answer.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className="no-answers">
            <p>No answers yet. Be the first to help!</p>
          </div>
        )}
      </div>

      {/* Answer Form */}
      {user ? (
        <div className="answer-form-section">
          <h3>Your Answer</h3>
          <form onSubmit={handleSubmitAnswer}>
            <textarea
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              placeholder="Write your answer here..."
              rows={6}
              required
            />
            <button 
              type="submit" 
              className="submit-answer-btn"
              disabled={submitting || !newAnswer.trim()}
            >
              {submitting ? 'Posting...' : 'Post Answer'}
            </button>
          </form>
        </div>
      ) : (
        <div className="login-prompt">
          <p>
            <button onClick={() => navigate('/login')} className="link-btn">
              Log in
            </button>
            {' '}or{' '}
            <button onClick={() => navigate('/register')} className="link-btn">
              sign up
            </button>
            {' '}to answer this question
          </p>
        </div>
      )}
    </div>
  );
}

export default QuestionDetail;
