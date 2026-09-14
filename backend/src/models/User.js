const mongoose = require('mongoose');

const { Schema } = mongoose;

const shopLocationSchema = new Schema(
  {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
      required: true,
    },
    // [lng, lat]
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: function (arr) {
          return Array.isArray(arr) && arr.length === 2 &&
            typeof arr[0] === 'number' &&
            typeof arr[1] === 'number';
        },
        message: 'coordinates must be [lng, lat] with two numeric values',
      },
    },
  },
  { _id: false }
);

const kycDocumentSchema = new Schema(
  {
    documentType: {
      type: String,
      enum: ['GSTIN', 'Shop_License', 'Identity_Proof'],
      required: true,
    },
    documentNumber: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 64,
    },
    status: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
      required: true,
    },
  },
  { _id: false }
);

const userSchema = new Schema(
  {
    role: {
      type: String,
      enum: ['customer', 'seller', 'delivery_partner', 'admin'],
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: {
      type: String,
      required: false,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      minlength: 20,
    },

    // Seller-only details
    shopDetails: {
      shopName: {
        type: String,
        trim: true,
        maxlength: 160,
      },
      address: {
        type: String,
        trim: true,
        maxlength: 300,
      },
      location: {
        type: shopLocationSchema,
      },
    },

    kycDocuments: {
      type: [kycDocumentSchema],
      default: [],
    },

    isApproved: {
      type: Boolean,
      default: false,
      index: true,
    },

    // Buyer delivery location for near-by matching
    deliveryLocation: {
      pincode: {
        type: String,
        default: '',
        index: true,
      },
      city: {
        type: String,
        default: '',
      },
      formattedAddress: {
        type: String,
        default: '',
      },
      coordinates: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point',
          required: true,
        },
        coordinates: {
          type: [Number],
          default: [0, 0],
          validate: {
            validator: function (arr) {
              return Array.isArray(arr) && arr.length === 2 &&
                typeof arr[0] === 'number' && typeof arr[1] === 'number';
            },
            message: 'deliveryLocation.coordinates must be [lng, lat] with two numeric values',
          },
        },
      },
    },

    deliveryPartner: {
      isOnline: { type: Boolean, default: false },
      activeDeliveryCount: { type: Number, default: 0, min: 0 },
      earnings: { type: Number, default: 0, min: 0 },
      lastKnownLocation: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], default: [0, 0] },
      },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Hyperlocal sorting via geospatial index.
// Only relevant for sellers, but MongoDB indexes do not support conditional indexing.
userSchema.index({ 'shopDetails.location': '2dsphere' });

module.exports = mongoose.model('User', userSchema);

