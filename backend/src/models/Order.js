const mongoose = require('mongoose');

const { Schema } = mongoose;

const orderItemSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    qty: {
      type: Number,
      required: true,
      min: 1,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    lineTotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const timelineEventSchema = new Schema(
  {
    status: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    at: {
      type: Date,
      required: true,
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
    },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    seller: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    shop: {
      name: { type: String, trim: true },
      address: { type: String, trim: true },
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: function (arr) {
          return Array.isArray(arr) && arr.length > 0;
        },
        message: 'items must contain at least one item',
      },
    },

    financials: {
      subtotal: { type: Number, required: true, min: 0 },
      discount: { type: Number, required: true, min: 0, default: 0 },
      deliveryFee: { type: Number, required: true, min: 0, default: 0 },
      packagingFee: { type: Number, required: true, min: 0, default: 0 },
      platformFee: { type: Number, required: true, min: 0, default: 0 },
      tax: { type: Number, required: true, min: 0, default: 0 },
      surge: { type: Number, required: true, min: 0, default: 0 },
      tip: { type: Number, required: true, min: 0, default: 0 },
      donation: { type: Number, required: true, min: 0, default: 0 },
      total: { type: Number, required: true, min: 0 },
    },

    address: {
      label: { type: String, trim: true, maxlength: 40 },
      line1: { type: String, required: true, trim: true, maxlength: 300 },
      city: { type: String, trim: true, maxlength: 100 },
      pincode: { type: String, required: true, trim: true, maxlength: 12 },
      coordinates: { type: [Number] },
    },

    payment: {
      method: { type: String, enum: ['cod', 'online'], required: true },
      status: { type: String, enum: ['pending', 'confirmed', 'failed', 'refunded'], default: 'pending' },
      reference: { type: String, trim: true },
    },

    delivery: {
      partner: { type: Schema.Types.ObjectId, ref: 'User' },
      etaMinutes: { type: Number, min: 0 },
      pickedUpAt: Date,
      deliveredAt: Date,
    },

    idempotencyKey: { type: String, required: true, unique: true, index: true },

    status: {
      type: String,
      required: true,
      enum: [
        'ORDER_PLACED',
        'PAYMENT_CONFIRMED',
        'SELLER_ACCEPTED',
        'PREPARING',
        'READY_FOR_PICKUP',
        'DELIVERY_PARTNER_ASSIGNED',
        'PICKED_UP',
        'OUT_FOR_DELIVERY',
        'DELIVERED',
        'CANCELLED',
        'FAILED',
        'RETURN_REQUESTED',
        'RETURNED',
        'REFUNDED',
      ],
      index: true,
      default: 'ORDER_PLACED',
    },

    timeline: {
      type: [timelineEventSchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);

