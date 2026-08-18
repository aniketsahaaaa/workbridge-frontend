import axios from 'axios';

const API_BASE = 'http://localhost:4000/api';

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' }
});

export const onboardUser = (data) => api.post('/onboarding', data);
export const getUser = (userId) => api.get(`/onboarding/${userId}`);
export const initiateKyc = (userId) => api.post('/kyc/verify', { userId });
export const getKycStatus = (userId) => api.get(`/kyc/${userId}/status`);
export const linkAccounts = (userId) => api.post('/accounts/link', { userId });
export const getAccounts = (userId) => api.get(`/accounts/${userId}`);
export const initiateTransaction = (data) => api.post('/transactions', data);