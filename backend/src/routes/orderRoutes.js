const express = require('express');

const { protect, authorize } = require('../middlewares/authMiddleware');
const {
  createOrder,
  getMyOrders,
  getSellerOrders,
  updateOrderStatus,
} = require('../controllers/orderController');

const router = express.Router();

router.use(protect);
router.post('/', authorize('customer'), createOrder);
router.get('/mine', authorize('customer'), getMyOrders);
router.get('/seller', authorize('seller', 'admin'), getSellerOrders);
router.patch('/:id/status', authorize('customer', 'seller', 'delivery_partner', 'admin'), updateOrderStatus);

module.exports = router;
