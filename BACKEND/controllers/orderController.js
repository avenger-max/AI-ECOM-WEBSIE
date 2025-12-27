/**
 * Order Controller
 * Handles order creation, payment, and management
 */

const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { createStripePayment, createRazorpayPayment, processPayment } = require('../services/paymentService');
const { trackUserActivity } = require('../services/recommendationService');
const logger = require('../utils/logger');

/**
 * @desc    Create new order
 * @route   POST /api/orders
 * @access  Private
 */
const createOrder = asyncHandler(async (req, res) => {
  const {
    orderItems,
    shippingAddress,
    paymentMethod,
    shippingPrice = 0,
    customerNote,
  } = req.body;

  // Validate input
  if (!orderItems || orderItems.length === 0) {
    res.status(400);
    throw new Error('No order items provided');
  }

  if (!shippingAddress) {
    res.status(400);
    throw new Error('Shipping address is required');
  }

  // Verify products exist and have sufficient stock
  for (const item of orderItems) {
    const product = await Product.findById(item.product);
    
    if (!product) {
      res.status(404);
      throw new Error(`Product not found: ${item.product}`);
    }

    if (!product.inStock || product.stock < item.quantity) {
      res.status(400);
      throw new Error(`Product "${product.name}" is out of stock or insufficient quantity`);
    }
  }

  // Calculate totals
  const totals = Order.calculateTotals(orderItems, shippingPrice);

  // Create order
  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    paymentMethod,
    customerNote,
    ...totals,
  });

  // Track purchase activity for each product
  for (const item of orderItems) {
    await trackUserActivity(req.user._id, {
      type: 'purchase',
      product: item.product,
    });
  }
    
  logger.info(`Order created: ${order._id} by user ${req.user.email}`);

  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    data: order,
  });
});

/**
 * @desc    Get order by ID
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email')
    .populate('orderItems.product', 'name price images');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Check if user owns the order or is admin
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }

  res.json({
    success: true,
    data: order,
  });
});

/**
 * @desc    Get user orders
 * @route   GET /api/orders/my/orders
 * @access  Private
 */
const getUserOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .populate('orderItems.product', 'name images');

  const total = await Order.countDocuments({ user: req.user._id });

  res.json({
    success: true,
    data: {
      orders,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalOrders: total,
        limit,
      },
    },
  });
});

/**
 * @desc    Initiate payment
 * @route   POST /api/orders/:id/payment
 * @access  Private
 */
const initiatePayment = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'email');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Check if user owns the order
  if (order.user._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to pay for this order');
  }

  // Check if order is already paid
  if (order.paymentInfo.status === 'completed') {
    res.status(400);
    throw new Error('Order is already paid');
  }

  let paymentData;

  // Create payment based on method
  if (order.paymentMethod === 'stripe') {
    paymentData = await createStripePayment({
      totalPrice: order.totalPrice,
      orderId: order._id,
      customerEmail: order.user.email,
    });
  } else if (order.paymentMethod === 'razorpay') {
    paymentData = await createRazorpayPayment({
      totalPrice: order.totalPrice,
      orderId: order._id,
    });
  } else if (order.paymentMethod === 'cod') {
    // Cash on Delivery - no payment initiation needed
    paymentData = {
      message: 'Cash on Delivery - Pay when you receive the order',
    };
  } else {
    res.status(400);
    throw new Error('Invalid payment method');
  }

  res.json({
    success: true,
    message: 'Payment initiated',
    data: {
      orderId: order._id,
      paymentMethod: order.paymentMethod,
      amount: order.totalPrice,
      ...paymentData,
    },
  });
});

/**
 * @desc    Verify payment and update order
 * @route   POST /api/orders/:id/verify-payment
 * @access  Private
 */
const verifyPayment = asyncHandler(async (req, res) => {
  const orderId = req.params.id;
  const paymentData = req.body;

  // Process payment
  const order = await processPayment(orderId, paymentData);

  logger.info(`Payment verified for order: ${orderId}`);

  res.json({
    success: true,
    message: 'Payment verified successfully',
    data: order,
  });
});

/**
 * @desc    Cancel order
 * @route   PUT /api/orders/:id/cancel
 * @access  Private
 */
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Check authorization
  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to cancel this order');
  }

  // Check if order can be cancelled
  if (order.orderStatus === 'delivered' || order.orderStatus === 'cancelled') {
    res.status(400);
    throw new Error(`Cannot cancel order with status: ${order.orderStatus}`);
  }

  // Update order
  order.orderStatus = 'cancelled';
  order.cancellation = {
    reason: req.body.reason || 'User cancelled',
    cancelledBy: req.user.role,
    cancelledAt: new Date(),
  };

  await order.save();

  // Restore product stock
  for (const item of order.orderItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity, soldCount: -item.quantity },
    });
  }

  logger.info(`Order cancelled: ${order._id}`);

  res.json({
    success: true,
    message: 'Order cancelled successfully',
    data: order,
  });
});

/**
 * @desc    Update order status (Admin)
 * @route   PUT /api/orders/:id/status
 * @access  Private/Admin
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, trackingNumber, carrier } = req.body;

  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Update status
  order.orderStatus = status || order.orderStatus;

  // Update delivery info if status is shipped
  if (status === 'shipped') {
    order.deliveryInfo.trackingNumber = trackingNumber;
    order.deliveryInfo.carrier = carrier;
    
    if (req.body.estimatedDelivery) {
      order.deliveryInfo.estimatedDelivery = req.body.estimatedDelivery;
    }
  }

  // Update delivered date if status is delivered
  if (status === 'delivered') {
    order.deliveryInfo.deliveredAt = new Date();
  }

  await order.save();

  logger.info(`Order status updated: ${order._id} - ${status}`);

  res.json({
    success: true,
    message: 'Order status updated successfully',
    data: order,
  });
});

/**
 * @desc    Get all orders (Admin)
 * @route   GET /api/orders
 * @access  Private/Admin
 */
const getAllOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  // Build query
  const query = {};
  
  if (req.query.status) {
    query.orderStatus = req.query.status;
  }
  
  if (req.query.paymentStatus) {
    query['paymentInfo.status'] = req.query.paymentStatus;
  }

  const orders = await Order.find(query)
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .populate('user', 'name email')
    .populate('orderItems.product', 'name price');

  const total = await Order.countDocuments(query);

  res.json({
    success: true,
    data: {
      orders,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalOrders: total,
        limit,
      },
    },
  });
});

module.exports = {
  createOrder,
  getOrderById,
  getUserOrders,
  initiatePayment,
  verifyPayment,
  cancelOrder,
  updateOrderStatus,
  getAllOrders,
};
