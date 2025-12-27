/**
 * FILE: services/adminService.js
 * Admin service
 * Handles all admin-related API calls
 */

import api from './api';

const adminService = {
  // ============ DASHBOARD ============

  /**
   * Get dashboard statistics
   * @returns {Promise} Dashboard stats
   */
  getDashboardStats: async () => {
    const response = await api.get('/admin/dashboard/stats');
    return response.data;
  },

  /**
   * Get sales analytics
   * @param {Object} params - Query parameters (period, startDate, endDate)
   * @returns {Promise} Sales analytics data
   */
  getSalesAnalytics: async (params = {}) => {
    const response = await api.get('/admin/analytics/sales', { params });
    return response.data;
  },

  /**
   * Get user analytics
   * @param {Object} params - Query parameters
   * @returns {Promise} User analytics data
   */
  getUserAnalytics: async (params = {}) => {
    const response = await api.get('/admin/analytics/users', { params });
    return response.data;
  },

  // ============ USER MANAGEMENT ============

  /**
   * Get all users
   * @param {Object} params - Query parameters
   * @returns {Promise} Users list
   */
  getAllUsers: async (params = {}) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  /**
   * Update user role
   * @param {string} userId - User ID
   * @param {string} role - New role (user/admin)
   * @returns {Promise} Updated user
   */
  updateUserRole: async (userId, role) => {
    const response = await api.put(`/admin/users/${userId}/role`, { role });
    return response.data;
  },

  /**
   * Toggle user active status
   * @param {string} userId - User ID
   * @returns {Promise} Updated user
   */
  toggleUserStatus: async (userId) => {
    const response = await api.put(`/admin/users/${userId}/toggle-status`);
    return response.data;
  },

  // ============ INVENTORY MANAGEMENT ============

  /**
   * Get inventory report
   * @returns {Promise} Inventory data
   */
  getInventoryReport: async () => {
    const response = await api.get('/admin/inventory');
    return response.data;
  },

  // ============ REVIEW MODERATION ============

  /**
   * Moderate review (approve/reject)
   * @param {string} reviewId - Review ID
   * @param {Object} moderationData - Moderation action
   * @returns {Promise} Moderation result
   */
  moderateReview: async (reviewId, moderationData) => {
    const response = await api.put(`/admin/reviews/${reviewId}/moderate`, moderationData);
    return response.data;
  }
};

export default adminService;
