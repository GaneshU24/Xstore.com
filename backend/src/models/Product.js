const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    brand: { type: String, default: 'Generic' },
    category: { type: String, required: true },
    subCategory: { type: String },
    subCategorySlug: { type: String, trim: true, index: true },

    // Pricing & Discounts
    price: { type: Number, required: true }, // Original Price / MRP
    discountPrice: { type: Number, required: true }, // Selling Price
    discountPercentage: { type: Number, default: 0 },
    mrp: { type: Number, min: 0 },

    // Stock & Unit Details
    unit: { type: String, default: '1 pc' }, // e.g., '500g', '1 Pack', '1 Ltr'
    stock: { type: Number, required: true, default: 0 },

    // Media & Visuals
    images: [{ type: String, required: true }], // Image URLs
    image: { type: String, trim: true },

    // Ratings & Reviews
    rating: { type: Number, default: 4.5 },
    numReviews: { type: Number, default: 0 },

    // Hyperlocal & Delivery Engine Data
    shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop' },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false, index: true },
    shop: {
      name: { type: String, trim: true },
      address: { type: String, trim: true },
    },
    sellerLocation: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [Longitude, Latitude]
    },
    pincode: { type: String, required: true },
    deliveryMinutes: { type: Number, default: 15 }, // Blinkit-style delivery time estimation
    deliveryAvailable: { type: Boolean, default: true },
    returnPolicy: { type: String, trim: true, default: 'Returns accepted within 7 days' },
    isQuickCommerce: { type: Boolean, default: true },

    // Tracking & Inventory Engine
    sku: { type: String, unique: true },
    status: { type: String, enum: ['draft', 'published', 'disabled'], default: 'published', index: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Spatial Indexing for Fast Nearby Product/Shop Search Algorithm (Uber/Blinkit Logic)
productSchema.index({ sellerLocation: '2dsphere' });
productSchema.index({ name: 'text', description: 'text', brand: 'text', category: 'text', subCategory: 'text' });

module.exports = mongoose.model('Product', productSchema);