/**
 * FILE: services/productService.js
 * Product service
 * Handles all product-related API calls
 */

import api from './api';

const productService = {
  /**
   * Get all products with optional filters
   * @param {Object} params - Query parameters (search, category, page, etc.)
   * @returns {Promise} Products data
   */
  getProducts: async (params = {}) => {
    const response = await api.get('/products', { params });
    return response.data;
  },

  /**
   * Get single product by ID
   * @param {string} productId - Product ID
   * @returns {Promise} Product data
   */
  getProductById: async (productId) => {
    const response = await api.get(`/products/${productId}`);
    return response.data;
  },

  /**
   * Get product categories
   * @returns {Promise} Categories list
   */
  getCategories: async () => {
    const response = await api.get('/products/categories');
    return response.data;
  },

  /**
   * Get product brands
   * @returns {Promise} Brands list
   */
  getBrands: async () => {
    const response = await api.get('/products/brands');
    return response.data;
  },

  /**
   * Search products
   * @param {string} searchQuery - Search term
   * @returns {Promise} Search results
   */
  searchProducts: async (searchQuery) => {
    const response = await api.get('/products', {
      params: { search: searchQuery }
    });
    return response.data;
  },

  /**
   * Get featured/trending products
   * @returns {Promise} Featured products
   */
  getFeaturedProducts: async () => {
    const response = await api.get('/products', {
      params: { sort: '-rating', limit: 8 }
    });
    return response.data;
  },

  // ============ ADMIN ONLY ENDPOINTS ============

  /**
   * Create new product (Admin only)
   * @param {Object} productData - Product data
   * @returns {Promise} Created product
   */
  createProduct: async (productData) => {
    const response = await api.post('/products', productData);
    return response.data;
  },

  /**
   * Update product (Admin only)
   * @param {string} productId - Product ID
   * @param {Object} productData - Updated product data
   * @returns {Promise} Updated product
   */
  updateProduct: async (productId, productData) => {
    const response = await api.put(`/products/${productId}`, productData);
    return response.data;
  },

  /**
   * Delete product (Admin only)
   * @param {string} productId - Product ID
   * @returns {Promise} Delete confirmation
   */
  deleteProduct: async (productId) => {
    const response = await api.delete(`/products/${productId}`);
    return response.data;
  }
};

export default productService;
