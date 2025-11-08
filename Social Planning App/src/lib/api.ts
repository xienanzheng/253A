import { projectId, publicAnonKey } from '../utils/supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-a4cabd78`;

interface RequestOptions {
  method?: string;
  body?: any;
  token?: string;
}

async function apiRequest(endpoint: string, options: RequestOptions = {}) {
  const { method = 'GET', body, token } = options;
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token || publicAnonKey}`,
  };

  const config: RequestInit = {
    method,
    headers,
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Request failed');
  }

  return response.json();
}

// User API
export const userApi = {
  getProfile: (userId: string, token?: string) => 
    apiRequest(`/users/${userId}`, { token }),
  
  updateProfile: (userId: string, data: any, token: string) =>
    apiRequest(`/users/${userId}`, { method: 'PUT', body: data, token }),
  
  getAllUsers: () =>
    apiRequest('/users'),
};

// Group API
export const groupApi = {
  getAll: (userId: string) =>
    apiRequest(`/groups?userId=${userId}`),
  
  getById: (groupId: string) =>
    apiRequest(`/groups/${groupId}`),
  
  create: (data: any, token: string) =>
    apiRequest('/groups', { method: 'POST', body: data, token }),
  
  addMember: (groupId: string, userId: string, token: string) =>
    apiRequest(`/groups/${groupId}/members`, { method: 'POST', body: { userId }, token }),
};

// Event API
export const eventApi = {
  getAll: (userId: string) =>
    apiRequest(`/events?userId=${userId}`),
  
  getById: (eventId: string) =>
    apiRequest(`/events/${eventId}`),
  
  create: (data: any, token: string) =>
    apiRequest('/events', { method: 'POST', body: data, token }),
  
  update: (eventId: string, data: any, token: string) =>
    apiRequest(`/events/${eventId}`, { method: 'PUT', body: data, token }),
  
  markComplete: (eventId: string, token: string) =>
    apiRequest(`/events/${eventId}/complete`, { method: 'POST', token }),
};

// Poll API
export const pollApi = {
  getAll: () =>
    apiRequest('/polls'),
  
  getById: (pollId: string) =>
    apiRequest(`/polls/${pollId}`),
  
  getByGroup: (groupId: string) =>
    apiRequest(`/polls?groupId=${groupId}`),
  
  getByEvent: (eventId: string) =>
    apiRequest(`/polls?eventId=${eventId}`),
  
  create: (data: any, token: string) =>
    apiRequest('/polls', { method: 'POST', body: data, token }),
  
  vote: (pollId: string, optionId: string, userId: string, token: string) =>
    apiRequest(`/polls/${pollId}/vote`, { method: 'POST', body: { optionId, userId }, token }),
};

// Availability API
export const availabilityApi = {
  getByEvent: (eventId: string) =>
    apiRequest(`/availability/${eventId}`),
  
  update: (eventId: string, userId: string, data: any, token: string) =>
    apiRequest(`/availability/${eventId}`, { method: 'POST', body: { userId, ...data }, token }),
};

// Auth API
export const authApi = {
  signUp: (email: string, password: string, name: string) =>
    apiRequest('/auth/signup', { method: 'POST', body: { email, password, name } }),
  
  getCurrentUser: (token: string) =>
    apiRequest('/auth/me', { token }),
};

// Google Calendar API
export const calendarApi = {
  getAuthUrl: (userId: string, token: string) =>
    apiRequest(`/calendar/auth-url?userId=${userId}`, { token }),
  
  handleCallback: (code: string, userId: string, token: string) =>
    apiRequest('/calendar/callback', { method: 'POST', body: { code, userId }, token }),
  
  getEvents: (userId: string, token: string) =>
    apiRequest(`/calendar/events?userId=${userId}`, { token }),
  
  disconnect: (userId: string, token: string) =>
    apiRequest(`/calendar/disconnect`, { method: 'POST', body: { userId }, token }),
};