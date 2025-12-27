/**
 * Order Routes
 */

const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrderById,
  getUserOrders,
  initiatePayment,
  verifyPayment,
  cancelOrder,
  updateOrderStatus,
  getAllOrders,
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');

// Protected routes - User
router.use(protect);

router.post('/', createOrder);
router.get('/my/orders', getUserOrders);
router.get('/:id', getOrderById);
router.post('/:id/payment', initiatePayment);
router.post('/:id/verify-payment', verifyPayment);
router.put('/:id/cancel', cancelOrder);

// Admin routes
router.get('/', isAdmin, getAllOrders);
router.put('/:id/status', isAdmin, updateOrderStatus);

module.exports = router;
