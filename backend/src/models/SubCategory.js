const mongoose = require('mongoose');

const { Schema } = mongoose;

const subCategorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 180,
      index: true,
    },
    parentCategory: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

subCategorySchema.index(
  { slug: 1, parentCategory: 1 },
  { unique: true, name: 'SubCategory_Slug_Parent_Unique' }
);

subCategorySchema.index(
  { parentCategory: 1, isActive: -1, slug: 1 },
  { name: 'SubCategory_Render_Index' }
);

module.exports = mongoose.model('SubCategory', subCategorySchema);

