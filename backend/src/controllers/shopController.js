const FollowedShop = require('../models/FollowedShop');
const User = require('../models/User');
const Product = require('../models/Product');

async function getCurrentUserId(req) {
  return req.user?.userId || req.user?.id || req.user?._id;
}

// POST /api/shops/follow/:shopId
async function followShop(req, res) {
  try {
    const userId = await getCurrentUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { shopId } = req.params;
    if (!shopId) {
      return res.status(400).json({ success: false, message: 'shopId is required' });
    }

    // Optional: ensure shop exists
    const shopUser = await User.findById(shopId);
    if (!shopUser) {
      return res.status(404).json({ success: false, message: 'Shop not found' });
    }

    const doc = await FollowedShop.create({ userId, shopId });

    return res.status(201).json({ success: true, followed: doc });
  } catch (err) {
    // Handle duplicate key error (already following)
    if (err?.code === 11000) {
      return res.status(200).json({ success: true, message: 'Already following' });
    }
    return res.status(500).json({ success: false, message: err?.message || 'Failed to follow shop' });
  }
}

// DELETE /api/shops/unfollow/:shopId
async function unfollowShop(req, res) {
  try {
    const userId = await getCurrentUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { shopId } = req.params;
    if (!shopId) {
      return res.status(400).json({ success: false, message: 'shopId is required' });
    }

    const deleted = await FollowedShop.findOneAndDelete({ userId, shopId });

    return res.status(200).json({ success: true, deleted: Boolean(deleted) });
  } catch (err) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to unfollow shop' });
  }
}

// GET /api/shops/my-list
async function getMyFollowedShops(req, res) {
  try {
    const userId = await getCurrentUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const followed = await FollowedShop.find({ userId })
      .populate('shopId', 'name email role shopDetails kycDocuments isApproved')
      .lean();

    const shops = followed.map((f) => f.shopId).filter(Boolean);

    return res.status(200).json({ success: true, shops });
  } catch (err) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to fetch followed shops' });
  }
}

async function getShopById(req, res) {
  try {
    const shop = await User.findOne({ _id: req.params.shopId, role: 'seller' })
      .select('name shopDetails isApproved createdAt')
      .lean();
    if (!shop) return res.status(404).json({ success: false, message: 'Shop not found' });

    const products = Product.db?.readyState === 1
      ? await Product.find({ seller: shop._id, isActive: true, status: { $ne: 'disabled' } }).sort({ createdAt: -1 }).limit(100).lean()
      : [];

    return res.json({ success: true, shop, products });
  } catch (err) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to fetch shop' });
  }
}

module.exports = {
  followShop,
  unfollowShop,
  getMyFollowedShops,
  getShopById,
};

