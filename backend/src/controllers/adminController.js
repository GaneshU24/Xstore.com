const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

async function getOverview(req, res) {
  try {
    const [users, sellers, deliveryPartners, products, orders] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'seller' }),
      User.countDocuments({ role: 'delivery_partner' }),
      Product.countDocuments(),
      Order.countDocuments(),
    ]);
    return res.json({ success: true, counts: { users, sellers, deliveryPartners, products, orders } });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function listUsers(req, res) {
  const users = await User.find().select('-passwordHash').sort({ createdAt: -1 }).limit(200);
  return res.json({ success: true, users });
}

async function listProducts(req, res) {
  const products = await Product.find().populate('seller', 'name email').sort({ createdAt: -1 }).limit(200);
  return res.json({ success: true, products });
}

async function listOrders(req, res) {
  const orders = await Order.find().sort({ createdAt: -1 }).limit(200).populate('customer seller', 'name email');
  return res.json({ success: true, orders });
}

module.exports = { getOverview, listUsers, listProducts, listOrders };
