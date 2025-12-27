/**
 * Authentication Middleware
 * Verifies JWT tokens and attaches user to request
 */

const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');

/**
 * Protect routes - verify JWT token
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check if token exists in Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from token (exclude password)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        res.status(401);
        throw new Error('User not found. Token invalid.');
      }

      if (!req.user.isActive) {
        res.status(401);
        throw new Error('User account is inactive.');
      }

      // Update last login
      req.user.lastLogin = new Date();
      await req.user.save({ validateBeforeSave: false });

      next();
    } catch (error) {
      console.error('Token verification failed:', error.message);
      res.status(401);
      
      if (error.name === 'TokenExpiredError') {
        throw new Error('Token expired. Please login again.');
      } else if (error.name === 'JsonWebTokenError') {
        throw new Error('Invalid token. Please login again.');
      } else {
        throw new Error('Not authorized. Token verification failed.');
      }
    }
  } else {
    res.status(401);
    throw new Error('Not authorized. No token provided.');
  }
});

/**
 * Optional authentication - doesn't fail if no token
 * Useful for routes that work with or without authentication
 */
const optionalAuth = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    } catch (error) {
      // Continue without user if token is invalid
      req.user = null;
    }
  }

  next();
});

module.exports = { protect, optionalAuth };
