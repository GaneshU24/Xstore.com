/* Xstore Project - Developed by I'M CODEX | Founder: Ganesh */

const express = require('express');

const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const productRoutes = require('./productRoutes');
const orderRoutes = require('./orderRoutes');
const deliveryRoutes = require('./deliveryRoutes');
const adminRoutes = require('./adminRoutes');
const supportRoutes = require('./supportRoutes');
const jobRoutes = require('./jobRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/user', userRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.use('/delivery', deliveryRoutes);
router.use('/admin', adminRoutes);
router.use('/support', supportRoutes);
router.use('/jobs', jobRoutes);

const shopsRoutes = require('./shopsRoutes');
router.use('/shops', shopsRoutes);

module.exports = router;









