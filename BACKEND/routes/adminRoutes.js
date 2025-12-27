/**
 * Admin Routes
 * Admin dashboard and management APIs
 */

const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getSalesAnalytics,
  getUserAnalytics,
  getAllUsers,
  updateUserRole,
  toggleUserStatus,
  getInventoryReport,
  getPendingReviews,
  moderateReview,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');

// All admin routes require authentication and admin role
router.use(protect);
router.use(isAdmin);

// Dashboard
router.get('/dashboard/stats', getDashboardStats);

// Analytics
router.get('/analytics/sales', getSalesAnalytics);
router.get('/analytics/users', getUserAnalytics);

// User management
router.get('/users', getAllUsers);
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/status', toggleUserStatus);

// Reports
router.get('/reports/inventory', getInventoryReport);

// Review moderation
router.get('/reviews/pending', getPendingReviews);
router.put('/reviews/:id/approve', moderateReview);

module.exports = router;
