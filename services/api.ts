import axios from 'axios';

// Connect to the production backend API
const API_BASE_URL = 'https://ocapi.manubanyuputih.id/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
