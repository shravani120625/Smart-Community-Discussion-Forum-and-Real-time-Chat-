import axios from 'axios';

// Configure basic API instance
const API = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to automatically attach JWT tokens
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth Service Endpoints
export const authAPI = {
  register: (userData) => API.post('/auth/register', userData),
  login: (credentials) => API.post('/auth/login', credentials),
  getMe: () => API.get('/auth/me')
};

// Discussions/Posts Service Endpoints
export const discussionsAPI = {
  getDiscussions: (params) => API.get('/discussions', { params }),
  getDiscussion: (id) => API.get(`/discussions/${id}`),
  createDiscussion: (postData) => API.post('/discussions', postData),
  updateDiscussion: (id, postData) => API.put(`/discussions/${id}`, postData),
  deleteDiscussion: (id) => API.delete(`/discussions/${id}`),
  voteDiscussion: (id, type) => API.post(`/discussions/${id}/vote`, { type }) // type is 'upvote' or 'downvote'
};

// Comments Service Endpoints
export const commentsAPI = {
  getComments: (discussionId) => API.get(`/comments/${discussionId}`),
  createComment: (commentData) => API.post('/comments', commentData), // { content, discussionId, parentCommentId }
  deleteComment: (id) => API.delete(`/comments/${id}`)
};

// Message Logs Service Endpoints (for room/chat history)
export const messagesAPI = {
  getMessages: (room) => API.get(`/messages/${room}`)
};

export default API;
