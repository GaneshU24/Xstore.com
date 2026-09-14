const express = require('express');

const { protect } = require('../middlewares/authMiddleware');
const { updateDeliveryLocation } = require('../controllers/userController');

const router = express.Router();

router.put('/update-location', protect, updateDeliveryLocation);

module.exports = router;

