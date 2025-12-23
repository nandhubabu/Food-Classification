import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Friends.css';

const Friends = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('friends'); // friends, requests, find
  const [loading, setLoading] = useState(true);
  const [friends, setFriends] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchFriends();
    fetchFriendRequests();
  }, [user, navigate]);

  const fetchFriends = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/friends', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setFriends(data.friends);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching friends:', error);
      setLoading(false);
    }
  };

  const fetchFriendRequests = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/friends/requests', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setFriendRequests(data.requests);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
  };

  const handleSearch = async () => {
    if (searchQuery.length < 2) return;

    setSearching(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/friends/search?query=${encodeURIComponent(searchQuery)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.users);
      }
    } catch (error) {
      console.error('Error searching users:', error);
    }
    setSearching(false);
  };

  const sendFriendRequest = async (toUserId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/friends/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ toUserId })
      });

      if (response.ok) {
        // Update search results to show request sent
        setSearchResults(prev => prev.map(u => 
          u._id === toUserId ? { ...u, requestPending: true, requestDirection: 'sent' } : u
        ));
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to send request');
      }
    } catch (error) {
      console.error('Error sending request:', error);
      alert('Failed to send friend request');
    }
  };

  const acceptRequest = async (requestId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/friends/accept/${requestId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        fetchFriends();
        fetchFriendRequests();
      }
    } catch (error) {
      console.error('Error accepting request:', error);
    }
  };

  const rejectRequest = async (requestId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/friends/reject/${requestId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        fetchFriendRequests();
      }
    } catch (error) {
      console.error('Error rejecting request:', error);
    }
  };

  const unfriend = async (friendId, friendName) => {
    if (!window.confirm(`Remove ${friendName} from your friends?`)) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/friends/${friendId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        fetchFriends();
      }
    } catch (error) {
      console.error('Error unfriending user:', error);
    }
  };

  if (loading) {
    return (
      <div className="friends-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="friends-container">
      <div className="friends-header">
        <h1>👥 Friends & Social</h1>
        <p className="friends-subtitle">Connect with other food enthusiasts</p>
      </div>

      {/* Tabs */}
      <div className="friends-tabs">
        <button
          className={`tab-button ${activeTab === 'friends' ? 'active' : ''}`}
          onClick={() => setActiveTab('friends')}
        >
          <span className="tab-icon">👥</span>
          <span>My Friends</span>
          <span className="tab-badge">{friends.length}</span>
        </button>
        <button
          className={`tab-button ${activeTab === 'requests' ? 'active' : ''}`}
          onClick={() => setActiveTab('requests')}
        >
          <span className="tab-icon">📬</span>
          <span>Requests</span>
          {friendRequests.length > 0 && (
            <span className="tab-badge notification">{friendRequests.length}</span>
          )}
        </button>
        <button
          className={`tab-button ${activeTab === 'find' ? 'active' : ''}`}
          onClick={() => setActiveTab('find')}
        >
          <span className="tab-icon">🔍</span>
          <span>Find Friends</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {/* My Friends Tab */}
        {activeTab === 'friends' && (
          <div className="friends-list-section">
            {friends.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">👥</div>
                <h3>No Friends Yet</h3>
                <p>Start connecting with other users to see their activity and compare stats!</p>
                <button onClick={() => setActiveTab('find')} className="primary-button">
                  Find Friends
                </button>
              </div>
            ) : (
              <div className="friends-grid">
                {friends.map(friend => (
                  <div key={friend._id} className="friend-card">
                    <div className="friend-header">
                      <div className="friend-avatar">
                        <span>{friend.username.charAt(0).toUpperCase()}</span>
                      </div>
                      <div className="friend-info">
                        <h3 className="friend-name">{friend.username}</h3>
                        <p className="friend-joined">
                          Member since {new Date(friend.memberSince).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {friend.stats && (
                      <div className="friend-stats">
                        <div className="stat-item">
                          <span className="stat-icon">⭐</span>
                          <span className="stat-value">{friend.stats.level}</span>
                          <span className="stat-label">Level</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-icon">🔥</span>
                          <span className="stat-value">{friend.stats.currentStreak}</span>
                          <span className="stat-label">Streak</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-icon">🏆</span>
                          <span className="stat-value">{friend.stats.achievements}</span>
                          <span className="stat-label">Achievements</span>
                        </div>
                      </div>
                    )}

                    <div className="friend-actions">
                      <button 
                        className="action-button view"
                        onClick={() => navigate(`/friends/${friend._id}/activity`)}
                      >
                        View Activity
                      </button>
                      <button 
                        className="action-button chat"
                        onClick={async () => {
                          try {
                            const token = localStorage.getItem('token');
                            const response = await fetch(
                              `http://localhost:5000/api/chat/conversations/${friend._id}`,
                              {
                                method: 'POST',
                                headers: {
                                  'Authorization': `Bearer ${token}`
                                }
                              }
                            );
                            if (response.ok) {
                              navigate('/chat');
                            }
                          } catch (error) {
                            console.error('Error starting chat:', error);
                          }
                        }}
                      >
                        💬 Chat
                      </button>
                      <button 
                        className="action-button remove"
                        onClick={() => unfriend(friend._id, friend.username)}
                      >
                        Unfriend
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Friend Requests Tab */}
        {activeTab === 'requests' && (
          <div className="requests-section">
            {friendRequests.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📬</div>
                <h3>No Pending Requests</h3>
                <p>You don't have any friend requests right now.</p>
              </div>
            ) : (
              <div className="requests-list">
                {friendRequests.map(request => (
                  <div key={request._id} className="request-card">
                    <div className="request-avatar">
                      <span>{request.from.username.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="request-info">
                      <h4>{request.from.username}</h4>
                      <p className="request-time">
                        {new Date(request.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="request-actions">
                      <button
                        className="accept-button"
                        onClick={() => acceptRequest(request._id)}
                      >
                        ✓ Accept
                      </button>
                      <button
                        className="reject-button"
                        onClick={() => rejectRequest(request._id)}
                      >
                        ✕ Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Find Friends Tab */}
        {activeTab === 'find' && (
          <div className="find-friends-section">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search users by username..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="search-input"
              />
              <button 
                onClick={handleSearch} 
                className="search-button"
                disabled={searching || searchQuery.length < 2}
              >
                {searching ? 'Searching...' : '🔍 Search'}
              </button>
            </div>

            {searchResults.length > 0 && (
              <div className="search-results">
                <h3>Search Results ({searchResults.length})</h3>
                <div className="users-grid">
                  {searchResults.map(user => (
                    <div key={user._id} className="user-card">
                      <div className="user-avatar">
                        <span>{user.username.charAt(0).toUpperCase()}</span>
                      </div>
                      <div className="user-info">
                        <h4>{user.username}</h4>
                        {user.stats && (
                          <p className="user-stats-line">
                            Level {user.stats.level} • {user.stats.points} pts
                          </p>
                        )}
                      </div>
                      <div className="user-action">
                        {user.isFriend ? (
                          <span className="status-badge friends">Friends ✓</span>
                        ) : user.requestPending ? (
                          <span className="status-badge pending">
                            {user.requestDirection === 'sent' ? 'Request Sent' : 'Accept Request'}
                          </span>
                        ) : (
                          <button
                            className="add-friend-button"
                            onClick={() => sendFriendRequest(user._id)}
                          >
                            + Add Friend
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Friends;
