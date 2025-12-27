/**
 * Product Controller
 * Handles product CRUD operations, search, and filtering
 */

const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const { trackUserActivity } = require('../services/recommendationService');
const logger = require('../utils/logger');

/**
 * @desc    Get all products with search, filter, and pagination
 * @route   GET /api/products
 * @access  Public
 */
const getProducts = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;
  const skip = (page - 1) * limit;

  // Build query object
  const query = { isActive: true };

  // Search by name or description
  if (req.query.search) {
    query.$text = { $search: req.query.search };
  }

  // Filter by category
  if (req.query.category) {
    query.category = req.query.category;
  }

  // Filter by subcategory
  if (req.query.subcategory) {
    query.subcategory = req.query.subcategory;
  }

  // Filter by brand
  if (req.query.brand) {
    query.brand = req.query.brand;
  }

  // Filter by price range
  if (req.query.minPrice || req.query.maxPrice) {
    query.price = {};
    if (req.query.minPrice) query.price.$gte = parseFloat(req.query.minPrice);
    if (req.query.maxPrice) query.price.$lte = parseFloat(req.query.maxPrice);
  }

  // Filter by rating
  if (req.query.minRating) {
    query['ratings.average'] = { $gte: parseFloat(req.query.minRating) };
  }

  // Filter by in stock
  if (req.query.inStock === 'true') {
    query.inStock = true;
  }

  // Build sort object
  let sort = {};
  if (req.query.sortBy) {
    switch (req.query.sortBy) {
      case 'price_asc':
        sort.price = 1;
        break;
      case 'price_desc':
        sort.price = -1;
        break;
      case 'rating':
        sort['ratings.average'] = -1;
        break;
      case 'newest':
        sort.createdAt = -1;
        break;
      case 'popular':
        sort.soldCount = -1;
        break;
      default:
        sort.createdAt = -1;
    }
  } else {
    sort.createdAt = -1;
  }

  // Execute query
  const products = await Product.find(query)
    .sort(sort)
    .limit(limit)
    .skip(skip)
    .select('-__v');

  const total = await Product.countDocuments(query);

  res.json({
    success: true,
    products,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalProducts: total,
      limit,
    },
  });
});

/**
 * @desc    Get single product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate({
    path: 'reviews',
    populate: { path: 'user', select: 'name avatar' },
    options: { sort: { createdAt: -1 }, limit: 10 },
  });

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Increment views
  product.views += 1;
  await product.save();

  // Track user activity if authenticated
  if (req.user) {
    await trackUserActivity(req.user._id, {
      type: 'view',
      product: product._id,
      category: product.category,
    });
  }

  res.json({
    success: true,
    product,
  });
});

/**
 * @desc    Get product by slug
 * @route   GET /api/products/slug/:slug
 * @access  Public
 */
const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug }).populate({
    path: 'reviews',
    populate: { path: 'user', select: 'name avatar' },
    options: { sort: { createdAt: -1 }, limit: 10 },
  });

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Increment views
  product.views += 1;
  await product.save();

  // Track user activity if authenticated
  if (req.user) {
    await trackUserActivity(req.user._id, {
      type: 'view',
      product: product._id,
      category: product.category,
    });
  }

  res.json({
    success: true,
    product,
  });
});

/**
 * @desc    Get featured products
 * @route   GET /api/products/featured
 * @access  Public
 */
const getFeaturedProducts = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 8;

  const products = await Product.find({
    isActive: true,
    isFeatured: true,
    inStock: true,
  })
    .sort({ 'ratings.average': -1 })
    .limit(limit)
    .select('-__v');

  res.json({
    success: true,
    products,
  });
});

/**
 * @desc    Get related products
 * @route   GET /api/products/:id/related
 * @access  Public
 */
const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const limit = parseInt(req.query.limit) || 6;

  // Find products in same category, excluding current product
  const relatedProducts = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    isActive: true,
    inStock: true,
  })
    .sort({ 'ratings.average': -1 })
    .limit(limit)
    .select('name price images category ratings discount');

  res.json({
    success: true,
    products: relatedProducts,
  });
});

/**
 * @desc    Create new product (Admin)
 * @route   POST /api/products
 * @access  Private/Admin
 */
const createProduct = asyncHandler(async (req, res) => {
  const productData = {
    name: req.body.name,
    description: req.body.description,
    price: req.body.price,
    originalPrice: req.body.originalPrice,
    discount: req.body.discount,
    category: req.body.category,
    subcategory: req.body.subcategory,
    brand: req.body.brand,
    images: req.body.images,
    stock: req.body.stock,
    features: req.body.features,
    specifications: req.body.specifications,
    tags: req.body.tags,
    isFeatured: req.body.isFeatured,
    seller: req.user._id,
  };

  const product = await Product.create(productData);

  logger.info(`Product created: ${product.name} by ${req.user.email}`);

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    product,
  });
});

/**
 * @desc    Update product (Admin)
 * @route   PUT /api/products/:id
 * @access  Private/Admin
 */
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Update fields
  const updatedProduct = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true,
    }
  );

  logger.info(`Product updated: ${updatedProduct.name} by ${req.user.email}`);

  res.json({
    success: true,
    message: 'Product updated successfully',
    data: updatedProduct,
  });
});

/**
 * @desc    Delete product (Admin)
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 */
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Soft delete - set as inactive
  product.isActive = false;
  await product.save();

  logger.info(`Product deleted: ${product.name} by ${req.user.email}`);

  res.json({
    success: true,
    message: 'Product deleted successfully',
  });
});

/**
 * @desc    Get all categories
 * @route   GET /api/products/categories/all
 * @access  Public
 */
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Product.distinct('category', { isActive: true });

  res.json({
    success: true,
    categories,
  });
});

/**
 * @desc    Get all brands
 * @route   GET /api/products/brands/all
 * @access  Public
 */
const getBrands = asyncHandler(async (req, res) => {
  const brands = await Product.distinct('brand', { isActive: true, brand: { $ne: null } });

  res.json({
    success: true,
    brands,
  });
});

module.exports = {
  getProducts,
  getProductById,
  getProductBySlug,
  getFeaturedProducts,
  getRelatedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  getBrands,
};
