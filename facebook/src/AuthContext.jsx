import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const API_BASE = 'http://localhost:3001/api';

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [featuredStory, setFeaturedStory] = useState(null);
  const [conversations, setConversations] = useState({});
  const [initialized, setInitialized] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchCurrentUser = async () => {
    try {
      const response = await fetch(`${API_BASE}/me`, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const user = await response.json();
        setCurrentUser(user);
      }
    } catch (error) {
      console.error('Error fetching current user:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_BASE}/users`, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchPosts = async () => {
    try {
      const response = await fetch(`${API_BASE}/posts`, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setPosts(data);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('token', data.token);
        setCurrentUser(data.user);
        await Promise.all([fetchUsers(), fetchPosts()]);
        return { success: true };
      } else {
        const error = await response.json();
        return { success: false, error: error.error };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Network error' };
    }
  };

  const signup = async (name, email, password) => {
    try {
      const response = await fetch(`${API_BASE}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('token', data.token);
        setCurrentUser(data.user);
        await Promise.all([fetchUsers(), fetchPosts()]);
        return { success: true };
      } else {
        const error = await response.json();
        return { success: false, error: error.error };
      }
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, error: 'Network error' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    setUsers([]);
    setPosts([]);
    setConversations({});
  };

  const addPost = async (postData) => {
    try {
      const response = await fetch(`${API_BASE}/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify(postData)
      });
      if (response.ok) {
        const newPost = await response.json();
        setPosts(prev => [newPost, ...prev]);
      }
    } catch (error) {
      console.error('Error adding post:', error);
    }
  };

  const likePost = (postId) => {
    setPosts(prev => prev.map(p =>
      p.id === postId
        ? { ...p, likes: (p.likes || []).includes(currentUser.id) ? (p.likes || []).filter(id => id !== currentUser.id) : [...(p.likes || []), currentUser.id] }
        : p
    ));
  };

  const addComment = (postId, comment) => {
    const newComment = {
      id: Date.now(),
      ...comment,
      userName: currentUser.name,
      userId: currentUser.id,
      likes: [],
      replies: []
    };
    setPosts(prev => prev.map(p =>
      p.id === postId
        ? { ...p, comments: [...(p.comments || []), newComment] }
        : p
    ));
  };

  const likeComment = (postId, commentId) => {
    setPosts(prev => prev.map(p =>
      p.id === postId
        ? {
            ...p,
            comments: p.comments.map(c =>
              c.id === commentId
                ? { ...c, likes: (c.likes || []).includes(currentUser.id) ? (c.likes || []).filter(id => id !== currentUser.id) : [...(c.likes || []), currentUser.id] }
                : c
            )
          }
        : p
    ));
  };

  const replyToComment = (postId, commentId, reply) => {
    const newReply = {
      id: Date.now(),
      ...reply,
      userName: currentUser.name,
      userId: currentUser.id,
      likes: []
    };
    setPosts(prev => prev.map(p =>
      p.id === postId
        ? {
            ...p,
            comments: p.comments.map(c =>
              c.id === commentId
                ? { ...c, replies: [...(c.replies || []), newReply] }
                : c
            )
          }
        : p
    ));
  };

  const likeReply = (postId, commentId, replyId) => {
    setPosts(prev => prev.map(p =>
      p.id === postId
        ? {
            ...p,
            comments: p.comments.map(c =>
              c.id === commentId
                ? {
                    ...c,
                    replies: (c.replies || []).map(r =>
                      r.id === replyId
                        ? { ...r, likes: (r.likes || []).includes(currentUser.id) ? (r.likes || []).filter(id => id !== currentUser.id) : [...(r.likes || []), currentUser.id] }
                        : r
                    )
                  }
                : c
            )
          }
        : p
    ));
  };

  const sharePost = (postId) => {
    setPosts(prev => prev.map(p =>
      p.id === postId ? { ...p, shares: p.shares + 1 } : p
    ));
  };

  const reactToFeaturedStory = (type) => {
    setFeaturedStory(prev => ({ ...prev, reactions: { ...prev.reactions, [currentUser.id]: type } }));
  };

  const sendFriendRequest = async (targetId) => {
    try {
      const response = await fetch(`${API_BASE}/friend-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({ targetId })
      });
      if (response.ok) {
        await fetchUsers();
      }
    } catch (error) {
      console.error('Error sending friend request:', error);
    }
  };

  const acceptFriendRequest = async (requesterId) => {
    try {
      const response = await fetch(`${API_BASE}/accept-friend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({ requesterId })
      });
      if (response.ok) {
        await fetchUsers();
      }
    } catch (error) {
      console.error('Error accepting friend request:', error);
    }
  };

  const rejectFriendRequest = async (requesterId) => {
    try {
      const response = await fetch(`${API_BASE}/reject-friend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({ requesterId })
      });
      if (response.ok) {
        await fetchUsers();
      }
    } catch (error) {
      console.error('Error rejecting friend request:', error);
    }
  };

  const sendMessage = async (toUserId, text) => {
    try {
      const response = await fetch(`${API_BASE}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({ toUserId, text })
      });
      if (response.ok) {
        await fetchConversation(toUserId);
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const fetchConversation = async (userId) => {
    try {
      const response = await fetch(`${API_BASE}/conversations/${userId}`, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        const key = [currentUser.id, userId].sort((a, b) => a - b).join('-');
        setConversations(prev => ({ ...prev, [key]: data }));
      }
    } catch (error) {
      console.error('Error fetching conversation:', error);
    }
  };

  const getConversation = (otherUserId) => {
    const key = [currentUser.id, otherUserId].sort((a, b) => a - b).join('-');
    return conversations[key] || [];
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const initializeApp = async () => {
        await fetchCurrentUser();
        await Promise.all([fetchUsers(), fetchPosts()]);
        setInitialized(true);
      };
      initializeApp();
    } else {
      setInitialized(true);
    }
  }, []);

  const value = {
    currentUser,
    users,
    posts,
    featuredStory,
    initialized,
    login,
    signup,
    logout,
    addPost,
    likePost,
    addComment,
    likeComment,
    replyToComment,
    likeReply,
    sharePost,
    reactToFeaturedStory,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    sendMessage,
    getConversation,
    fetchConversation
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
