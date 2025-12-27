/**
 * AI Controller
 * Handles AI-powered features: recommendations and review summaries
 */

const asyncHandler = require('express-async-handler');
const {
  generateRecommendations,
  getAIRecommendations,
  getTrendingProducts,
  trackUserActivity,
} = require('../services/recommendationService');
const {
  generateReviewSummary,
  extractReviewInsights,
  analyzeSentiment,
} = require('../services/reviewSummaryService');
const logger = require('../utils/logger');

/**
 * @desc    Get AI-powered product recommendations for user
 * @route   GET /api/ai/recommendations
 * @access  Private
 */
const getRecommendations = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const limit = parseInt(req.query.limit) || 10;
  const category = req.query.category;

  // Use AI recommendations if available, otherwise use standard algorithm
  let recommendations;
  
  if (req.query.useAI === 'true') {
    recommendations = await getAIRecommendations(userId, { limit, category });
  } else {
    recommendations = await generateRecommendations(userId, { limit, category });
  }

  res.json({
    success: true,
    message: 'Recommendations generated successfully',
    data: {
      recommendations,
      count: recommendations.length,
      method: req.query.useAI === 'true' ? 'ai-powered' : 'algorithm-based',
    },
  });
});

/**
 * @desc    Get trending products
 * @route   GET /api/ai/trending
 * @access  Public
 */
const getTrending = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const category = req.query.category;

  const trendingProducts = await getTrendingProducts(limit, category);

  res.json({
    success: true,
    message: 'Trending products retrieved successfully',
    data: trendingProducts,
  });
});

/**
 * @desc    Get AI summary of product reviews
 * @route   GET /api/ai/reviews/summary/:productId
 * @access  Public
 */
const getReviewSummary = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const maxReviews = parseInt(req.query.maxReviews) || 50;

  const summary = await generateReviewSummary(productId, { maxReviews });

  res.json({
    success: true,
    message: 'Review summary generated successfully',
    data: summary,
  });
});

/**
 * @desc    Get review insights (pros, cons, themes)
 * @route   GET /api/ai/reviews/insights/:productId
 * @access  Public
 */
const getReviewInsights = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const insights = await extractReviewInsights(productId);

  res.json({
    success: true,
    message: 'Review insights extracted successfully',
    data: insights,
  });
});

/**
 * @desc    Get sentiment analysis for product reviews
 * @route   GET /api/ai/reviews/sentiment/:productId
 * @access  Public
 */
const getReviewSentiment = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const sentiment = await analyzeSentiment(productId);

  res.json({
    success: true,
    message: 'Sentiment analysis completed successfully',
    data: sentiment,
  });
});

/**
 * @desc    Track user activity for better recommendations
 * @route   POST /api/ai/track-activity
 * @access  Private
 */
const trackActivity = asyncHandler(async (req, res) => {
  const { type, productId, category, searchQuery } = req.body;

  if (!type) {
    res.status(400);
    throw new Error('Activity type is required');
  }

  const activityData = {
    type,
    product: productId,
    category,
    searchQuery,
  };

  await trackUserActivity(req.user._id, activityData);

  res.json({
    success: true,
    message: 'Activity tracked successfully',
  });
});

/**
 * @desc    Get personalized shopping assistant response
 * @route   POST /api/ai/assistant
 * @access  Private
 */
const getShoppingAssistant = asyncHandler(async (req, res) => {
  const { question, context } = req.body;

  if (!question) {
    res.status(400);
    throw new Error('Please provide a question');
  }

  try {
    const { makeOpenAIRequest } = require('../config/openai');
    
    const messages = [
      {
        role: 'system',
        content: `You are a helpful shopping assistant for an e-commerce platform. 
Help users find products, answer questions about features, compare items, and provide shopping advice. 
Be friendly, concise, and helpful. If you don't know something, suggest they contact customer support.`,
      },
      {
        role: 'user',
        content: question,
      },
    ];

    // Add context if provided (e.g., current product details)
    if (context) {
      messages[0].content += `\n\nContext: ${JSON.stringify(context)}`;
    }

    const response = await makeOpenAIRequest(messages, {
      max_tokens: 300,
      temperature: 0.8,
    });

    res.json({
      success: true,
      message: 'Assistant response generated',
      data: {
        question,
        answer: response,
      },
    });
  } catch (error) {
    logger.error(`Shopping assistant error: ${error.message}`);
    res.status(500);
    throw new Error('Shopping assistant is currently unavailable');
  }
});

/**
 * @desc    Get AI-powered search suggestions
 * @route   GET /api/ai/search-suggestions
 * @access  Public
 */
const getSearchSuggestions = asyncHandler(async (req, res) => {
  const { query } = req.query;

  if (!query || query.length < 2) {
    res.status(400);
    throw new Error('Search query must be at least 2 characters');
  }

  try {
    const Product = require('../models/Product');

    // Get product suggestions using text search
    const suggestions = await Product.find(
      { $text: { $search: query }, isActive: true },
      { score: { $meta: 'textScore' } }
    )
      .sort({ score: { $meta: 'textScore' } })
      .limit(10)
      .select('name category price images');

    // Get category suggestions
    const categories = await Product.distinct('category', {
      category: { $regex: query, $options: 'i' },
      isActive: true,
    });

    res.json({
      success: true,
      data: {
        products: suggestions,
        categories: categories.slice(0, 5),
        query,
      },
    });
  } catch (error) {
    logger.error(`Search suggestions error: ${error.message}`);
    res.json({
      success: true,
      data: {
        products: [],
        categories: [],
        query,
      },
    });
  }
});

/**
 * @desc    Get similar products using AI
 * @route   GET /api/ai/similar/:productId
 * @access  Public
 */
const getSimilarProducts = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const limit = parseInt(req.query.limit) || 6;

  const Product = require('../models/Product');
  
  const product = await Product.findById(productId);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Find similar products based on category, tags, and price range
  const similarProducts = await Product.find({
    _id: { $ne: productId },
    $or: [
      { category: product.category },
      { tags: { $in: product.tags || [] } },
      {
        price: {
          $gte: product.price * 0.7,
          $lte: product.price * 1.3,
        },
      },
    ],
    isActive: true,
    inStock: true,
  })
    .sort({ 'ratings.average': -1 })
    .limit(limit)
    .select('name price images category ratings discount');

  res.json({
    success: true,
    data: similarProducts,
  });
});

module.exports = {
  getRecommendations,
  getTrending,
  getReviewSummary,
  getReviewInsights,
  getReviewSentiment,
  trackActivity,
  getShoppingAssistant,
  getSearchSuggestions,
  getSimilarProducts,
};
