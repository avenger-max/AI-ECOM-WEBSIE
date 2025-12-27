/**
 * Review Routes
 */

const express = require('express');
const router = express.Router();
const {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview,
  markReviewHelpful,
  addAdminResponse,
  getUserReviews,
  getReviewStats,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');

// Public routes
router.get('/product/:productId', getProductReviews);
router.get('/product/:productId/stats', getReviewStats);

// Protected routes - User
router.use(protect);

router.post('/', createReview);
router.get('/my/reviews', getUserReviews);
router.put('/:id', updateReview);
router.delete('/:id', deleteReview);
router.post('/:id/helpful', markReviewHelpful);

// Admin routes
router.post('/:id/response', isAdmin, addAdminResponse);

module.exports = router;
