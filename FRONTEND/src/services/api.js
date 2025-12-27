/**
 * FILE: services/api.js
 * Axios instance configuration and API interceptors
 * Handles authentication tokens and request/response interceptors
 */

import axios from 'axios';
import toast from 'react-hot-toast';

// Base API URL from environment variables
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

// Create axios instance with default config
const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Request interceptor - Add auth token to requests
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

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle different error scenarios
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      // Get error message from response
      const errorMessage = data?.message || data?.error?.message || 'An error occurred';
      
      switch (status) {
        case 401:
          // For login attempts, show the error message
          if (error.config?.url?.includes('/login')) {
            toast.error(errorMessage);
          } else {
            // Unauthorized - Clear token and redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
            toast.error('Session expired. Please login again.');
          }
          break;
          
        case 403:
          toast.error(errorMessage || 'Access denied. Insufficient permissions.');
          break;
          
        case 404:
          toast.error(errorMessage || 'Resource not found.');
          break;
          
        case 500:
          toast.error(errorMessage || 'Server error. Please try again later.');
          break;
          
        default:
          // Display custom error message from backend
          toast.error(errorMessage);
      }
    } else if (error.request) {
      // Request made but no response received
      toast.error('Network error. Please check your connection.');
    } else {
      // Something else happened
      toast.error('An unexpected error occurred.');
    }
    
    return Promise.reject(error);
  }
);

export default api;
