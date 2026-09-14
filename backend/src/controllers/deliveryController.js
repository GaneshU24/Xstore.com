const User = require('../models/User');
const Order = require('../models/Order');

function userId(req) {
  return req.user?.userId || req.user?.id || req.user?._id;
}

async function setAvailability(req, res) {
  try {
    const user = await User.findOneAndUpdate(
      { _id: userId(req), role: 'delivery_partner' },
      { $set: { 'deliveryPartner.isOnline': Boolean(req.body?.isOnline) } },
      { new: true, select: 'name deliveryPartner' }
    );
    if (!user) return res.status(404).json({ success: false, message: 'Delivery partner not found' });
    return res.json({ success: true, partner: user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function nearbyOrders(req, res) {
  try {
    const radiusKm = Math.max(1, Number(req.query.radiusKm || process.env.DELIVERY_MATCH_RADIUS_KM || 5));
    const orders = await Order.find({ status: 'READY_FOR_PICKUP' }).sort({ createdAt: 1 }).limit(50).populate('seller', 'name shopDetails');
    return res.json({ success: true, radiusKm, orders });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function acceptOrder(req, res) {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, status: 'READY_FOR_PICKUP', 'delivery.partner': { $exists: false } },
      {
        $set: { 'delivery.partner': userId(req), 'delivery.etaMinutes': 30, status: 'DELIVERY_PARTNER_ASSIGNED' },
        $push: { timeline: { status: 'DELIVERY_PARTNER_ASSIGNED', note: 'Delivery partner accepted order' } },
      },
      { new: true }
    );
    if (!order) return res.status(409).json({ success: false, message: 'Order is no longer available' });
    await User.updateOne({ _id: userId(req) }, { $inc: { 'deliveryPartner.activeDeliveryCount': 1 } });
    return res.json({ success: true, order });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = { setAvailability, nearbyOrders, acceptOrder };
