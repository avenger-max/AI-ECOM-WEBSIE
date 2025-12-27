/**
 * FILE: services/orderService.js
 * Order service
 * Handles all order-related API calls
 */

import api from './api';

const orderService = {
  /**
   * Create new order
   * @param {Object} orderData - Order details (items, address, payment)
   * @returns {Promise} Created order
   */
  createOrder: async (orderData) => {
    const response = await api.post('/orders', orderData);
    return response.data;
  },

  /**
   * Get user's orders
   * @returns {Promise} User's order history
   */
  getMyOrders: async () => {
    const response = await api.get('/orders/my-orders');
    return response.data;
  },

  /**
   * Get single order by ID
   * @param {string} orderId - Order ID
   * @returns {Promise} Order details
   */
  getOrderById: async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
  },

  /**
   * Initiate payment for order
   * @param {string} orderId - Order ID
   * @param {string} paymentMethod - Payment method (stripe, razorpay, cod)
   * @returns {Promise} Payment data
   */
  initiatePayment: async (orderId, paymentMethod) => {
    const response = await api.post(`/orders/${orderId}/payment`, { paymentMethod });
    return response.data;
  },

  /**
   * Verify payment
   * @param {string} orderId - Order ID
   * @param {Object} paymentData - Payment verification data
   * @returns {Promise} Verification result
   */
  verifyPayment: async (orderId, paymentData) => {
    const response = await api.post(`/orders/${orderId}/verify-payment`, paymentData);
    return response.data;
  },

  /**
   * Cancel order
   * @param {string} orderId - Order ID
   * @returns {Promise} Cancellation confirmation
   */
  cancelOrder: async (orderId) => {
    const response = await api.put(`/orders/${orderId}/cancel`);
    return response.data;
  },

  // ============ ADMIN ONLY ENDPOINTS ============

  /**
   * Get all orders (Admin only)
   * @param {Object} params - Query parameters
   * @returns {Promise} All orders
   */
  getAllOrders: async (params = {}) => {
    const response = await api.get('/orders', { params });
    return response.data;
  },

  /**
   * Update order status (Admin only)
   * @param {string} orderId - Order ID
   * @param {string} status - New status
   * @returns {Promise} Updated order
   */
  updateOrderStatus: async (orderId, status) => {
    const response = await api.put(`/orders/${orderId}/status`, { orderStatus: status });
    return response.data;
  }
};

export default orderService;
