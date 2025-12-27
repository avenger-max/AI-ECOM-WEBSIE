/**
 * FILE: services/aiService.js
 * AI service
 * Handles all AI-powered features (recommendations, review summaries, etc.)
 */

import api from './api';

const aiService = {
  /**
   * Get AI-powered product recommendations for user
   * @returns {Promise} Recommended products
   */
  getRecommendations: async () => {
    const response = await api.get('/ai/recommendations');
    return response.data;
  },

  /**
   * Get AI-generated review summary for a product
   * @param {string} productId - Product ID
   * @returns {Promise} Review summary
   */
  getReviewSummary: async (productId) => {
    const response = await api.get(`/ai/review-summary/${productId}`);
    return response.data;
  },

  /**
   * Get review insights (pros, cons, themes)
   * @param {string} productId - Product ID
   * @returns {Promise} Review insights
   */
  getReviewInsights: async (productId) => {
    const response = await api.get(`/ai/review-insights/${productId}`);
    return response.data;
  },

  /**
   * Get shopping assistant response
   * @param {string} query - User question
   * @param {string} productId - Optional product context
   * @returns {Promise} AI assistant response
   */
  getShoppingAssistant: async (query, productId = null) => {
    const response = await api.post('/ai/shopping-assistant', {
      query,
      productId
    });
    return response.data;
  },

  /**
   * Get search suggestions
   * @param {string} query - Search query
   * @returns {Promise} Search suggestions
   */
  getSearchSuggestions: async (query) => {
    const response = await api.get('/ai/search-suggestions', {
      params: { query }
    });
    return response.data;
  },

  /**
   * Get similar products
   * @param {string} productId - Product ID
   * @returns {Promise} Similar products
   */
  getSimilarProducts: async (productId) => {
    const response = await api.get(`/ai/similar-products/${productId}`);
    return response.data;
  }
};

export default aiService;
