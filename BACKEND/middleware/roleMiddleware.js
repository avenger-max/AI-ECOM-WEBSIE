/**
 * Role-Based Access Control Middleware
 * Restricts access based on user roles
 */

const asyncHandler = require('express-async-handler');

/**
 * Check if user has admin role
 */
const isAdmin = asyncHandler(async (req, res, next) => {
  if (!req.user) {
    res.status(401);
    throw new Error('Not authorized. Please login first.');
  }

  if (req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Access denied. Admin privileges required.');
  }

  next();
});

/**
 * Check if user has specific role(s)
 * @param {...string} roles - Allowed roles
 */
const hasRole = (...roles) => {
  return asyncHandler(async (req, res, next) => {
    if (!req.user) {
      res.status(401);
      throw new Error('Not authorized. Please login first.');
    }

    if (!roles.includes(req.user.role)) {
      res.status(403);
      throw new Error(
        `Access denied. Required role: ${roles.join(' or ')}`
      );
    }

    next();
  });
};

/**
 * Check if user owns the resource or is admin
 * Used for routes like updating user profile, viewing own orders, etc.
 */
const isOwnerOrAdmin = (resourceUserIdField = 'user') => {
  return asyncHandler(async (req, res, next) => {
    if (!req.user) {
      res.status(401);
      throw new Error('Not authorized. Please login first.');
    }

    // Admin can access any resource
    if (req.user.role === 'admin') {
      return next();
    }

    // Check if user owns the resource
    // Resource user ID can come from req.params, req.body, or req.resource
    let resourceUserId;

    if (req.params[resourceUserIdField]) {
      resourceUserId = req.params[resourceUserIdField];
    } else if (req.body[resourceUserIdField]) {
      resourceUserId = req.body[resourceUserIdField];
    } else if (req.resource && req.resource[resourceUserIdField]) {
      resourceUserId = req.resource[resourceUserIdField].toString();
    }

    if (!resourceUserId) {
      res.status(400);
      throw new Error('Resource user ID not found');
    }

    if (req.user._id.toString() !== resourceUserId.toString()) {
      res.status(403);
      throw new Error('Access denied. You can only access your own resources.');
    }

    next();
  });
};

/**
 * Check if user is the profile owner or admin
 * Specifically for user profile routes
 */
const isProfileOwnerOrAdmin = asyncHandler(async (req, res, next) => {
  if (!req.user) {
    res.status(401);
    throw new Error('Not authorized. Please login first.');
  }

  const requestedUserId = req.params.id || req.params.userId;

  // Admin can access any profile
  if (req.user.role === 'admin') {
    return next();
  }

  // Check if user is accessing their own profile
  if (req.user._id.toString() !== requestedUserId) {
    res.status(403);
    throw new Error('Access denied. You can only access your own profile.');
  }

  next();
});

module.exports = {
  isAdmin,
  hasRole,
  isOwnerOrAdmin,
  isProfileOwnerOrAdmin,
};
