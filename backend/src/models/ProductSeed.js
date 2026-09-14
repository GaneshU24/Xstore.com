const mongoose = require('mongoose');

const { Schema } = mongoose;

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    brand: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    mrp: {
      type: Number,
      required: true,
      min: 0,
    },

    weight: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    inventory: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    deliveryMinutes: {
      type: Number,
      required: true,
      min: 0,
      default: 19,
    },

    isPopular: {
      type: Boolean,
      required: true,
      default: false,
      index: true,
    },

    searchTags: {
      type: [String],
      default: [],
      validate: {
        validator: function (arr) {
          return Array.isArray(arr);
        },
        message: 'searchTags must be an array of strings',
      },
    },

    pincode: {
      type: String,
      trim: true,
      index: true,
    },

    image: {
      type: String,
      default: '',
    },

    subCategorySlug: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index(
  {
    name: 'text',
    title: 'text',
    brand: 'text',
    searchTags: 'text',
  },
  {
    weights: {
      name: 10,
      title: 5,
      searchTags: 3,
      brand: 2,
    },
    name: 'ProductSeed_GlobalText_Search_Index',
  }
);

productSchema.index({ subCategorySlug: 1 }, { name: 'ProductSeed_subCategorySlug_Idx' });

module.exports = productSchema;

