/**
 * Recommendation Model
 * Tracks user activity and preferences for AI recommendations
 */

const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recommendation must belong to a user'],
    },
    // User activity tracking
    activities: [
      {
        type: {
          type: String,
          enum: ['view', 'search', 'add_to_cart', 'purchase', 'wishlist'],
          required: true,
        },
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
        },
        category: String,
        searchQuery: String,
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    // User preferences
    preferences: {
      favoriteCategories: [
        {
          category: String,
          score: {
            type: Number,
            default: 0,
          },
        },
      ],
      favoriteBrands: [
        {
          brand: String,
          score: {
            type: Number,
            default: 0,
          },
        },
      ],
      priceRange: {
        min: Number,
        max: Number,
      },
    },
    // Generated recommendations
    recommendations: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
        },
        score: {
          type: Number,
          default: 0,
        },
        reason: {
          type: String,
          enum: [
            'frequently_viewed',
            'similar_purchases',
            'trending',
            'category_match',
            'collaborative_filtering',
            'ai_generated',
          ],
        },
        generatedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    // Last update timestamp
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for better query performance
recommendationSchema.index({ user: 1 });
recommendationSchema.index({ 'activities.timestamp': -1 });
recommendationSchema.index({ lastUpdated: -1 });

// Method to add activity
recommendationSchema.methods.addActivity = async function (activityData) {
  this.activities.push({
    ...activityData,
    timestamp: new Date(),
  });

  // Keep only last 100 activities
  if (this.activities.length > 100) {
    this.activities = this.activities.slice(-100);
  }

  this.lastUpdated = new Date();
  await this.save();
};

// Static method to get or create recommendation document
recommendationSchema.statics.getOrCreate = async function (userId) {
  let recommendation = await this.findOne({ user: userId });
  
  if (!recommendation) {
    recommendation = await this.create({
      user: userId,
      activities: [],
      preferences: {
        favoriteCategories: [],
        favoriteBrands: [],
      },
      recommendations: [],
    });
  }
  
  return recommendation;
};

// Method to update preferences based on activities
recommendationSchema.methods.updatePreferences = async function () {
  const recentActivities = this.activities.slice(-50); // Last 50 activities

  // Calculate favorite categories
  const categoryScores = {};
  const brandScores = {};

  recentActivities.forEach((activity) => {
    if (activity.category) {
      categoryScores[activity.category] = (categoryScores[activity.category] || 0) + 1;
    }
    // You can also track brands here if available in activity
  });

  // Update favorite categories
  this.preferences.favoriteCategories = Object.entries(categoryScores)
    .map(([category, score]) => ({ category, score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5); // Top 5 categories

  this.lastUpdated = new Date();
  await this.save();
};

const Recommendation = mongoose.model('Recommendation', recommendationSchema);

module.exports = Recommendation;
