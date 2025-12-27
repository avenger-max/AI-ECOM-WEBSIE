/**
 * FILE: services/reviewService.js
 * Review service
 * Handles all review-related API calls
 */

import api from './api';

const reviewService = {
  /**
   * Get reviews for a product
   * @param {string} productId - Product ID
   * @param {Object} params - Query parameters (page, rating filter, etc.)
   * @returns {Promise} Product reviews
   */
  getProductReviews: async (productId, params = {}) => {
    const response = await api.get(`/reviews/product/${productId}`, { params });
    return response.data;
  },

  /**
   * Create review for a product
   * @param {string} productId - Product ID
   * @param {Object} reviewData - Review data (rating, comment, title)
   * @returns {Promise} Created review
   */
  createReview: async (productId, reviewData) => {
    const response = await api.post('/reviews', {
      product: productId,
      ...reviewData
    });
    return response.data;
  },

  /**
   * Update user's review
   * @param {string} reviewId - Review ID
   * @param {Object} reviewData - Updated review data
   * @returns {Promise} Updated review
   */
  updateReview: async (reviewId, reviewData) => {
    const response = await api.put(`/reviews/${reviewId}`, reviewData);
    return response.data;
  },

  /**
   * Delete user's review
   * @param {string} reviewId - Review ID
   * @returns {Promise} Delete confirmation
   */
  deleteReview: async (reviewId) => {
    const response = await api.delete(`/reviews/${reviewId}`);
    return response.data;
  },

  /**
   * Mark review as helpful
   * @param {string} reviewId - Review ID
   * @returns {Promise} Updated review
   */
  markReviewHelpful: async (reviewId) => {
    const response = await api.post(`/reviews/${reviewId}/helpful`);
    return response.data;
  },

  /**
   * Get review statistics for a product
   * @param {string} productId - Product ID
   * @returns {Promise} Review statistics
   */
  getReviewStats: async (productId) => {
    const response = await api.get(`/reviews/stats/${productId}`);
    return response.data;
  }
};

export default reviewService;
