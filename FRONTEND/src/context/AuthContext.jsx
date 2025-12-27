/**
 * FILE: context/AuthContext.jsx
 * Authentication Context
 * Manages global authentication state and user data
 */

import { createContext, useState, useEffect } from 'react';
import authService from '../services/authService';
import toast from 'react-hot-toast';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize auth state from local storage
  useEffect(() => {
    const initializeAuth = () => {
      const token = localStorage.getItem('token');
      const savedUser = authService.getCurrentUser();
      
      if (token && savedUser) {
        setUser(savedUser);
        setIsAuthenticated(true);
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  /**
   * Login function
   * @param {Object} credentials - Email and password
   */
  const login = async (credentials) => {
    try {
      const data = await authService.login(credentials);
      setUser(data);
      setIsAuthenticated(true);
      toast.success(`Welcome back, ${data.name}!`);
      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  /**
   * Register function
   * @param {Object} userData - User registration data
   */
  const register = async (userData) => {
    try {
      const data = await authService.register(userData);
      setUser(data);
      setIsAuthenticated(true);
      toast.success(`Welcome, ${data.name}!`);
      return data;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  };

  /**
   * Logout function
   */
  const logout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
    toast.success('Logged out successfully');
  };

  /**
   * Update user profile
   * @param {Object} userData - Updated user data
   */
  const updateUser = async (userData) => {
    try {
      const updatedUser = await authService.updateProfile(userData);
      setUser({ ...user, ...updatedUser });
      toast.success('Profile updated successfully');
      return updatedUser;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  };

  /**
   * Check if user is admin
   * @returns {boolean} Admin status
   */
  const isAdmin = () => {
    return user?.role === 'admin';
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser,
    isAdmin
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
