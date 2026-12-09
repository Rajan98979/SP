const mongoose = require('mongoose');

const specificationSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 120 },
    value: { type: String, required: true, trim: true, maxlength: 240 },
    unit: { type: String, trim: true, maxlength: 40, default: '' },
    isIllustrative: { type: Boolean, default: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: 180,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 60,
      default: '',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    categorySlug: {
      type: String,
      lowercase: true,
      trim: true,
      index: true,
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
      maxlength: 450,
    },
    description: {
      type: String,
      required: [true, 'Full description is required'],
      trim: true,
      maxlength: 8000,
    },
    images: {
      type: [String],
      default: ['/images/door-heavy-duty.png'],
    },
    specifications: {
      type: [specificationSchema],
      default: [],
    },
    specsDisclaimer: {
      type: String,
      trim: true,
      default:
        'Illustrative engineering specification. Custom thicknesses, dimensions, and compliance packages are fabricated to project requirements.',
    },
    availableSizes: {
      type: [String],
      default: [],
    },
    materials: {
      type: [String],
      default: [],
    },
    finishes: {
      type: [String],
      default: [],
    },
    applications: {
      type: [String],
      default: [],
    },
    keyFeatures: {
      type: [String],
      default: [],
    },
    fireRating: {
      type: String,
      trim: true,
      default: '',
    },
    acousticRating: {
      type: String,
      trim: true,
      default: '',
    },
    leadTime: {
      type: String,
      trim: true,
      default: 'Project-scheduled manufacturing lead time',
    },
    brochureUrl: {
      type: String,
      trim: true,
      default: '',
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isProductOfMonth: {
      type: Boolean,
      default: false,
      index: true,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    seo: {
      title: { type: String, trim: true, maxlength: 160, default: '' },
      description: { type: String, trim: true, maxlength: 320, default: '' },
      keywords: { type: String, trim: true, maxlength: 320, default: '' },
      ogImage: { type: String, trim: true, default: '' },
    },
  },
  { timestamps: true }
);

productSchema.index({
  name: 'text',
  shortDescription: 'text',
  description: 'text',
  sku: 'text',
  applications: 'text',
  materials: 'text',
});
productSchema.index({ category: 1, isActive: 1, displayOrder: 1 });

module.exports = mongoose.model('Product', productSchema);
