/**
 * AI Recommendation Service
 * Handles AI-powered product recommendations using user activity and OpenAI
 */

const Product = require('../models/Product');
const Recommendation = require('../models/Recommendation');
const { makeOpenAIRequest } = require('../config/openai');
const logger = require('../utils/logger');

/**
 * Generate product recommendations for a user
 * @param {string} userId - User ID
 * @param {object} options - Recommendation options
 * @returns {Array} Recommended products
 */
const generateRecommendations = async (userId, options = {}) => {
  try {
    const { limit = 10, category = null } = options;

    // Get or create recommendation document
    const userRecommendation = await Recommendation.getOrCreate(userId);
    
    // Get user's recent activities
    const recentActivities = userRecommendation.activities.slice(-20);
    
    // Get viewed and purchased products
    const viewedProductIds = recentActivities
      .filter(a => a.type === 'view' || a.type === 'purchase')
      .map(a => a.product)
      .filter(Boolean);

    // If no activity, return trending products
    if (viewedProductIds.length === 0) {
      return await getTrendingProducts(limit, category);
    }

    // Get products similar to viewed/purchased products
    const viewedProducts = await Product.find({
      _id: { $in: viewedProductIds },
    }).select('category subcategory tags price');

    // Extract categories and tags from viewed products
    const categories = [...new Set(viewedProducts.map(p => p.category))];
    const tags = [...new Set(viewedProducts.flatMap(p => p.tags || []))];
    const avgPrice = viewedProducts.reduce((sum, p) => sum + p.price, 0) / viewedProducts.length;

    // Build recommendation query
    const query = {
      _id: { $nin: viewedProductIds }, // Exclude already viewed
      isActive: true,
      inStock: true,
      $or: [
        { category: { $in: categories } },
        { tags: { $in: tags } },
      ],
    };

    // Filter by category if provided
    if (category) {
      query.category = category;
    }

    // Find similar products
    let recommendations = await Product.find(query)
      .sort({ 'ratings.average': -1, soldCount: -1 })
      .limit(limit)
      .select('name price images category ratings discount');

    // If not enough recommendations, add trending products
    if (recommendations.length < limit) {
      const trendingProducts = await getTrendingProducts(
        limit - recommendations.length,
        category
      );
      recommendations = [...recommendations, ...trendingProducts];
    }

    // Save recommendations to user document
    userRecommendation.recommendations = recommendations.map(product => ({
      product: product._id,
      score: calculateRecommendationScore(product, viewedProducts, avgPrice),
      reason: 'category_match',
      generatedAt: new Date(),
    }));
    await userRecommendation.save();

    return recommendations;
  } catch (error) {
    logger.error(`Recommendation generation failed: ${error.message}`);
    throw new Error('Failed to generate recommendations');
  }
};

/**
 * Get AI-powered personalized recommendations
 * Uses OpenAI to generate intelligent recommendations
 * @param {string} userId - User ID
 * @param {object} options - Options
 * @returns {Array} AI-recommended products
 */
const getAIRecommendations = async (userId, options = {}) => {
  try {
    const { limit = 5 } = options;

    // Get user recommendation data
    const userRecommendation = await Recommendation.getOrCreate(userId);
    await userRecommendation.updatePreferences();

    const favoriteCategories = userRecommendation.preferences.favoriteCategories
      .map(c => c.category)
      .slice(0, 3);

    const recentActivities = userRecommendation.activities.slice(-10);

    // Get viewed products details
    const viewedProductIds = recentActivities
      .filter(a => a.product)
      .map(a => a.product);
    
    const viewedProducts = await Product.find({
      _id: { $in: viewedProductIds },
    }).select('name category price');

    // Prepare context for OpenAI
    const userContext = {
      favoriteCategories: favoriteCategories.join(', ') || 'None yet',
      recentlyViewed: viewedProducts.map(p => `${p.name} (${p.category})`).join(', ') || 'None',
    };

    // Get available products
    const availableProducts = await Product.find({
      isActive: true,
      inStock: true,
      _id: { $nin: viewedProductIds },
    })
      .limit(50)
      .select('name category subcategory price tags ratings');

    // Create AI prompt
    const messages = [
      {
        role: 'system',
        content: `You are an e-commerce recommendation expert. Analyze user preferences and recommend products.`,
      },
      {
        role: 'user',
        content: `User's favorite categories: ${userContext.favoriteCategories}
Recently viewed products: ${userContext.recentlyViewed}

Available products:
${availableProducts.map((p, i) => `${i + 1}. ${p.name} - ${p.category} - $${p.price} (Rating: ${p.ratings.average})`).join('\n')}

Based on this user's preferences, recommend ${limit} products by listing their numbers (e.g., "1, 5, 12, 23, 45"). Only provide the numbers separated by commas.`,
      },
    ];

    // Get AI recommendations
    const aiResponse = await makeOpenAIRequest(messages, { max_tokens: 100 });
    
    // Parse AI response to get product indices
    const recommendedIndices = aiResponse
      .match(/\d+/g)
      ?.map(n => parseInt(n) - 1)
      .filter(i => i >= 0 && i < availableProducts.length)
      .slice(0, limit) || [];

    // Get recommended products
    const aiRecommendedProducts = recommendedIndices.map(i => availableProducts[i]);

    // If AI didn't provide enough recommendations, fallback to standard
    if (aiRecommendedProducts.length < limit) {
      const fallbackProducts = await generateRecommendations(userId, { limit: limit - aiRecommendedProducts.length });
      return [...aiRecommendedProducts, ...fallbackProducts];
    }

    return aiRecommendedProducts;
  } catch (error) {
    logger.error(`AI recommendation failed: ${error.message}`);
    // Fallback to standard recommendations
    return await generateRecommendations(userId, options);
  }
};

/**
 * Get trending products
 * @param {number} limit - Number of products to return
 * @param {string} category - Optional category filter
 * @returns {Array} Trending products
 */
const getTrendingProducts = async (limit = 10, category = null) => {
  const query = {
    isActive: true,
    inStock: true,
  };

  if (category) {
    query.category = category;
  }

  return await Product.find(query)
    .sort({ soldCount: -1, 'ratings.average': -1, views: -1 })
    .limit(limit)
    .select('name price images category ratings discount');
};

/**
 * Calculate recommendation score
 * @param {object} product - Product to score
 * @param {Array} viewedProducts - User's viewed products
 * @param {number} avgPrice - Average price of viewed products
 * @returns {number} Recommendation score
 */
const calculateRecommendationScore = (product, viewedProducts, avgPrice) => {
  let score = 0;

  // Category match
  const categoryMatch = viewedProducts.some(p => p.category === product.category);
  if (categoryMatch) score += 30;

  // Price similarity (within 50% range)
  const priceDiff = Math.abs(product.price - avgPrice) / avgPrice;
  if (priceDiff < 0.5) score += 20;

  // Rating bonus
  score += product.ratings.average * 10;

  // Popularity bonus
  if (product.soldCount > 100) score += 15;
  if (product.ratings.count > 50) score += 10;

  return score;
};

/**
 * Track user activity
 * @param {string} userId - User ID
 * @param {object} activityData - Activity data
 */
const trackUserActivity = async (userId, activityData) => {
  try {
    const userRecommendation = await Recommendation.getOrCreate(userId);
    await userRecommendation.addActivity(activityData);
  } catch (error) {
    logger.error(`Failed to track user activity: ${error.message}`);
  }
};

module.exports = {
  generateRecommendations,
  getAIRecommendations,
  getTrendingProducts,
  trackUserActivity,
};
