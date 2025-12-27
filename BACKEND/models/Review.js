/**
 * Review Model
 * Handles product reviews and ratings
 */

const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Review must belong to a user'],
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Review must belong to a product'],
    },
    rating: {
      type: Number,
      required: [true, 'Please provide a rating'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    title: {
      type: String,
      trim: true,
      maxlength: [100, 'Review title cannot exceed 100 characters'],
    },
    comment: {
      type: String,
      required: [true, 'Please provide a review comment'],
      trim: true,
      maxlength: [1000, 'Review comment cannot exceed 1000 characters'],
    },
    images: [
      {
        url: String,
        alt: String,
      },
    ],
    // Verification
    isVerifiedPurchase: {
      type: Boolean,
      default: false,
    },
    // Helpfulness
    helpful: {
      count: {
        type: Number,
        default: 0,
      },
      users: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
      ],
    },
    // Admin moderation
    isApproved: {
      type: Boolean,
      default: true,
    },
    adminResponse: {
      comment: String,
      respondedAt: Date,
      respondedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate reviews from same user for same product
reviewSchema.index({ user: 1, product: 1 }, { unique: true });

// Index for better query performance
reviewSchema.index({ product: 1, createdAt: -1 });
reviewSchema.index({ rating: -1 });
reviewSchema.index({ isApproved: 1 });

// Static method to calculate average rating for a product
reviewSchema.statics.calculateAverageRating = async function (productId) {
  const stats = await this.aggregate([
    {
      $match: { product: productId, isApproved: true },
    },
    {
      $group: {
        _id: '$product',
        averageRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    return {
      average: parseFloat(stats[0].averageRating.toFixed(1)),
      count: stats[0].reviewCount,
    };
  }

  return {
    average: 0,
    count: 0,
  };
};

// Update product rating after save
reviewSchema.post('save', async function () {
  await this.constructor.updateProductRating(this.product);
});

// Update product rating after remove
reviewSchema.post('remove', async function () {
  await this.constructor.updateProductRating(this.product);
});

// Static method to update product rating
reviewSchema.statics.updateProductRating = async function (productId) {
  const Product = mongoose.model('Product');
  const stats = await this.calculateAverageRating(productId);
  
  await Product.findByIdAndUpdate(productId, {
    'ratings.average': stats.average,
    'ratings.count': stats.count,
  });
};

const Review = mongoose.model('Review', reviewSchema);

module.exports = Review;
