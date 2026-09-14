const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    transactionId: { type: String, required: true, unique: true, index: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    deliveryPartner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    amount: { type: Number, required: true, min: 0 },
    type: { type: String, enum: ['PAYMENT_PENDING', 'PAYMENT_CONFIRMED', 'COD_PENDING', 'COD_COLLECTED', 'REFUND'], required: true },
    status: { type: String, enum: ['pending', 'confirmed', 'failed', 'refunded'], default: 'pending', index: true },
    reference: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
