import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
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

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
  changePassword: (currentPassword, newPassword) => 
    api.put('/auth/change-password', { currentPassword, newPassword }),
};

// Users API
export const usersAPI = {
  getUsers: (params) => api.get('/users', { params }),
  getUser: (id) => api.get(`/users/${id}`),
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/users/${id}`),
};

// Learning Modules API
export const modulesAPI = {
  getModules: (params) => api.get('/modules', { params }),
  getModule: (id) => api.get(`/modules/${id}`),
  createModule: (moduleData) => api.post('/modules', moduleData),
  updateModule: (id, moduleData) => api.put(`/modules/${id}`, moduleData),
  deleteModule: (id) => api.delete(`/modules/${id}`),
  completeModule: (id, score) => api.post(`/modules/${id}/complete`, { score }),
};

// Challenges API
export const challengesAPI = {
  getChallenges: (params) => api.get('/challenges', { params }),
  getChallenge: (id) => api.get(`/challenges/${id}`),
  startChallenge: (id) => api.post(`/challenges/${id}/start`),
  submitChallenge: (id, verificationData) => 
    api.post(`/challenges/${id}/submit`, { verificationData }),
  getMyChallenges: (params) => api.get('/challenges/user/my-challenges', { params }),
  verifyChallenge: (id, approved, feedback) => 
    api.post(`/challenges/${id}/verify`, { approved, feedback }),
};

// Badges API
export const badgesAPI = {
  getBadges: (params) => api.get('/badges', { params }),
  getBadge: (id) => api.get(`/badges/${id}`),
  getUserBadges: (userId) => api.get(`/badges/user/${userId}`),
  createBadge: (badgeData) => api.post('/badges', badgeData),
  updateBadge: (id, badgeData) => api.put(`/badges/${id}`, badgeData),
  deleteBadge: (id) => api.delete(`/badges/${id}`),
};

// Leaderboard API
export const leaderboardAPI = {
  getLeaderboard: (params) => api.get('/leaderboard', { params }),
  getSchoolLeaderboard: (schoolId, params) => 
    api.get(`/leaderboard/school/${schoolId}`, { params }),
  getUserRank: (userId) => api.get(`/leaderboard/user/${userId}`),
};

// Clubs API
export const clubsAPI = {
  getClubs: (params) => api.get('/clubs', { params }),
  getClub: (id) => api.get(`/clubs/${id}`),
  createClub: (clubData) => api.post('/clubs', clubData),
  updateClub: (id, clubData) => api.put(`/clubs/${id}`, clubData),
  joinClub: (id) => api.post(`/clubs/${id}/join`),
  leaveClub: (id) => api.post(`/clubs/${id}/leave`),
  getClubMembers: (id) => api.get(`/clubs/${id}/members`),
};

// Events API
export const eventsAPI = {
  getEvents: (params) => api.get('/events', { params }),
  getEvent: (id) => api.get(`/events/${id}`),
  createEvent: (eventData) => api.post('/events', eventData),
  updateEvent: (id, eventData) => api.put(`/events/${id}`, eventData),
  joinEvent: (id) => api.post(`/events/${id}/join`),
  leaveEvent: (id) => api.post(`/events/${id}/leave`),
  getEventParticipants: (id) => api.get(`/events/${id}/participants`),
};

// Analytics API
export const analyticsAPI = {
  getDashboardStats: () => api.get('/analytics/dashboard'),
  getUserStats: (userId) => api.get(`/analytics/user/${userId}`),
  getSchoolStats: (schoolId) => api.get(`/analytics/school/${schoolId}`),
  getImpactMetrics: (params) => api.get('/analytics/impact', { params }),
  getActivityLogs: (params) => api.get('/analytics/activities', { params }),
};

export default api;
