/**
 * Review Summary Service
 * Uses AI to generate summaries of product reviews
 */

const Review = require('../models/Review');
const { makeOpenAIRequest } = require('../config/openai');
const logger = require('../utils/logger');

/**
 * Generate AI summary of product reviews
 * @param {string} productId - Product ID
 * @param {object} options - Summary options
 * @returns {object} Summary object
 */
const generateReviewSummary = async (productId, options = {}) => {
  try {
    const { maxReviews = 50, minLength = 100, maxLength = 300 } = options;

    // Get approved reviews for the product
    const reviews = await Review.find({
      product: productId,
      isApproved: true,
    })
      .sort({ createdAt: -1 })
      .limit(maxReviews)
      .populate('user', 'name')
      .select('rating title comment isVerifiedPurchase createdAt');

    if (reviews.length === 0) {
      return {
        summary: 'No reviews available for this product yet.',
        totalReviews: 0,
        averageRating: 0,
        sentiment: 'neutral',
      };
    }

    // Calculate statistics
    const totalReviews = reviews.length;
    const averageRating = reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews;
    
    // Count ratings distribution
    const ratingsDistribution = {
      5: reviews.filter(r => r.rating === 5).length,
      4: reviews.filter(r => r.rating === 4).length,
      3: reviews.filter(r => r.rating === 3).length,
      2: reviews.filter(r => r.rating === 2).length,
      1: reviews.filter(r => r.rating === 1).length,
    };

    // Determine overall sentiment
    const sentiment = averageRating >= 4 ? 'positive' : averageRating >= 3 ? 'neutral' : 'negative';

    // Prepare reviews text for AI
    const reviewsText = reviews
      .slice(0, 20) // Use top 20 reviews for AI
      .map((r, i) => {
        const verified = r.isVerifiedPurchase ? '[Verified Purchase]' : '';
        return `Review ${i + 1} (${r.rating}/5 stars) ${verified}: ${r.title ? r.title + '. ' : ''}${r.comment}`;
      })
      .join('\n\n');

    // Generate AI summary
    const messages = [
      {
        role: 'system',
        content: `You are a professional product review analyst. Summarize customer reviews concisely, highlighting key points about product quality, features, and customer satisfaction. Keep it between ${minLength}-${maxLength} characters.`,
      },
      {
        role: 'user',
        content: `Summarize these ${totalReviews} product reviews (average rating: ${averageRating.toFixed(1)}/5):

${reviewsText}

Provide a concise summary that captures the overall sentiment and key points mentioned by customers.`,
      },
    ];

    const aiSummary = await makeOpenAIRequest(messages, {
      max_tokens: 200,
      temperature: 0.7,
    });

    return {
      summary: aiSummary.trim(),
      totalReviews,
      averageRating: parseFloat(averageRating.toFixed(1)),
      ratingsDistribution,
      sentiment,
      verifiedPurchases: reviews.filter(r => r.isVerifiedPurchase).length,
      generatedAt: new Date(),
    };
  } catch (error) {
    logger.error(`Review summary generation failed: ${error.message}`);
    
    // Fallback to basic summary if AI fails
    const reviews = await Review.find({
      product: productId,
      isApproved: true,
    }).select('rating');

    const totalReviews = reviews.length;
    const averageRating = totalReviews > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
      : 0;

    return {
      summary: `This product has ${totalReviews} customer reviews with an average rating of ${averageRating.toFixed(1)} out of 5 stars.`,
      totalReviews,
      averageRating: parseFloat(averageRating.toFixed(1)),
      sentiment: averageRating >= 4 ? 'positive' : averageRating >= 3 ? 'neutral' : 'negative',
      error: 'AI summary unavailable, showing basic statistics',
    };
  }
};

/**
 * Extract key insights from reviews
 * @param {string} productId - Product ID
 * @returns {object} Key insights
 */
const extractReviewInsights = async (productId) => {
  try {
    const reviews = await Review.find({
      product: productId,
      isApproved: true,
    })
      .sort({ createdAt: -1 })
      .limit(30)
      .select('rating comment');

    if (reviews.length === 0) {
      return {
        pros: [],
        cons: [],
        commonThemes: [],
      };
    }

    // Prepare reviews for AI analysis
    const reviewsText = reviews
      .map((r, i) => `${i + 1}. (${r.rating}/5) ${r.comment}`)
      .join('\n');

    const messages = [
      {
        role: 'system',
        content: 'You are analyzing product reviews. Extract key pros, cons, and common themes.',
      },
      {
        role: 'user',
        content: `Analyze these reviews and provide:
1. Top 3 PROS (positive aspects)
2. Top 3 CONS (negative aspects)
3. Top 3 common themes

Reviews:
${reviewsText}

Format your response as:
PROS:
- [pro 1]
- [pro 2]
- [pro 3]

CONS:
- [con 1]
- [con 2]
- [con 3]

THEMES:
- [theme 1]
- [theme 2]
- [theme 3]`,
      },
    ];

    const aiResponse = await makeOpenAIRequest(messages, {
      max_tokens: 300,
      temperature: 0.7,
    });

    // Parse AI response
    const parsed = parseInsightsResponse(aiResponse);

    return parsed;
  } catch (error) {
    logger.error(`Review insights extraction failed: ${error.message}`);
    return {
      pros: [],
      cons: [],
      commonThemes: [],
      error: 'Insights extraction unavailable',
    };
  }
};

/**
 * Parse AI response for insights
 * @param {string} response - AI response text
 * @returns {object} Parsed insights
 */
const parseInsightsResponse = (response) => {
  const pros = [];
  const cons = [];
  const themes = [];

  const lines = response.split('\n').map(l => l.trim()).filter(l => l);

  let currentSection = null;

  lines.forEach(line => {
    if (line.toUpperCase().includes('PROS:')) {
      currentSection = 'pros';
    } else if (line.toUpperCase().includes('CONS:')) {
      currentSection = 'cons';
    } else if (line.toUpperCase().includes('THEMES:')) {
      currentSection = 'themes';
    } else if (line.startsWith('-')) {
      const text = line.substring(1).trim();
      if (currentSection === 'pros' && text) pros.push(text);
      if (currentSection === 'cons' && text) cons.push(text);
      if (currentSection === 'themes' && text) themes.push(text);
    }
  });

  return { pros, cons, commonThemes: themes };
};

/**
 * Get sentiment analysis for reviews
 * @param {string} productId - Product ID
 * @returns {object} Sentiment analysis
 */
const analyzeSentiment = async (productId) => {
  try {
    const reviews = await Review.find({
      product: productId,
      isApproved: true,
    }).select('rating comment');

    const positive = reviews.filter(r => r.rating >= 4).length;
    const neutral = reviews.filter(r => r.rating === 3).length;
    const negative = reviews.filter(r => r.rating <= 2).length;
    const total = reviews.length;

    return {
      positive: {
        count: positive,
        percentage: total > 0 ? ((positive / total) * 100).toFixed(1) : 0,
      },
      neutral: {
        count: neutral,
        percentage: total > 0 ? ((neutral / total) * 100).toFixed(1) : 0,
      },
      negative: {
        count: negative,
        percentage: total > 0 ? ((negative / total) * 100).toFixed(1) : 0,
      },
      total,
    };
  } catch (error) {
    logger.error(`Sentiment analysis failed: ${error.message}`);
    throw new Error('Failed to analyze sentiment');
  }
};

module.exports = {
  generateReviewSummary,
  extractReviewInsights,
  analyzeSentiment,
};
