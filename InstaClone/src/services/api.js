import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api"

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach Auth Token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Centralized Error Handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status } = error.response;
      if (status === 401) {
        console.warn('Session expired or unauthorized.');
      } else if (status === 500) {
        console.error('Server error response.');
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
  register: (data) => apiClient.post('/auth/register', data),
  sendRegistrationOtp: (data) => apiClient.post('/auth/register/send-otp', data),
  verifyRegistrationOtp: (data) => apiClient.post('/auth/register/verify-otp', data),
  sendForgotPasswordOtp: (data) => apiClient.post('/auth/forgot-password/send-otp', data),
  resetPassword: (data) => apiClient.post('/auth/forgot-password/reset', data),
  getMe: () => apiClient.get('/auth/me'),
  uploadRegistrationAvatar: (formData) =>
    apiClient.post('/auth/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const postService = {
  getPosts: () => apiClient.get('/posts'),
  getPostById: (id) => apiClient.get(`/posts/${id}`),
  getPostsByUsername: (username) => apiClient.get(`/posts/user/${username}`),
  createPost: (data) =>
    data instanceof FormData
      ? apiClient.post('/posts', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 30000,
        })
      : apiClient.post('/posts', data),
  updatePost: (id, data) => apiClient.patch(`/posts/${id}`, data),
  toggleLike: (id) => apiClient.post(`/posts/${id}/like`),
  toggleSave: (id) => apiClient.post(`/posts/${id}/save`),
  addComment: (id, text) => apiClient.post(`/posts/${id}/comments`, { text }),
  deletePost: (id) => apiClient.delete(`/posts/${id}`),
};

export const userService = {
  getProfile: () => apiClient.get('/profile'),
  updateProfile: (data) => apiClient.put('/profile', data),
  getUserByUsername: (username) => apiClient.get(`/users/${username}`),
  getFollowers: () => apiClient.get('/followers'),
  getFollowing: () => apiClient.get('/following'),
  getUserFollowing: (username) => apiClient.get(`/users/${username}/following`),
  removeFollower: (id) => apiClient.delete(`/followers/${id}`),
  getSuggestions: () => apiClient.get('/suggestions'),
  toggleFollow: (id) => apiClient.post(`/users/${id}/follow`),
  searchUsers: (q) => apiClient.get('/users/search', { params: { q } }),
  uploadAvatar: (formData) =>
    apiClient.post('/users/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const storyService = {
  getStories: () => apiClient.get('/story'),
  createStory: (data) =>
    data instanceof FormData
      ? apiClient.post('/story', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 30000,
        })
      : apiClient.post('/story', data),
  markViewed: (id) => apiClient.post(`/story/${id}/view`),
};

export const notificationService = {
  getNotifications: () => apiClient.get('/notifications'),
};

export const highlightService = {
  getMyHighlights: () => apiClient.get('/highlights'),
  getUserHighlights: (username) => apiClient.get(`/highlights/user/${username}`),
  addHighlight: (data) => apiClient.post('/highlights', data),
  deleteHighlight: (id) => apiClient.delete(`/highlights/${id}`),
};

export default apiClient;
