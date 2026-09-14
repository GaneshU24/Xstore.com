const express = require('express');
const { protect, authorize } = require('../middlewares/authMiddleware');
const { setAvailability, nearbyOrders, acceptOrder } = require('../controllers/deliveryController');

const router = express.Router();
router.use(protect, authorize('delivery_partner'));
router.patch('/availability', setAvailability);
router.get('/orders/nearby', nearbyOrders);
router.post('/orders/:id/accept', acceptOrder);
module.exports = router;
