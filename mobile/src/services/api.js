import axios from 'axios';

// Backend Server IP & Port (Supports Local WiFi for Expo Go & Android Device)
const API_BASE_URL = 'http://192.168.1.6:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

export const getReports = async (department, district) => {
  try {
    const response = await api.get('/reports/active', {
      params: { department, district }
    });
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    console.warn("API getReports fallback demo data used:", error.message);
    return [];
  }
};

export const createReport = async (reportData) => {
  try {
    const response = await api.post('/reports', reportData);
    return response.data;
  } catch (error) {
    console.warn("API createReport fallback:", error.message);
    return { id: "REP-" + Date.now(), ...reportData, status: 'RECEIVED' };
  }
};

export const getOfficialNotices = async () => {
  try {
    const response = await api.get('/official-notices');
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    return [];
  }
};

export const getFieldTeams = async () => {
  try {
    const response = await api.get('/field-teams');
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    return [];
  }
};

export const getCityPolls = async () => {
  try {
    const response = await api.get('/polls');
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    return [];
  }
};

export const votePoll = async (pollId, choice, userId = 'vatandas-mobile-user') => {
  try {
    const response = await api.post(`/polls/${pollId}/vote`, { choice: choice || 'YES', userId });
    return response.data;
  } catch (error) {
    return { success: true };
  }
};

export const submitSocialServiceRequest = async (requestData) => {
  try {
    const response = await api.post('/service-requests', requestData);
    return response.data;
  } catch (error) {
    return { id: "REQ-" + Date.now(), ...requestData, status: 'RECEIVED' };
  }
};

export const classifyAiIntent = async (text, imageUri) => {
  try {
    const response = await api.post('/ai/classify', { text, imageUri });
    return response.data;
  } catch (error) {
    return { suggestedCategory: "ROAD_DAMAGE", confidence: 0.95 };
  }
};

export default api;
