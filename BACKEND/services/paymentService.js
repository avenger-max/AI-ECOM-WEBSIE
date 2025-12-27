/**
 * Payment Service
 * Handles payment processing with Stripe and Razorpay
 */

const { getStripeClient, getRazorpayClient, paymentConfig } = require('../config/payment');
const Order = require('../models/Order');
const logger = require('../utils/logger');
const crypto = require('crypto');

/**
 * Create Stripe payment intent
 * @param {object} orderData - Order data
 * @returns {object} Payment intent
 */
const createStripePayment = async (orderData) => {
  try {
    const stripe = getStripeClient();
    
    if (!stripe) {
      throw new Error('Stripe is not configured');
    }

    const { totalPrice, orderId, customerEmail } = orderData;

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(totalPrice * 100), // Convert to cents
      currency: paymentConfig.stripe.currency,
      metadata: {
        orderId: orderId.toString(),
      },
      receipt_email: customerEmail,
      description: `Order #${orderId}`,
    });

    return {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    };
  } catch (error) {
    logger.error(`Stripe payment creation failed: ${error.message}`);
    throw new Error(`Payment creation failed: ${error.message}`);
  }
};

/**
 * Create Razorpay order
 * @param {object} orderData - Order data
 * @returns {object} Razorpay order
 */
const createRazorpayPayment = async (orderData) => {
  try {
    const razorpay = getRazorpayClient();
    
    if (!razorpay) {
      throw new Error('Razorpay is not configured');
    }

    const { totalPrice, orderId } = orderData;

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(totalPrice * 100), // Convert to paise
      currency: paymentConfig.razorpay.currency,
      receipt: orderId.toString(),
      notes: {
        orderId: orderId.toString(),
      },
    });

    return {
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    };
  } catch (error) {
    logger.error(`Razorpay order creation failed: ${error.message}`);
    throw new Error(`Payment creation failed: ${error.message}`);
  }
};

/**
 * Verify Stripe payment
 * @param {string} paymentIntentId - Stripe payment intent ID
 * @returns {boolean} Verification result
 */
const verifyStripePayment = async (paymentIntentId) => {
  try {
    const stripe = getStripeClient();
    
    if (!stripe) {
      throw new Error('Stripe is not configured');
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    return paymentIntent.status === 'succeeded';
  } catch (error) {
    logger.error(`Stripe payment verification failed: ${error.message}`);
    return false;
  }
};

/**
 * Verify Razorpay payment
 * @param {object} paymentData - Payment verification data
 * @returns {boolean} Verification result
 */
const verifyRazorpayPayment = (paymentData) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = paymentData;

    // Generate signature
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    return generatedSignature === razorpay_signature;
  } catch (error) {
    logger.error(`Razorpay payment verification failed: ${error.message}`);
    return false;
  }
};

/**
 * Process payment and update order
 * @param {string} orderId - Order ID
 * @param {object} paymentData - Payment data
 * @returns {object} Updated order
 */
const processPayment = async (orderId, paymentData) => {
  try {
    const order = await Order.findById(orderId);

    if (!order) {
      throw new Error('Order not found');
    }

    if (order.paymentInfo.status === 'completed') {
      throw new Error('Payment already processed');
    }

    let isPaymentValid = false;

    // Verify payment based on method
    if (order.paymentMethod === 'stripe') {
      isPaymentValid = await verifyStripePayment(paymentData.paymentIntentId);
      order.paymentInfo.id = paymentData.paymentIntentId;
    } else if (order.paymentMethod === 'razorpay') {
      isPaymentValid = verifyRazorpayPayment(paymentData);
      order.paymentInfo.id = paymentData.razorpay_payment_id;
    } else if (order.paymentMethod === 'cod') {
      // Cash on Delivery - no verification needed
      isPaymentValid = true;
      order.paymentInfo.id = `COD-${orderId}`;
    }

    if (!isPaymentValid) {
      order.paymentInfo.status = 'failed';
      await order.save();
      throw new Error('Payment verification failed');
    }

    // Update order payment status
    order.paymentInfo.status = 'completed';
    order.paymentInfo.paidAt = new Date();
    order.orderStatus = 'processing';

    await order.save();

    // Update product stock
    await updateProductStock(order.orderItems);

    return order;
  } catch (error) {
    logger.error(`Payment processing failed: ${error.message}`);
    throw error;
  }
};

/**
 * Update product stock after successful payment
 * @param {Array} orderItems - Order items
 */
const updateProductStock = async (orderItems) => {
  try {
    const Product = require('../models/Product');

    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      
      if (product) {
        product.stock -= item.quantity;
        product.soldCount += item.quantity;
        product.inStock = product.stock > 0;
        await product.save();
      }
    }
  } catch (error) {
    logger.error(`Stock update failed: ${error.message}`);
  }
};

/**
 * Process refund
 * @param {string} orderId - Order ID
 * @returns {object} Refund result
 */
const processRefund = async (orderId) => {
  try {
    const order = await Order.findById(orderId);

    if (!order) {
      throw new Error('Order not found');
    }

    if (order.paymentInfo.status !== 'completed') {
      throw new Error('Cannot refund unpaid order');
    }

    if (order.paymentMethod === 'stripe') {
      const stripe = getStripeClient();
      await stripe.refunds.create({
        payment_intent: order.paymentInfo.id,
      });
    } else if (order.paymentMethod === 'razorpay') {
      const razorpay = getRazorpayClient();
      await razorpay.payments.refund(order.paymentInfo.id, {
        amount: Math.round(order.totalPrice * 100),
      });
    }

    // Update order status
    order.paymentInfo.status = 'refunded';
    order.orderStatus = 'cancelled';
    await order.save();

    return { success: true, message: 'Refund processed successfully' };
  } catch (error) {
    logger.error(`Refund processing failed: ${error.message}`);
    throw error;
  }
};

module.exports = {
  createStripePayment,
  createRazorpayPayment,
  verifyStripePayment,
  verifyRazorpayPayment,
  processPayment,
  processRefund,
};
