// src/services/apiService.js

import { API_BASE_URL, API_ENDPOINTS } from "../scripts/apiConfig";

let authToken = '';

const setAuthToken = (token) => {
  authToken = token;
};

const getAuthToken = () => {
  return authToken;
};

const apiService = {

  async get(endpoint, id = '', params = {}) {
    const url = `${API_BASE_URL}${endpoint}${id}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${authToken}`
        // Tambahkan header lain jika diperlukan (misalnya, token auth)
      },
      ...params,
    });
    return response.json();
  },

  async post(endpoint, data = {}, id = '', headers= {}, params = {}) {
    const url = `${API_BASE_URL}${endpoint}${id}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        ...headers,
        // Tambahkan header lain jika diperlukan (misalnya, token auth)
      },
      body: JSON.stringify(data),
      ...params,
    });
    return response.json();
  },

  async postWithToken(endpoint, data, id = '') {
    const url = `${API_BASE_URL}${endpoint}${id}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(data),
    });
    return response.json();
  },  

};

export {apiService, setAuthToken, getAuthToken};