// frontend/src/services/api.js
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Automatically attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// =================== AUTH ===================
export const registerUser  = (data) => API.post('/auth/register', data);
export const loginUser     = (data) => API.post('/auth/login', data);
export const getProfile    = ()     => API.get('/auth/profile');

// =================== ELECTIONS ===================
export const getAllElections  = (params) => API.get('/elections', { params });
export const getElectionById  = (id)     => API.get(`/elections/${id}`);
export const createElection   = (data)   => API.post('/elections', data);
export const updateElection   = (id, data) => API.put(`/elections/${id}`, data);
export const deleteElection   = (id)     => API.delete(`/elections/${id}`);

// =================== CANDIDATES ===================
// ← NEW: fetch all candidates that belong to one election
export const getCandidatesByElection = (electionId) =>
  API.get(`/candidates/election/${electionId}`);

// Send FormData so image + video files travel with the text fields
export const addCandidate = (formData) =>
  API.post('/candidates', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const updateCandidate = (id, formData) =>
  API.put(`/candidates/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const deleteCandidate = (id) => API.delete(`/candidates/${id}`);

// =================== VOTES ===================
export const castVote        = (data)       => API.post('/votes', data);
export const checkVoteStatus = (electionId) => API.get(`/votes/status/${electionId}`);
export const getResults      = (electionId) => API.get(`/votes/results/${electionId}`);
export const getAllVotes      = ()           => API.get('/votes/all');