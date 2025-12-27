/**
 * Admin Controller
 * Handles admin dashboard operations and statistics
 */

const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const logger = require('../utils/logger');

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/admin/dashboard/stats
 * @access  Private/Admin
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  // Get counts
  const totalUsers = await User.countDocuments({ isActive: true });
  const totalProducts = await Product.countDocuments({ isActive: true });
  const totalOrders = await Order.countDocuments();
  const totalReviews = await Review.countDocuments({ isApproved: true });

  // Get revenue statistics
  const revenueStats = await Order.aggregate([
    {
      $match: {
        'paymentInfo.status': 'completed',
      },
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalPrice' },
        averageOrderValue: { $avg: '$totalPrice' },
      },
    },
  ]);

  // Get recent orders
  const recentOrders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('user', 'name email')
    .select('_id totalPrice orderStatus createdAt');

  // Get order status breakdown
  const orderStatusBreakdown = await Order.aggregate([
    {
      $group: {
        _id: '$orderStatus',
        count: { $sum: 1 },
      },
    },
  ]);

  // Get top selling products
  const topProducts = await Product.find({ isActive: true })
    .sort({ soldCount: -1 })
    .limit(5)
    .select('name soldCount price images');

  // Get low stock products
  const lowStockProducts = await Product.find({
    isActive: true,
    stock: { $lte: 10, $gt: 0 },
  })
    .sort({ stock: 1 })
    .limit(10)
    .select('name stock category');

  res.json({
    success: true,
    data: {
      overview: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalReviews,
        totalRevenue: revenueStats[0]?.totalRevenue || 0,
        averageOrderValue: revenueStats[0]?.averageOrderValue || 0,
      },
      recentOrders,
      orderStatusBreakdown,
      topProducts,
      lowStockProducts,
    },
  });
});

/**
 * @desc    Get sales analytics
 * @route   GET /api/admin/analytics/sales
 * @access  Private/Admin
 */
const getSalesAnalytics = asyncHandler(async (req, res) => {
  const { period = 'month' } = req.query; // day, week, month, year

  // Calculate date range
  const now = new Date();
  let startDate;

  switch (period) {
    case 'day':
      startDate = new Date(now.setHours(0, 0, 0, 0));
      break;
    case 'week':
      startDate = new Date(now.setDate(now.getDate() - 7));
      break;
    case 'year':
      startDate = new Date(now.setFullYear(now.getFullYear() - 1));
      break;
    case 'month':
    default:
      startDate = new Date(now.setMonth(now.getMonth() - 1));
  }

  // Get sales data
  const salesData = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
        'paymentInfo.status': 'completed',
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: period === 'day' ? '%Y-%m-%d %H:00' : '%Y-%m-%d',
            date: '$createdAt',
          },
        },
        totalSales: { $sum: '$totalPrice' },
        orderCount: { $sum: 1 },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);

  // Get category-wise sales
  const categorySales = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
        'paymentInfo.status': 'completed',
      },
    },
    { $unwind: '$orderItems' },
    {
      $lookup: {
        from: 'products',
        localField: 'orderItems.product',
        foreignField: '_id',
        as: 'productDetails',
      },
    },
    { $unwind: '$productDetails' },
    {
      $group: {
        _id: '$productDetails.category',
        totalSales: {
          $sum: { $multiply: ['$orderItems.price', '$orderItems.quantity'] },
        },
        itemsSold: { $sum: '$orderItems.quantity' },
      },
    },
    {
      $sort: { totalSales: -1 },
    },
  ]);

  res.json({
    success: true,
    data: {
      period,
      dateRange: {
        from: startDate,
        to: new Date(),
      },
      salesData,
      categorySales,
    },
  });
});

/**
 * @desc    Get user analytics
 * @route   GET /api/admin/analytics/users
 * @access  Private/Admin
 */
const getUserAnalytics = asyncHandler(async (req, res) => {
  // Get new users per month (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const newUsers = await User.aggregate([
    {
      $match: {
        createdAt: { $gte: sixMonthsAgo },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m', date: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);

  // Get user role distribution
  const roleDistribution = await User.aggregate([
    {
      $group: {
        _id: '$role',
        count: { $sum: 1 },
      },
    },
  ]);

  // Get active users (logged in last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const activeUsers = await User.countDocuments({
    lastLogin: { $gte: thirtyDaysAgo },
    isActive: true,
  });

  // Get top customers by order value
  const topCustomers = await Order.aggregate([
    {
      $match: {
        'paymentInfo.status': 'completed',
      },
    },
    {
      $group: {
        _id: '$user',
        totalSpent: { $sum: '$totalPrice' },
        orderCount: { $sum: 1 },
      },
    },
    {
      $sort: { totalSpent: -1 },
    },
    {
      $limit: 10,
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'userDetails',
      },
    },
    {
      $unwind: '$userDetails',
    },
    {
      $project: {
        userId: '$_id',
        name: '$userDetails.name',
        email: '$userDetails.email',
        totalSpent: 1,
        orderCount: 1,
      },
    },
  ]);

  res.json({
    success: true,
    data: {
      newUsers,
      roleDistribution,
      activeUsers,
      topCustomers,
    },
  });
});

/**
 * @desc    Get all users
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const query = {};
  
  if (req.query.role) {
    query.role = req.query.role;
  }
  
  if (req.query.search) {
    query.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const users = await User.find(query)
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .select('-password');

  const total = await User.countDocuments(query);

  res.json({
    success: true,
    data: {
      users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalUsers: total,
        limit,
      },
    },
  });
});

/**
 * @desc    Update user role
 * @route   PUT /api/admin/users/:id/role
 * @access  Private/Admin
 */
const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  if (!['user', 'admin'].includes(role)) {
    res.status(400);
    throw new Error('Invalid role. Must be "user" or "admin"');
  }

  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.role = role;
  await user.save();

  logger.info(`User role updated: ${user.email} to ${role} by ${req.user.email}`);

  res.json({
    success: true,
    message: 'User role updated successfully',
    data: user.toSafeObject(),
  });
});

/**
 * @desc    Deactivate/Activate user
 * @route   PUT /api/admin/users/:id/status
 * @access  Private/Admin
 */
const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.isActive = !user.isActive;
  await user.save();

  logger.info(`User status toggled: ${user.email} - Active: ${user.isActive}`);

  res.json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
    data: user.toSafeObject(),
  });
});

/**
 * @desc    Get product inventory report
 * @route   GET /api/admin/reports/inventory
 * @access  Private/Admin
 */
const getInventoryReport = asyncHandler(async (req, res) => {
  // Total products
  const totalProducts = await Product.countDocuments({ isActive: true });

  // Out of stock products
  const outOfStock = await Product.countDocuments({
    isActive: true,
    stock: 0,
  });

  // Low stock products (stock <= 10)
  const lowStock = await Product.countDocuments({
    isActive: true,
    stock: { $lte: 10, $gt: 0 },
  });

  // Category-wise inventory
  const categoryInventory = await Product.aggregate([
    {
      $match: { isActive: true },
    },
    {
      $group: {
        _id: '$category',
        totalProducts: { $sum: 1 },
        totalStock: { $sum: '$stock' },
        averagePrice: { $avg: '$price' },
      },
    },
    {
      $sort: { totalProducts: -1 },
    },
  ]);

  res.json({
    success: true,
    data: {
      summary: {
        totalProducts,
        outOfStock,
        lowStock,
        inStock: totalProducts - outOfStock,
      },
      categoryInventory,
    },
  });
});

/**
 * @desc    Get pending reviews for moderation
 * @route   GET /api/admin/reviews/pending
 * @access  Private/Admin
 */
const getPendingReviews = asyncHandler(async (req, res) => {
  const pendingReviews = await Review.find({ isApproved: false })
    .sort({ createdAt: -1 })
    .populate('user', 'name email')
    .populate('product', 'name images');

  res.json({
    success: true,
    data: pendingReviews,
  });
});

/**
 * @desc    Approve/Reject review
 * @route   PUT /api/admin/reviews/:id/approve
 * @access  Private/Admin
 */
const moderateReview = asyncHandler(async (req, res) => {
  const { isApproved } = req.body;

  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  review.isApproved = isApproved;
  await review.save();

  logger.info(`Review ${isApproved ? 'approved' : 'rejected'}: ${review._id}`);

  res.json({
    success: true,
    message: `Review ${isApproved ? 'approved' : 'rejected'} successfully`,
    data: review,
  });
});

module.exports = {
  getDashboardStats,
  getSalesAnalytics,
  getUserAnalytics,
  getAllUsers,
  updateUserRole,
  toggleUserStatus,
  getInventoryReport,
  getPendingReviews,
  moderateReview,
};
