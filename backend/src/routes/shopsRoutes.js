const express = require('express');

const { protect } = require('../middlewares/authMiddleware');
const { followShop, unfollowShop, getMyFollowedShops, getShopById } = require('../controllers/shopController');

const router = express.Router();

router.post('/follow/:shopId', protect, followShop);
router.delete('/unfollow/:shopId', protect, unfollowShop);
router.get('/my-list', protect, getMyFollowedShops);
router.get('/:shopId', getShopById);

module.exports = router;

