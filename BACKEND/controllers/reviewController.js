/**
 * Review Controller
 * Handles product reviews and ratings
 */

const asyncHandler = require('express-async-handler');
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const logger = require('../utils/logger');

/**
 * @desc    Create product review
 * @route   POST /api/reviews
 * @access  Private
 */
const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, title, comment, images } = req.body;

  // Validate input
  if (!productId || !rating || !comment) {
    res.status(400);
    throw new Error('Please provide product ID, rating, and comment');
  }

  // Check if product exists
  const product = await Product.findById(productId);
  
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Check if user already reviewed this product
  const existingReview = await Review.findOne({
    user: req.user._id,
    product: productId,
  });

  if (existingReview) {
    res.status(400);
    throw new Error('You have already reviewed this product');
  }

  // Check if user purchased this product (for verified purchase badge)
  const userOrders = await Order.find({
    user: req.user._id,
    'orderItems.product': productId,
    'paymentInfo.status': 'completed',
  });

  const isVerifiedPurchase = userOrders.length > 0;

  // Create review
  const review = await Review.create({
    user: req.user._id,
    product: productId,
    rating,
    title,
    comment,
    images: images || [],
    isVerifiedPurchase,
  });

  // Add review to product
  product.reviews.push(review._id);
  await product.save();

  const populatedReview = await Review.findById(review._id).populate(
    'user',
    'name avatar'
  );

  logger.info(`Review created for product ${productId} by user ${req.user.email}`);

  res.status(201).json({
    success: true,
    message: 'Review created successfully',
    data: populatedReview,
  });
});

/**
 * @desc    Get product reviews
 * @route   GET /api/reviews/product/:productId
 * @access  Public
 */
const getProductReviews = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  // Build query
  const query = {
    product: req.params.productId,
    isApproved: true,
  };

  // Filter by rating
  if (req.query.rating) {
    query.rating = parseInt(req.query.rating);
  }

  // Filter by verified purchase
  if (req.query.verified === 'true') {
    query.isVerifiedPurchase = true;
  }

  // Build sort
  let sort = { createdAt: -1 }; // Default: newest first

  if (req.query.sortBy === 'helpful') {
    sort = { 'helpful.count': -1 };
  } else if (req.query.sortBy === 'rating_high') {
    sort = { rating: -1 };
  } else if (req.query.sortBy === 'rating_low') {
    sort = { rating: 1 };
  }

  const reviews = await Review.find(query)
    .sort(sort)
    .limit(limit)
    .skip(skip)
    .populate('user', 'name avatar')
    .populate('adminResponse.respondedBy', 'name');

  const total = await Review.countDocuments(query);

  res.json({
    success: true,
    data: {
      reviews,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalReviews: total,
        limit,
      },
    },
  });
});

/**
 * @desc    Update review
 * @route   PUT /api/reviews/:id
 * @access  Private
 */
const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  // Check if user owns the review
  if (review.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this review');
  }

  // Update fields
  review.rating = req.body.rating || review.rating;
  review.title = req.body.title || review.title;
  review.comment = req.body.comment || review.comment;
  
  if (req.body.images) {
    review.images = req.body.images;
  }

  await review.save();

  const updatedReview = await Review.findById(review._id).populate(
    'user',
    'name avatar'
  );

  logger.info(`Review updated: ${review._id}`);

  res.json({
    success: true,
    message: 'Review updated successfully',
    data: updatedReview,
  });
});

/**
 * @desc    Delete review
 * @route   DELETE /api/reviews/:id
 * @access  Private
 */
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  // Check authorization (user owns review or admin)
  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this review');
  }

  // Remove review from product
  await Product.findByIdAndUpdate(review.product, {
    $pull: { reviews: review._id },
  });

  await review.remove();

  logger.info(`Review deleted: ${req.params.id}`);

  res.json({
    success: true,
    message: 'Review deleted successfully',
  });
});

/**
 * @desc    Mark review as helpful
 * @route   POST /api/reviews/:id/helpful
 * @access  Private
 */
const markReviewHelpful = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  // Check if user already marked as helpful
  if (review.helpful.users.includes(req.user._id)) {
    res.status(400);
    throw new Error('You have already marked this review as helpful');
  }

  // Add user to helpful list
  review.helpful.users.push(req.user._id);
  review.helpful.count += 1;

  await review.save();

  res.json({
    success: true,
    message: 'Review marked as helpful',
    data: {
      helpfulCount: review.helpful.count,
    },
  });
});

/**
 * @desc    Add admin response to review
 * @route   POST /api/reviews/:id/response
 * @access  Private/Admin
 */
const addAdminResponse = asyncHandler(async (req, res) => {
  const { comment } = req.body;

  if (!comment) {
    res.status(400);
    throw new Error('Please provide a response comment');
  }

  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  // Add admin response
  review.adminResponse = {
    comment,
    respondedAt: new Date(),
    respondedBy: req.user._id,
  };

  await review.save();

  const updatedReview = await Review.findById(review._id)
    .populate('user', 'name avatar')
    .populate('adminResponse.respondedBy', 'name');

  logger.info(`Admin response added to review: ${review._id}`);

  res.json({
    success: true,
    message: 'Admin response added successfully',
    data: updatedReview,
  });
});

/**
 * @desc    Get user's reviews
 * @route   GET /api/reviews/my/reviews
 * @access  Private
 */
const getUserReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate('product', 'name images price');

  res.json({
    success: true,
    data: reviews,
  });
});

/**
 * @desc    Get review statistics for a product
 * @route   GET /api/reviews/product/:productId/stats
 * @access  Public
 */
const getReviewStats = asyncHandler(async (req, res) => {
  const productId = req.params.productId;

  const stats = await Review.calculateAverageRating(productId);
  
  // Get rating distribution
  const distribution = await Review.aggregate([
    {
      $match: {
        product: require('mongoose').Types.ObjectId(productId),
        isApproved: true,
      },
    },
    {
      $group: {
        _id: '$rating',
        count: { $sum: 1 },
      },
    },
    {
      $sort: { _id: -1 },
    },
  ]);

  const ratingDistribution = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };

  distribution.forEach((item) => {
    ratingDistribution[item._id] = item.count;
  });

  res.json({
    success: true,
    data: {
      averageRating: stats.average,
      totalReviews: stats.count,
      distribution: ratingDistribution,
    },
  });
});

module.exports = {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview,
  markReviewHelpful,
  addAdminResponse,
  getUserReviews,
  getReviewStats,
};
