const mongoose = require('mongoose');

const FollowedShopSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    shopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

// A user can follow a shop only once
FollowedShopSchema.index({ userId: 1, shopId: 1 }, { unique: true });

module.exports = mongoose.model('FollowedShop', FollowedShopSchema);

