const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

const statusTransitions = {
  ORDER_PLACED: ['PAYMENT_CONFIRMED', 'SELLER_ACCEPTED', 'CANCELLED', 'FAILED'],
  PAYMENT_CONFIRMED: ['SELLER_ACCEPTED', 'CANCELLED', 'FAILED'],
  SELLER_ACCEPTED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY_FOR_PICKUP', 'CANCELLED'],
  READY_FOR_PICKUP: ['DELIVERY_PARTNER_ASSIGNED'],
  DELIVERY_PARTNER_ASSIGNED: ['PICKED_UP'],
  PICKED_UP: ['OUT_FOR_DELIVERY'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: ['RETURN_REQUESTED'],
  RETURN_REQUESTED: ['RETURNED', 'CANCELLED'],
  RETURNED: ['REFUNDED'],
  FAILED: [],
  CANCELLED: [],
  REFUNDED: [],
};

function userId(req) {
  return req.user?.userId || req.user?.id || req.user?._id;
}

function normalizeAddress(address) {
  if (!address?.line1 || !address?.pincode) {
    throw new Error('address.line1 and address.pincode are required');
  }
  return {
    label: address.label || 'Delivery address',
    line1: String(address.line1).trim(),
    city: String(address.city || '').trim(),
    pincode: String(address.pincode).trim(),
    coordinates: Array.isArray(address.coordinates) ? address.coordinates : undefined,
  };
}

async function createOrder(req, res) {
  const { items, address, paymentMethod = 'cod', idempotencyKey } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'At least one cart item is required' });
  }
  if (!['cod', 'online'].includes(paymentMethod)) {
    return res.status(400).json({ success: false, message: 'Unsupported payment method' });
  }
  if (!idempotencyKey || typeof idempotencyKey !== 'string') {
    return res.status(400).json({ success: false, message: 'idempotencyKey is required' });
  }

  try {
    const customer = await User.findById(userId(req)).select('role');
    if (!customer || customer.role !== 'customer') {
      return res.status(403).json({ success: false, message: 'Only customers can place orders' });
    }

    const existing = await Order.findOne({ customer: customer._id, idempotencyKey });
    if (existing) return res.status(200).json({ success: true, duplicate: true, orders: [existing] });

    const deliveryAddress = normalizeAddress(address);
    const productIds = items.map((item) => item?.productId || item?.id).filter(Boolean);
    const products = await Product.find({
      _id: { $in: productIds },
      isActive: true,
      status: 'published',
    }).populate('seller', 'name shopDetails role isApproved');

    if (products.length !== productIds.length) {
      return res.status(409).json({ success: false, message: 'One or more products are unavailable' });
    }

    const productMap = new Map(products.map((product) => [String(product._id), product]));
    const sellerIds = new Set(products.map((product) => String(product.seller?._id || product.seller)));
    if (sellerIds.size !== 1) {
      return res.status(400).json({ success: false, message: 'Checkout items from one seller at a time' });
    }

    const orderItems = [];
    let subtotal = 0;
    let discount = 0;
    const decremented = [];

    try {
      for (const requested of items) {
        const product = productMap.get(String(requested.productId || requested.id));
        const qty = Number(requested.quantity);
        if (!Number.isInteger(qty) || qty < 1) throw new Error('Each quantity must be a positive integer');

        const unitPrice = Number(product.price ?? product.discountPrice);
        const unitMrp = Number(product.mrp ?? product.price ?? unitPrice);
        const updated = await Product.findOneAndUpdate(
          { _id: product._id, isActive: true, status: 'published', stock: { $gte: qty } },
          { $inc: { stock: -qty } },
          { new: true }
        );
        if (!updated) throw new Error(`${product.name} does not have enough stock`);

        decremented.push({ id: product._id, qty });
        const lineTotal = unitPrice * qty;
        subtotal += lineTotal;
        discount += Math.max(0, unitMrp - unitPrice) * qty;
        orderItems.push({
          product: product._id,
          title: product.name,
          qty,
          unitPrice,
          lineTotal,
        });
      }

      const deliveryFee = Number(process.env.DELIVERY_FEE || 0);
      const packagingFee = Number(process.env.PACKAGING_FEE || 0);
      const platformFee = Number(process.env.PLATFORM_FEE || 0);
      const tax = 0;
      const total = Math.max(0, subtotal + deliveryFee + packagingFee + platformFee + tax);
      const seller = products[0].seller;
      const status = 'ORDER_PLACED';
      const paymentStatus = paymentMethod === 'cod' ? 'pending' : 'pending';

      const order = await Order.create({
        customer: customer._id,
        seller: seller?._id || seller,
        shop: seller?.shopDetails ? {
          name: seller.shopDetails.shopName,
          address: seller.shopDetails.address,
        } : products[0].shop,
        items: orderItems,
        financials: {
          subtotal,
          discount,
          deliveryFee,
          packagingFee,
          platformFee,
          tax,
          surge: 0,
          tip: 0,
          donation: 0,
          total,
        },
        address: deliveryAddress,
        payment: { method: paymentMethod, status: paymentStatus },
        idempotencyKey,
        status,
        timeline: [{ status, note: 'Order created by customer' }],
      });

      await Transaction.create({
        transactionId: `TXN-${order._id}-${Date.now()}`,
        order: order._id,
        customer: customer._id,
        seller: seller?._id || seller,
        amount: total,
        type: paymentMethod === 'cod' ? 'COD_PENDING' : 'PAYMENT_PENDING',
        status: 'pending',
      });

      return res.status(201).json({ success: true, orders: [order] });
    } catch (error) {
      if (decremented.length) {
        await Promise.all(decremented.map((entry) => Product.updateOne({ _id: entry.id }, { $inc: { stock: entry.qty } })));
      }
      throw error;
    }
  } catch (error) {
    const code = error?.code === 11000 ? 200 : 400;
    return res.status(code).json({ success: code === 200, message: error.message });
  }
}

async function getMyOrders(req, res) {
  try {
    const orders = await Order.find({ customer: userId(req) }).sort({ createdAt: -1 }).populate('seller', 'name shopDetails');
    return res.json({ success: true, orders });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function getSellerOrders(req, res) {
  try {
    const orders = await Order.find({ seller: userId(req) }).sort({ createdAt: -1 }).populate('customer', 'name email');
    return res.json({ success: true, orders });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function updateOrderStatus(req, res) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    const nextStatus = req.body?.status;
    if (!statusTransitions[order.status]?.includes(nextStatus)) {
      return res.status(400).json({ success: false, message: `Invalid transition from ${order.status} to ${nextStatus}` });
    }

    const isSeller = String(order.seller) === String(userId(req));
    const isCustomer = String(order.customer) === String(userId(req));
    const isDeliveryPartner = String(order.delivery?.partner || '') === String(userId(req));
    if (req.user.role === 'seller' && !isSeller) return res.status(403).json({ success: false, message: 'Forbidden' });
    if (req.user.role === 'delivery_partner' && !isDeliveryPartner) return res.status(403).json({ success: false, message: 'Forbidden' });
    if (req.user.role === 'delivery_partner' && !['PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(nextStatus)) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    if (req.user.role === 'customer' && (!isCustomer || !['CANCELLED', 'RETURN_REQUESTED'].includes(nextStatus))) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    order.status = nextStatus;
    order.timeline.push({ status: nextStatus, note: req.body?.note || '' });
    if (nextStatus === 'PAYMENT_CONFIRMED') order.payment.status = 'confirmed';
    if (nextStatus === 'REFUNDED') order.payment.status = 'refunded';
    if (nextStatus === 'FAILED') order.payment.status = 'failed';
    if (nextStatus === 'DELIVERED') order.delivery.deliveredAt = new Date();
    await order.save();
    return res.json({ success: true, order });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
}

module.exports = { createOrder, getMyOrders, getSellerOrders, updateOrderStatus };
