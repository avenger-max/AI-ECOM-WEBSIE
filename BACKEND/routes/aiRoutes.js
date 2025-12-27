/**
 * AI Routes
 * AI-powered features: recommendations and review summaries
 */

const express = require('express');
const router = express.Router();
const {
  getRecommendations,
  getTrending,
  getReviewSummary,
  getReviewInsights,
  getReviewSentiment,
  trackActivity,
  getShoppingAssistant,
  getSearchSuggestions,
  getSimilarProducts,
} = require('../controllers/aiController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

// Public routes
router.get('/trending', getTrending);
router.get('/reviews/summary/:productId', getReviewSummary);
router.get('/reviews/insights/:productId', getReviewInsights);
router.get('/reviews/sentiment/:productId', getReviewSentiment);
router.get('/search-suggestions', getSearchSuggestions);
router.get('/similar/:productId', getSimilarProducts);

// Protected routes - User
router.use(protect);

router.get('/recommendations', getRecommendations);
router.post('/track-activity', trackActivity);
router.post('/assistant', getShoppingAssistant);

module.exports = router;
