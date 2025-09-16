import axios from 'axios';

// Ganti dengan URL backend Anda saat deploy ke aaPanel
// const API_BASE_URL = 'https://your-backend-domain.com/api'; 
const API_BASE_URL = 'http://localhost:3002/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;