/**
 * Payment Gateway Configuration
 * Supports Stripe and Razorpay
 */

const Stripe = require('stripe');
const Razorpay = require('razorpay');
const logger = require('../utils/logger');

// Initialize Stripe
let stripeClient = null;
const initializeStripe = () => {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      logger.warn('Stripe secret key not found. Stripe payments will be disabled.');
      return null;
    }

    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16',
    });

    logger.info('✅ Stripe client initialized successfully');
    return stripeClient;
  } catch (error) {
    logger.error(`Stripe initialization failed: ${error.message}`);
    return null;
  }
};

// Initialize Razorpay
let razorpayClient = null;
const initializeRazorpay = () => {
  try {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      logger.warn('Razorpay credentials not found. Razorpay payments will be disabled.');
      return null;
    }

    razorpayClient = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    logger.info('✅ Razorpay client initialized successfully');
    return razorpayClient;
  } catch (error) {
    logger.error(`Razorpay initialization failed: ${error.message}`);
    return null;
  }
};

// Get Stripe client instance
const getStripeClient = () => {
  if (!stripeClient) {
    stripeClient = initializeStripe();
  }
  return stripeClient;
};

// Get Razorpay client instance
const getRazorpayClient = () => {
  if (!razorpayClient) {
    razorpayClient = initializeRazorpay();
  }
  return razorpayClient;
};

// Payment configuration object
const paymentConfig = {
  stripe: {
    currency: 'usd',
    successUrl: `${process.env.FRONTEND_URL}/payment/success`,
    cancelUrl: `${process.env.FRONTEND_URL}/payment/cancel`,
  },
  razorpay: {
    currency: 'INR',
  },
};

module.exports = {
  getStripeClient,
  getRazorpayClient,
  paymentConfig,
  initializeStripe,
  initializeRazorpay,
};
