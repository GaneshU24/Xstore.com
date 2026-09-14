const express = require('express');
const { protect, authorize } = require('../middlewares/authMiddleware');
const { getOverview, listUsers, listProducts, listOrders } = require('../controllers/adminController');

const router = express.Router();
router.use(protect, authorize('admin'));
router.get('/overview', getOverview);
router.get('/users', listUsers);
router.get('/products', listProducts);
router.get('/orders', listOrders);
module.exports = router;
